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
    const tournamentExists = tournamentsList.some(t => t.id === eventId);
    if (!tournamentExists) {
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

      // Valid coupon: delete from list (single-use)
      coupons.splice(couponIndex, 1);
      db.coupons = coupons;
    } else if (paymentMethod === "card") {
      // Increment total revenue by 100
      db.totalRevenue = (db.totalRevenue || 0) + 100;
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
