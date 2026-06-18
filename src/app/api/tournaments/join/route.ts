import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { eventId, couponCode, paymentMethod } = await request.json();

    if (!eventId) {
      return NextResponse.json({ error: "Event ID is required." }, { status: 400 });
    }

    const db = await readDb();
    const userIndex = db.users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const user = db.users[userIndex];

    // Check if tournament exists
    const tournamentsList = db.tournaments || [];
    const tournament = tournamentsList.find(t => t.id === eventId);
    if (!tournament) {
      return NextResponse.json({ error: "Tournament not found." }, { status: 404 });
    }

    // Check if user is already registered
    const registered = user.registeredEvents || [];
    if (registered.includes(eventId)) {
      return NextResponse.json({ error: "Already registered for this tournament." }, { status: 400 });
    }

    if (paymentMethod === "coupon") {
      if (!couponCode) {
        return NextResponse.json({ error: "Coupon code is required." }, { status: 400 });
      }

      // Check coupon validity
      const coupons = db.coupons || [];
      const couponIndex = coupons.findIndex(c => c.code.trim().toUpperCase() === couponCode.trim().toUpperCase());

      if (couponIndex === -1) {
        return NextResponse.json({ error: "Invalid or expired coupon code." }, { status: 400 });
      }

      const coupon = coupons[couponIndex];
      const maxUses = coupon.maxUses !== undefined ? coupon.maxUses : 1;
      const currentUses = coupon.usesCount || 0;

      if (currentUses >= maxUses) {
        db.coupons = coupons.filter(c => c.code.trim().toUpperCase() !== couponCode.trim().toUpperCase());
        await writeDb(db);
        return NextResponse.json({ error: "Coupon usage limit has been reached." }, { status: 400 });
      }

      // Increment usage
      coupon.usesCount = currentUses + 1;

      if (coupon.usesCount >= maxUses) {
        // Limit reached: remove coupon
        coupons.splice(couponIndex, 1);
      } else {
        // Save back updated coupon
        coupons[couponIndex] = coupon;
      }
      db.coupons = coupons;
    } else if (paymentMethod === "card") {
      const regFee = tournament.price !== undefined ? tournament.price : 100;
      db.totalRevenue = (db.totalRevenue || 0) + regFee;
    } else {
      return NextResponse.json({ error: "Invalid payment method." }, { status: 400 });
    }

    // Register user for tournament
    user.registeredEvents = [...registered, eventId];
    db.users[userIndex] = user;

    await writeDb(db);

    const { passwordHash, ...userResponse } = user;
    return NextResponse.json({ success: true, user: userResponse });
  } catch (error) {
    console.error("Tournament join API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
