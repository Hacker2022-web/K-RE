import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type"); // "sent" or "received"

    const db = await readDb();

    if (type === "sent") {
      const user = db.users.find(u => u.id === userId);
      if (!user || !user.teamId) {
        return NextResponse.json({ invites: [] });
      }
      const invites = db.invites.filter(inv => inv.teamId === user.teamId && inv.status === "pending");
      
      // Attach receiver usernames for display
      const invitesWithUsernames = invites.map(inv => {
        const receiver = db.users.find(u => u.id === inv.receiverId);
        return {
          ...inv,
          receiverUsername: receiver ? receiver.username : "Unknown Player",
        };
      });
      
      return NextResponse.json({ invites: invitesWithUsernames });
    } else {
      // Incoming pending invites
      const invites = db.invites.filter(inv => inv.receiverId === userId && inv.status === "pending");
      return NextResponse.json({ invites });
    }
  } catch (error) {
    console.error("Invite GET error:", error);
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

    const { receiverId } = await request.json();
    if (!receiverId) {
      return NextResponse.json({ error: "Receiver ID is required." }, { status: 400 });
    }

    const db = await readDb();
    const sender = db.users.find(u => u.id === userId);
    if (!sender || !sender.teamId) {
      return NextResponse.json({ error: "You must create or join a team first." }, { status: 400 });
    }

    const team = db.teams.find(t => t.id === sender.teamId);
    if (!team) {
      return NextResponse.json({ error: "Team not found." }, { status: 404 });
    }

    if (team.ownerId !== userId) {
      return NextResponse.json({ error: "Only the Team Owner can send invitations." }, { status: 403 });
    }

    // Check if player exists
    const receiverIndex = db.users.findIndex(u => u.id === receiverId);
    if (receiverIndex === -1) {
      return NextResponse.json({ error: "Target player not found." }, { status: 404 });
    }

    const receiver = db.users[receiverIndex];
    if (receiver.teamId) {
      return NextResponse.json({ error: "Player is already on a team." }, { status: 400 });
    }

    // Check size limit
    if (team.members.length >= 5) {
      return NextResponse.json({ error: "Squad roster is full (max 5 players)." }, { status: 400 });
    }

    // Check existing pending invite
    const inviteExists = db.invites.some(
      inv => inv.teamId === team.id && inv.receiverId === receiverId && inv.status === "pending"
    );
    if (inviteExists) {
      return NextResponse.json({ error: "Invitation already sent to this player." }, { status: 400 });
    }

    // Create invite
    const newInvite = {
      id: crypto.randomUUID(),
      teamId: team.id,
      teamName: team.name,
      senderId: userId,
      receiverId,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
    };

    db.invites.push(newInvite);
    await writeDb(db);

    return NextResponse.json({ success: true, invite: newInvite });
  } catch (error) {
    console.error("Invite POST error:", error);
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

    const { inviteId, action } = await request.json(); // action = "accept" | "decline"
    if (!inviteId || !action || !["accept", "decline"].includes(action)) {
      return NextResponse.json({ error: "Invalid parameters." }, { status: 400 });
    }

    const db = await readDb();
    const inviteIndex = db.invites.findIndex(inv => inv.id === inviteId);
    if (inviteIndex === -1) {
      return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
    }

    const invite = db.invites[inviteIndex];
    if (invite.receiverId !== userId) {
      return NextResponse.json({ error: "Unauthorized to process this invite." }, { status: 403 });
    }

    if (invite.status !== "pending") {
      return NextResponse.json({ error: "Invitation has already been processed." }, { status: 400 });
    }

    if (action === "accept") {
      const userIndex = db.users.findIndex(u => u.id === userId);
      if (userIndex === -1) {
        return NextResponse.json({ error: "User not found." }, { status: 404 });
      }

      const user = db.users[userIndex];
      if (user.teamId) {
        return NextResponse.json({ error: "You are already in a team. Leave your current team first." }, { status: 400 });
      }

      const teamIndex = db.teams.findIndex(t => t.id === invite.teamId);
      if (teamIndex === -1) {
        // Team disbanded
        db.invites.splice(inviteIndex, 1);
        await writeDb(db);
        return NextResponse.json({ error: "This team no longer exists." }, { status: 404 });
      }

      const team = db.teams[teamIndex];
      if (team.members.length >= 5) {
        return NextResponse.json({ error: "This squad is already full (max 5 players)." }, { status: 400 });
      }

      // Add to team
      team.members.push(userId);
      user.teamId = team.id;
      invite.status = "accepted";

      // Decline other pending invites for this user
      db.invites.forEach(inv => {
        if (inv.receiverId === userId && inv.status === "pending") {
          inv.status = "declined";
        }
      });
    } else {
      invite.status = "declined";
    }

    await writeDb(db);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Invite PUT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
