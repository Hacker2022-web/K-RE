import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await readDb();
    
    // Select only public profiles
    const players = db.users.map(u => ({
      id: u.id,
      username: u.username,
      isOnboarded: u.isOnboarded,
      gameInfo: u.gameInfo,
      teamId: u.teamId,
      badges: u.badges || [],
    }));

    return NextResponse.json({ players });
  } catch (error) {
    console.error("Players API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
