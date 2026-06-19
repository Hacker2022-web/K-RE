import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb, UserBadge, InstagramPost } from "@/lib/db";

export const dynamic = "force-dynamic";

function isPookieAuthorized(user: any) {
  if (!user) return false;
  return user.role === "admin" || user.role === "princess";
}

// GET: Retrieve public Pookie settings, broadcasts, and Instagram posts
export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json({
      success: true,
      pookieSettings: db.pookieSettings || { heartsRain: false, pinkThemeLock: false, pookieAudio: false },
      broadcasts: db.broadcasts || [],
      instagramPosts: db.instagramPosts || [],
    });
  } catch (error) {
    console.error("Pookie GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST: Manage settings, announcements, IG logs, and badges
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const currentUser = db.users.find(u => u.id === userId);

    if (!currentUser || !isPookieAuthorized(currentUser)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { action } = body;

    // Update global pookie toggles
    if (action === "updateSettings") {
      const { heartsRain, pinkThemeLock, pookieAudio, sakuraRain, scanlines, glitchMode, soundboard, cursorTrail } = body.settings || {};
      db.pookieSettings = {
        heartsRain: !!heartsRain,
        pinkThemeLock: !!pinkThemeLock,
        pookieAudio: !!pookieAudio,
        sakuraRain: !!sakuraRain,
        scanlines: !!scanlines,
        glitchMode: !!glitchMode,
        soundboard: !!soundboard,
        cursorTrail: !!cursorTrail,
      };
      await writeDb(db);
      return NextResponse.json({ success: true, pookieSettings: db.pookieSettings });
    }

    // Create a new announcement broadcast
    if (action === "createBroadcast") {
      const { text } = body;
      if (!text || !text.trim()) {
        return NextResponse.json({ error: "Announcement text cannot be empty." }, { status: 400 });
      }
      const newBroadcast = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
        text: text.trim(),
        active: true,
        createdAt: new Date().toISOString(),
      };
      if (!db.broadcasts) db.broadcasts = [];
      db.broadcasts.push(newBroadcast);
      await writeDb(db);
      return NextResponse.json({ success: true, broadcasts: db.broadcasts });
    }

    // Delete an announcement broadcast
    if (action === "deleteBroadcast") {
      const { id } = body;
      if (!id) {
        return NextResponse.json({ error: "Broadcast ID is required." }, { status: 400 });
      }
      if (db.broadcasts) {
        db.broadcasts = db.broadcasts.filter(b => b.id !== id);
      }
      await writeDb(db);
      return NextResponse.json({ success: true, broadcasts: db.broadcasts });
    }

    // Create an Instagram post log
    if (action === "createInstagramPost") {
      const { caption, imageUrl, link, status } = body;
      if (!caption || !imageUrl || !link) {
        return NextResponse.json({ error: "Caption, image URL, and link are required." }, { status: 400 });
      }
      const newPost: InstagramPost = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
        caption: caption.trim(),
        imageUrl: imageUrl.trim(),
        link: link.trim(),
        status: status === "scheduled" ? "scheduled" : "posted",
        createdAt: new Date().toISOString(),
      };
      if (!db.instagramPosts) db.instagramPosts = [];
      db.instagramPosts.push(newPost);
      await writeDb(db);
      return NextResponse.json({ success: true, instagramPosts: db.instagramPosts });
    }

    // Delete an Instagram post log
    if (action === "deleteInstagramPost") {
      const { id } = body;
      if (!id) {
        return NextResponse.json({ error: "Post ID is required." }, { status: 400 });
      }
      if (db.instagramPosts) {
        db.instagramPosts = db.instagramPosts.filter(p => p.id !== id);
      }
      await writeDb(db);
      return NextResponse.json({ success: true, instagramPosts: db.instagramPosts });
    }

    // Toggle player custom badges (Only the Princess can assign badges)
    if (action === "togglePlayerBadge") {
      if (currentUser.role !== "princess") {
        return NextResponse.json({ error: "Forbidden: Only the Princess can assign badges." }, { status: 403 });
      }
      const { targetUserId, badgeName } = body;
      if (!targetUserId || !badgeName) {
        return NextResponse.json({ error: "Target User ID and Badge Name are required." }, { status: 400 });
      }
      const targetUserIndex = db.users.findIndex(u => u.id === targetUserId);
      if (targetUserIndex === -1) {
        return NextResponse.json({ error: "Player not found." }, { status: 404 });
      }

      const targetUser = db.users[targetUserIndex];
      if (!targetUser.badges) targetUser.badges = [];

      const existingBadgeIndex = targetUser.badges.findIndex(b => b.name === badgeName);

      if (existingBadgeIndex !== -1) {
        // Toggle off (remove)
        targetUser.badges.splice(existingBadgeIndex, 1);
      } else {
        // Toggle on (add)
        let badgeInfo: UserBadge | null = null;
        switch (badgeName) {
          case "👑 Server Princess":
            badgeInfo = { name: "👑 Server Princess", icon: "👑", tooltip: "The server's designated Princess", theme: "pink" };
            break;
          case "🎀 Pookie Approved":
            badgeInfo = { name: "🎀 Pookie Approved", icon: "🎀", tooltip: "Official stamp of pookie approval", theme: "pink" };
            break;
          case "💖 VIP Simp":
            badgeInfo = { name: "💖 VIP Simp", icon: "💖", tooltip: "Server's dedicated simp registry", theme: "red" };
            break;
          case "🕵️ True Smurf":
            badgeInfo = { name: "🕵️ True Smurf", icon: "🕵️", tooltip: "Proven low-profile high-skilled operative", theme: "cyan" };
            break;
          case "⭐ Cyber Knight":
            badgeInfo = { name: "⭐ Cyber Knight", icon: "⭐", tooltip: "Elite defender of the sector", theme: "gold" };
            break;
          case "🔥 Frag Machine":
            badgeInfo = { name: "🔥 Frag Machine", icon: "🔥", tooltip: "Unstoppable force of headshots", theme: "amber" };
            break;
          case "🦄 Unicute":
            badgeInfo = { name: "🦄 Unicute", icon: "🦄", tooltip: "Magically adorable teammate", theme: "purple" };
            break;
          case "🏆 Champion":
            badgeInfo = { name: "🏆 Champion", icon: "🏆", tooltip: "Victor of a past KØRE Tournament", theme: "gold" };
            break;
          case "👥 Team MVP":
            badgeInfo = { name: "👥 Team MVP", icon: "👥", tooltip: "Crucial team player and support pillar", theme: "cyan" };
            break;
          case "🎯 Best Player":
            badgeInfo = { name: "🎯 Best Player", icon: "🎯", tooltip: "Tournament MVP / Top performer", theme: "red" };
            break;
          case "🧠 Tactician Master":
            badgeInfo = { name: "🧠 Tactician Master", icon: "🧠", tooltip: "Strategic genius of the matches", theme: "purple" };
            break;
        }

        if (badgeInfo) {
          targetUser.badges.push(badgeInfo);
        } else {
          return NextResponse.json({ error: "Unsupported badge type." }, { status: 400 });
        }
      }

      db.users[targetUserIndex] = targetUser;
      await writeDb(db);
      return NextResponse.json({
        success: true,
        user: { id: targetUser.id, username: targetUser.username, badges: targetUser.badges }
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (error) {
    console.error("Pookie POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
