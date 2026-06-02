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

    const { memberId } = await request.json();
    if (!memberId) {
      return NextResponse.json({ error: "Member ID is required." }, { status: 400 });
    }

    const db = await readDb();
    const user = db.users.find(u => u.id === userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.teamId) {
      return NextResponse.json({ error: "You are not on a team." }, { status: 400 });
    }

    const team = db.teams.find(t => t.id === user.teamId);
    if (!team) {
      return NextResponse.json({ error: "Team not found." }, { status: 404 });
    }

    if (team.ownerId !== userId) {
      return NextResponse.json({ error: "Only the team captain can kick members." }, { status: 403 });
    }

    if (memberId === userId) {
      return NextResponse.json({ error: "You cannot kick yourself. Disband or leave the team instead." }, { status: 400 });
    }

    if (!team.members.includes(memberId)) {
      return NextResponse.json({ error: "Player is not a member of your team." }, { status: 400 });
    }

    // Remove member from team
    team.members = team.members.filter(id => id !== memberId);

    // Set member's teamId to null
    const member = db.users.find(u => u.id === memberId);
    if (member) {
      member.teamId = null;
    }

    await writeDb(db);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Team Kick API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
