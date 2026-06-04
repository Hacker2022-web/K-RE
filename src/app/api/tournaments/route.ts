import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json({ success: true, tournaments: db.tournaments || [] });
  } catch (error) {
    console.error("Fetch tournaments API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
