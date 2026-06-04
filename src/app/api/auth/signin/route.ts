import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb, verifyPassword } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { emailOrUsername, password } = await request.json();

    if (!emailOrUsername || !password) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }

    const db = await readDb();

    // Find user by email or username
    const user = db.users.find(
      u =>
        u.email.toLowerCase() === emailOrUsername.toLowerCase() ||
        u.username.toLowerCase() === emailOrUsername.toLowerCase()
    );

    if (!user) {
      return NextResponse.json({ error: "Invalid email, username, or password." }, { status: 400 });
    }

    // Verify password
    const isPasswordCorrect = verifyPassword(password, user.passwordHash);
    if (!isPasswordCorrect) {
      return NextResponse.json({ error: "Invalid email, username, or password." }, { status: 400 });
    }

    const ADMIN_EMAILS = [
      "admin@kore.com",
      "aamir.sayyed130904@gmail.com",
      "spicyeeeemeeee1@gmail.com",
      "sahildehadray157@gmail.com",
      "arykuumar7@gmail.com",
      "sahil.singh.resumecopy@gmail.com"
    ];
    const isAdminEmail = ADMIN_EMAILS.includes(user.email.toLowerCase());
    const expectedRole = isAdminEmail ? "admin" : "player";
    if (user.role !== expectedRole) {
      user.role = expectedRole;
      await writeDb(db);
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
    console.error("Signin error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
