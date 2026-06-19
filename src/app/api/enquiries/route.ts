import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";
import crypto from "crypto";

export const dynamic = "force-dynamic";

// GET: Fetch all enquiries (Admin & Management only)
export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const user = db.users.find(u => u.id === userId);

    if (!user || (user.role !== "admin" && user.role !== "management")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ success: true, enquiries: db.enquiries || [] });
  } catch (error) {
    console.error("Enquiries GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST: Submit a new enquiry (Public)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message, portfolio, role } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = await readDb();
    const newEnquiry = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      portfolio: portfolio ? portfolio.trim() : "",
      role: role ? role.trim() : "",
      createdAt: new Date().toISOString(),
    };

    const enquiries = db.enquiries || [];
    db.enquiries = [...enquiries, newEnquiry];
    await writeDb(db);

    return NextResponse.json({ success: true, enquiryId: newEnquiry.id });
  } catch (error) {
    console.error("Enquiry POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE: Delete/Dismiss an enquiry (Admin & Management only)
export async function DELETE(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const user = db.users.find(u => u.id === userId);

    if (!user || (user.role !== "admin" && user.role !== "management")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const enquiryId = searchParams.get("id");

    if (!enquiryId) {
      return NextResponse.json({ error: "Enquiry ID required" }, { status: 400 });
    }

    const enquiries = db.enquiries || [];
    db.enquiries = enquiries.filter(e => e.id !== enquiryId);
    await writeDb(db);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Enquiry DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
