import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { logo, banner } = await request.json();

    // Check size limit: 200KB (approx 266,666 chars in base64)
    if (logo && logo.length * 0.75 > 200 * 1024) {
      return NextResponse.json({ error: "Team logo file exceeds 200KB size limit." }, { status: 413 });
    }
    if (banner && banner.length * 0.75 > 200 * 1024) {
      return NextResponse.json({ error: "Team banner file exceeds 200KB size limit." }, { status: 413 });
    }

    const db = await readDb();
    
    // Find user's team where user is owner
    const team = db.teams.find(t => t.ownerId === userId);
    if (!team) {
      return NextResponse.json({ error: "Only team captains can manage team logos and banners." }, { status: 403 });
    }

    if (logo !== undefined) {
      team.logo = logo;
    }
    if (banner !== undefined) {
      team.banner = banner;
    }

    const teamIndex = db.teams.findIndex(t => t.id === team.id);
    db.teams[teamIndex] = team;

    await writeDb(db);

    return NextResponse.json({ success: true, team });
  } catch (error) {
    console.error("Team update API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
