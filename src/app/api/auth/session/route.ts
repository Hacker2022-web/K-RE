import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ user: null });
    }

    const db = await readDb();
    const user = db.users.find(u => u.id === userId);

    if (!user) {
      // Clear invalid session
      cookieStore.delete("kore_session");
      return NextResponse.json({ user: null });
    }

    const { passwordHash, ...userResponse } = user;
    return NextResponse.json({ user: userResponse });
  } catch (error) {
    console.error("Session GET error:", error);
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
    const userIndex = db.users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updates = await request.json();
    const user = db.users[userIndex];

    // Apply updates safely
    if (updates.username !== undefined) {
      const newUsername = updates.username.trim();
      if (!newUsername) {
        return NextResponse.json({ error: "Username cannot be empty" }, { status: 400 });
      }
      const duplicate = db.users.some(u => u.id !== userId && u.username.toLowerCase() === newUsername.toLowerCase());
      if (duplicate) {
        return NextResponse.json({ error: "Username is already taken." }, { status: 400 });
      }
      user.username = newUsername;
    }
    if (updates.discordJoined !== undefined) {
      user.discordJoined = updates.discordJoined;
    }
    if (updates.instagramFollowed !== undefined) {
      user.instagramFollowed = updates.instagramFollowed;
    }
    if (updates.youtubeSubscribed !== undefined) {
      user.youtubeSubscribed = updates.youtubeSubscribed;
    }
    if (updates.gameInfo !== undefined) {
      user.gameInfo = {
        gameTag: updates.gameInfo.gameTag || "",
        favoriteClass: updates.gameInfo.favoriteClass || "",
        mainAgent: updates.gameInfo.mainAgent || "",
        platform: updates.gameInfo.platform || "",
        bio: updates.gameInfo.bio || "",
      };
    }
    if (updates.isOnboarded !== undefined) {
      user.isOnboarded = updates.isOnboarded;
    }
    if (updates.registeredEvents !== undefined) {
      user.registeredEvents = updates.registeredEvents;
    }
    if (updates.phoneNumber !== undefined) {
      user.phoneNumber = updates.phoneNumber;
    }
    if (updates.cardImage !== undefined) {
      if (updates.cardImage && updates.cardImage.length * 0.75 > 200 * 1024) {
        return NextResponse.json({ error: "Profile card image exceeds 200KB size limit." }, { status: 413 });
      }
      user.cardImage = updates.cardImage;
    }

    db.users[userIndex] = user;
    await writeDb(db);

    const { passwordHash, ...userResponse } = user;
    return NextResponse.json({ success: true, user: userResponse });
  } catch (error) {
    console.error("Session PUT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
