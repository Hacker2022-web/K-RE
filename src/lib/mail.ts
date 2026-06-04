import nodemailer from "nodemailer";

export async function sendOtpEmail(email: string, otp: string): Promise<boolean> {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 465;
  const smtpSecure = process.env.SMTP_SECURE === "true" || smtpPort === 465;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  console.log(`[OTP SERVICE] Prepared OTP for ${email}: ${otp}`);

  if (!smtpHost || !smtpUser || !smtpPass) {
    console.warn("[OTP SERVICE] SMTP not configured. OTP printed to console only. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS to send real emails.");
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const mailOptions = {
      from: `"KØRE Portal" <${smtpUser}>`,
      to: email,
      subject: `[KØRE] Verification Code: ${otp}`,
      text: `Your verification OTP is: ${otp}. It will expire in 5 minutes.`,
      html: `
        <div style="background-color: #0c0515; color: #ffffff; font-family: sans-serif; padding: 40px; border-radius: 12px; max-width: 600px; margin: 0 auto; border: 1px solid #ff007f;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #ff007f; font-size: 28px; letter-spacing: 4px; margin: 0; font-family: monospace;">KØRE PORTAL</h1>
            <p style="color: #8a8195; font-size: 10px; letter-spacing: 2px; margin-top: 5px; text-transform: uppercase;">DE-ENCRYPTION SECURITY PROTOCOL</p>
          </div>
          <div style="background: rgba(255, 255, 255, 0.05); padding: 25px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05); text-align: center;">
            <p style="color: #a59fb1; font-size: 14px; margin-top: 0;">Enter the following verification code to access your player profile:</p>
            <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #00ffff; margin: 25px 0; font-family: monospace; text-shadow: 0 0 10px rgba(0,255,255,0.3);">${otp}</div>
            <p style="color: #6c6379; font-size: 12px; margin-bottom: 0;">This security code is active for 5 minutes. Do not share this code.</p>
          </div>
          <div style="text-align: center; margin-top: 35px; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 20px;">
            <p style="color: #4a4155; font-size: 10px; margin: 0;">© 2026 KØRE Esports community. All rights reserved.</p>
          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[OTP SERVICE] Email sent successfully: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error("[OTP SERVICE] Failed to send email via SMTP:", error);
    return false;
  }
}
