import { NextResponse } from "next/server";
import crypto from "crypto";
import { readDb, writeDb, User } from "@/lib/db";
import { sendOtpEmail } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email format." }, { status: 400 });
    }

    const db = await readDb();

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = Date.now() + 5 * 60 * 1000; // 5 minutes validity

    let user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // New user registration on-the-fly
      const emailPrefix = email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "").substring(0, 10).toUpperCase();
      const randomDigits = Math.floor(1000 + Math.random() * 9000).toString();
      const username = `PAKODA_${emailPrefix || "USER"}_${randomDigits}`;

      user = {
        id: crypto.randomUUID(),
        email: email.toLowerCase(),
        passwordHash: "", // Passwordless
        username,
        isOnboarded: false,
        discordJoined: false,
        instagramFollowed: false,
        teamId: null,
        otp,
        otpExpires,
      };

      db.users.push(user);
    } else {
      // Existing user update
      user.otp = otp;
      user.otpExpires = otpExpires;
    }

    await writeDb(db);

    // Attempt to send email
    const emailSent = await sendOtpEmail(email, otp);

    const isProduction = process.env.NODE_ENV === "production";
    const responsePayload: any = { 
      success: true, 
      message: emailSent 
        ? "Verification code sent to your email." 
        : "OTP generated (logged to server console)." 
    };

    // For developer convenience when SMTP is not configured or in development mode
    if (!isProduction) {
      responsePayload.devOtp = otp;
    }

    return NextResponse.json(responsePayload);
  } catch (error) {
    console.error("Send OTP error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
