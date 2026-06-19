import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET: List all players except the logged-in admin
export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const currentUser = db.users.find(u => u.id === userId);

    if (!currentUser || (currentUser.role !== "admin" && currentUser.role !== "management")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Exclude passwordHash and return
    const playersList = db.users
      .filter(u => u.id !== userId)
      .map(({ passwordHash, otp, otpExpires, ...u }) => u);

    return NextResponse.json({ success: true, players: playersList });
  } catch (error) {
    console.error("Admin players GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PUT: Modify user details
export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const currentUser = db.users.find(u => u.id === userId);

    if (!currentUser || (currentUser.role !== "admin" && currentUser.role !== "management")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { targetUserId, username, phoneNumber, gameInfo, role } = await request.json();

    if (!targetUserId) {
      return NextResponse.json({ error: "Target User ID is required." }, { status: 400 });
    }

    const targetUserIndex = db.users.findIndex(u => u.id === targetUserId);
    if (targetUserIndex === -1) {
      return NextResponse.json({ error: "Player not found." }, { status: 404 });
    }

    const targetUser = db.users[targetUserIndex];

    if (username !== undefined) {
      const cleanUsername = username.trim();
      if (!cleanUsername) {
        return NextResponse.json({ error: "Username cannot be empty." }, { status: 400 });
      }
      // Check for duplicate username excluding the target user themselves
      const duplicate = db.users.some(u => u.id !== targetUserId && u.username.toLowerCase() === cleanUsername.toLowerCase());
      if (duplicate) {
        return NextResponse.json({ error: "Username is already taken." }, { status: 400 });
      }
      targetUser.username = cleanUsername;
    }

    if (phoneNumber !== undefined) {
      targetUser.phoneNumber = phoneNumber.trim();
    }

    if (gameInfo !== undefined) {
      targetUser.gameInfo = {
        gameTag: gameInfo.gameTag || "",
        favoriteClass: gameInfo.favoriteClass || "",
        mainAgent: gameInfo.mainAgent || "",
        platform: gameInfo.platform || "",
        bio: gameInfo.bio || ""
      };
    }

    if (role !== undefined && currentUser.role === "admin") {
      targetUser.role = role as "admin" | "player" | "management" | "princess";
    }

    db.users[targetUserIndex] = targetUser;
    await writeDb(db);

    const { passwordHash, otp, otpExpires, ...userResponse } = targetUser;
    return NextResponse.json({ success: true, user: userResponse });
  } catch (error) {
    console.error("Admin players PUT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE: Kick/Delete player from DB and clean up relationships
export async function DELETE(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const currentUser = db.users.find(u => u.id === userId);

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { targetUserId } = await request.json();

    if (!targetUserId) {
      return NextResponse.json({ error: "Target User ID is required." }, { status: 400 });
    }

    const targetUserIndex = db.users.findIndex(u => u.id === targetUserId);
    if (targetUserIndex === -1) {
      return NextResponse.json({ error: "Player not found." }, { status: 404 });
    }

    const targetUser = db.users[targetUserIndex];

    // Clean up team relationship
    if (targetUser.teamId) {
      const teamIndex = db.teams.findIndex(t => t.id === targetUser.teamId);
      if (teamIndex !== -1) {
        const team = db.teams[teamIndex];
        if (team.ownerId === targetUserId) {
          // Capitano: delete/disband team entirely
          db.users.forEach(u => {
            if (u.teamId === team.id) {
              u.teamId = null;
            }
          });
          db.teams.splice(teamIndex, 1);
        } else {
          // Regular member: remove from team members
          team.members = team.members.filter(mId => mId !== targetUserId);
          db.teams[teamIndex] = team;
        }
      }
    }

    // Clean up invitations involving this user
    db.invites = db.invites.filter(
      invite => invite.senderId !== targetUserId && invite.receiverId !== targetUserId
    );

    // Delete user
    db.users.splice(targetUserIndex, 1);
    await writeDb(db);

    return NextResponse.json({ success: true, message: "Player kicked and relationships cleaned up." });
  } catch (error) {
    console.error("Admin players DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
