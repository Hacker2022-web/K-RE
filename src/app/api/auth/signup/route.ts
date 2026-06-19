import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { readDb, writeDb, hashPassword } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { email, username, password, phoneNumber } = await request.json();

    if (!email || !username || !password || !phoneNumber) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email format." }, { status: 400 });
    }

    // Phone number regex (allows 10-15 digits, optional leading +)
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    const cleanPhone = phoneNumber.trim().replace(/\s+/g, "");
    if (!phoneRegex.test(cleanPhone)) {
      return NextResponse.json({ error: "Invalid phone number format. Provide a valid 10-15 digit number." }, { status: 400 });
    }

    const db = await readDb();

    // Check duplicate email
    const emailExists = db.users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      return NextResponse.json({ error: "Email is already registered." }, { status: 400 });
    }

    // Check duplicate username
    const usernameExists = db.users.some(u => u.username.toLowerCase() === username.toLowerCase());
    if (usernameExists) {
      return NextResponse.json({ error: "Username is already taken." }, { status: 400 });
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

    // Create user
    const newUser = {
      id: crypto.randomUUID(),
      email,
      passwordHash: hashPassword(password),
      username,
      phoneNumber: cleanPhone,
      isOnboarded: false,
      discordJoined: false,
      instagramFollowed: false,
      youtubeSubscribed: false,
      teamId: null,
      registeredEvents: [],
      role: userRole
    };

    db.users.push(newUser);
    await writeDb(db);

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set("kore_session", newUser.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
    });

    // Return user without password
    const { passwordHash, ...userResponse } = newUser;

    return NextResponse.json({ success: true, user: userResponse });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
