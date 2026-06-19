import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { readDb, writeDb } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { email, displayName, uid } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    const db = await readDb();

    // Check if user already exists by email
    let user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // Create unique username based on displayName or email
      let baseUsername = displayName
        ? displayName.replace(/\s+/g, "").toLowerCase()
        : email.split("@")[0].toLowerCase();
      
      // Clean special characters
      baseUsername = baseUsername.replace(/[^a-z0-9]/g, "");
      if (!baseUsername) baseUsername = "player";

      let username = baseUsername;
      let suffix = 1;
      while (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        username = `${baseUsername}${suffix}`;
        suffix++;
      }

      const ADMIN_EMAILS = [
        "admin@kore.com",
        "aamir.sayyed130904@gmail.com",
        "spicyeeeemeeee1@gmail.com",
        "sahildehadray157@gmail.com",
        "arykuumar7@gmail.com",
        "sahil.singh.resumecopy@gmail.com"
      ];
      const MANAGEMENT_EMAILS = [
        "singey2169@gmail.com",
        "xgod281226@gmail.com"
      ];

      const isAdminEmail = ADMIN_EMAILS.includes(email.toLowerCase());
      const isManagementEmail = MANAGEMENT_EMAILS.includes(email.toLowerCase());
      const userRole: "admin" | "player" | "management" = isAdminEmail ? "admin" : isManagementEmail ? "management" : "player";

      // Create new user record
      user = {
        id: crypto.randomUUID(),
        email: email.toLowerCase(),
        passwordHash: "", // Empty for Google auth
        username,
        phoneNumber: "", // Onboarding will collect this if empty
        isOnboarded: false,
        discordJoined: false,
        instagramFollowed: false,
        youtubeSubscribed: false,
        teamId: null,
        registeredEvents: [],
        role: userRole
      };

      db.users.push(user);
      await writeDb(db);
    } else {
      // Sync/update role if email is in whitelist
      const ADMIN_EMAILS = [
        "admin@kore.com",
        "aamir.sayyed130904@gmail.com",
        "spicyeeeemeeee1@gmail.com",
        "sahildehadray157@gmail.com",
        "arykuumar7@gmail.com",
        "sahil.singh.resumecopy@gmail.com"
      ];
      const MANAGEMENT_EMAILS = [
        "singey2169@gmail.com",
        "xgod281226@gmail.com"
      ];
      const isAdminEmail = ADMIN_EMAILS.includes(email.toLowerCase());
      const isManagementEmail = MANAGEMENT_EMAILS.includes(email.toLowerCase());
      const expectedRole = isAdminEmail ? "admin" : isManagementEmail ? "management" : "player";
      
      if (user.role !== expectedRole) {
        user.role = expectedRole;
        await writeDb(db);
      }
    }

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set("kore_session", user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
    });

    // Return user without password
    const { passwordHash, ...userResponse } = user;

    return NextResponse.json({ success: true, user: userResponse });
  } catch (error) {
    console.error("Google authentication error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
