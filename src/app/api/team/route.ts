import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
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

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.teamId) {
      return NextResponse.json({ team: null, members: [] });
    }

    const team = db.teams.find(t => t.id === user.teamId);

    if (!team) {
      // Clear invalid team reference
      user.teamId = null;
      await writeDb(db);
      return NextResponse.json({ team: null, members: [] });
    }

    // Get members details
    const members = db.users
      .filter(u => team.members.includes(u.id))
      .map(u => ({
        id: u.id,
        username: u.username,
        gameInfo: u.gameInfo,
      }));

    return NextResponse.json({ team, members });
  } catch (error) {
    console.error("Team GET API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name } = await request.json();
    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Team name is required." }, { status: 400 });
    }

    const db = await readDb();
    const userIndex = db.users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const user = db.users[userIndex];
    if (user.teamId) {
      return NextResponse.json({ error: "You are already in a team." }, { status: 400 });
    }

    // Create new team
    const newTeam = {
      id: crypto.randomUUID(),
      name: name.trim(),
      ownerId: userId,
      members: [userId],
    };

    user.teamId = newTeam.id;
    db.teams.push(newTeam);
    db.users[userIndex] = user;

    await writeDb(db);

    return NextResponse.json({ success: true, team: newTeam });
  } catch (error) {
    console.error("Team POST API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const userIndex = db.users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const user = db.users[userIndex];
    if (!user.teamId) {
      return NextResponse.json({ error: "You are not on a team." }, { status: 400 });
    }

    const teamIndex = db.teams.findIndex(t => t.id === user.teamId);
    if (teamIndex === -1) {
      user.teamId = null;
      await writeDb(db);
      return NextResponse.json({ success: true, message: "Cleaned invalid team reference" });
    }

    const team = db.teams[teamIndex];

    if (team.ownerId === userId) {
      // Disband team: remove teamId from all members
      db.users.forEach(u => {
        if (u.teamId === team.id) {
          u.teamId = null;
        }
      });
      // Delete invitations associated with team
      db.invites = db.invites.filter(inv => inv.teamId !== team.id);
      db.teams.splice(teamIndex, 1);
    } else {
      // Leave team: remove from members array
      team.members = team.members.filter(id => id !== userId);
      user.teamId = null;
    }

    await writeDb(db);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Team DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
