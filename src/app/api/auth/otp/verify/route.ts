import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return NextResponse.json({ error: "Email and verification code are required." }, { status: 400 });
    }

    const db = await readDb();

    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user || !user.otp || !user.otpExpires) {
      return NextResponse.json({ error: "No pending verification code found for this email." }, { status: 400 });
    }

    // Verify expiration
    if (Date.now() > user.otpExpires) {
      return NextResponse.json({ error: "Verification code has expired. Please request a new one." }, { status: 400 });
    }

    // Verify value match
    if (user.otp !== otp.trim()) {
      return NextResponse.json({ error: "Invalid verification code." }, { status: 400 });
    }

    // Clear OTP details upon successful verification
    delete user.otp;
    delete user.otpExpires;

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
    }

    await writeDb(db);

    // Establish cookie session
    const cookieStore = await cookies();
    cookieStore.set("kore_session", user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
    });

    const { passwordHash, ...userResponse } = user;

    return NextResponse.json({ success: true, user: userResponse });
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
