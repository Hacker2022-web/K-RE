import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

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

    const totalPlayers = db.users.length;
    const totalRevenue = db.totalRevenue || 0;
    const activeCoupons = (db.coupons || []).length;

    return NextResponse.json({
      success: true,
      stats: {
        totalPlayers,
        totalRevenue,
        activeCoupons
      }
    });
  } catch (error) {
    console.error("Admin stats API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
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

    const { totalRevenue } = await request.json();
    if (totalRevenue === undefined || typeof totalRevenue !== "number") {
      return NextResponse.json({ error: "Invalid totalRevenue parameter" }, { status: 400 });
    }

    db.totalRevenue = totalRevenue;
    await writeDb(db);

    return NextResponse.json({
      success: true,
      totalRevenue
    });
  } catch (error) {
    console.error("Admin stats PUT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
