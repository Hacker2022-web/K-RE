import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET: Fetch team chat queries & manager details
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get("teamId");

    if (!teamId) {
      return NextResponse.json({ error: "Team ID is required." }, { status: 400 });
    }

    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const currentUser = db.users.find(u => u.id === userId);

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const team = db.teams.find(t => t.id === teamId);
    if (!team) {
      return NextResponse.json({ error: "Team not found." }, { status: 404 });
    }

    // Auth check: must be team member, team manager, or admin
    const isMember = team.members.includes(userId);
    const isManager = team.managerId === userId;
    const isAdmin = currentUser.role === "admin";

    if (!isMember && !isManager && !isAdmin) {
      return NextResponse.json({ error: "Unauthorized access to team chat." }, { status: 403 });
    }

    // Clean up messages older than 3 days (3 * 24 * 60 * 60 * 1000 = 259,200,000 ms)
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    const allMsgs = db.messages || [];
    const filteredMsgs = allMsgs.filter(m => m.createdAt >= threeDaysAgo);

    if (allMsgs.length !== filteredMsgs.length) {
      db.messages = filteredMsgs;
      await writeDb(db);
    }

    // Filter messages for this team
    const teamMsgs = filteredMsgs.filter(m => m.teamId === teamId);

    // Get manager info
    const manager = team.managerId ? db.users.find(u => u.id === team.managerId) : null;
    const managerPhone = manager ? manager.phoneNumber : null;
    const managerName = manager ? manager.username : null;

    return NextResponse.json({
      success: true,
      messages: teamMsgs,
      managerPhone,
      managerName
    });
  } catch (error) {
    console.error("Team chat GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST: Add message to team chat
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { teamId, text } = await request.json();

    if (!teamId || !text || !text.trim()) {
      return NextResponse.json({ error: "Invalid text or team ID." }, { status: 400 });
    }

    const db = await readDb();
    const currentUser = db.users.find(u => u.id === userId);

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const team = db.teams.find(t => t.id === teamId);
    if (!team) {
      return NextResponse.json({ error: "Team not found." }, { status: 404 });
    }

    // Auth check
    const isMember = team.members.includes(userId);
    const isManager = team.managerId === userId;
    const isAdmin = currentUser.role === "admin";

    if (!isMember && !isManager && !isAdmin) {
      return NextResponse.json({ error: "Unauthorized access to team chat." }, { status: 403 });
    }

    // Clean up messages older than 3 days
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    const filteredMsgs = (db.messages || []).filter(m => m.createdAt >= threeDaysAgo);

    const newMessage = {
      id: crypto.randomUUID(),
      teamId,
      senderId: userId,
      senderName: currentUser.username,
      text: text.trim(),
      createdAt: new Date().toISOString()
    };

    db.messages = [...filteredMsgs, newMessage];
    await writeDb(db);

    return NextResponse.json({ success: true, message: newMessage });
  } catch (error) {
    console.error("Team chat POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
