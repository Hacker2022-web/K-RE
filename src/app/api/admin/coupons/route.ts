import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";
import crypto from "crypto";

export const dynamic = "force-dynamic";

// GET: List all active coupons
export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const user = db.users.find(u => u.id === userId);

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ success: true, coupons: db.coupons || [] });
  } catch (error) {
    console.error("Admin coupons GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST: Create/Generate a coupon code
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const user = db.users.find(u => u.id === userId);

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { code, maxUses } = await request.json();

    let finalCode = "";
    if (code && code.trim()) {
      finalCode = code.trim().toUpperCase();
    } else {
      // Auto-generate random coupon
      const randomSegment = crypto.randomBytes(3).toString("hex").toUpperCase();
      finalCode = `KORE-100-${randomSegment}`;
    }

    const coupons = db.coupons || [];

    // Check duplicate coupon
    const duplicate = coupons.some(c => c.code === finalCode);
    if (duplicate) {
      return NextResponse.json({ error: "Coupon code already exists." }, { status: 400 });
    }

    const newCoupon = {
      code: finalCode,
      createdAt: new Date().toISOString(),
      maxUses: maxUses !== undefined ? Number(maxUses) : 1, // default to 1 if not specified
      usesCount: 0
    };

    db.coupons = [...coupons, newCoupon];
    await writeDb(db);

    return NextResponse.json({ success: true, coupon: newCoupon });
  } catch (error) {
    console.error("Admin coupons POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE: Revoke/delete a coupon code
export async function DELETE(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const user = db.users.find(u => u.id === userId);

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: "Coupon code is required." }, { status: 400 });
    }

    const coupons = db.coupons || [];
    const couponIndex = coupons.findIndex(c => c.code.trim().toUpperCase() === code.trim().toUpperCase());

    if (couponIndex === -1) {
      return NextResponse.json({ error: "Coupon code not found." }, { status: 404 });
    }

    coupons.splice(couponIndex, 1);
    db.coupons = coupons;
    await writeDb(db);

    return NextResponse.json({ success: true, message: "Coupon code deleted/revoked successfully." });
  } catch (error) {
    console.error("Admin coupons DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
