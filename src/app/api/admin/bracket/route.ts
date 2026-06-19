import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { cookies } from "next/headers";

async function getSessionUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("kore_session")?.value;
  if (!userId) return null;
  try {
    const db = await readDb();
    return db.users.find((u) => u.id === userId) || null;
  } catch {
    return null;
  }
}

// GET /api/admin/bracket?tournamentId=xxx
export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || (user.role !== "admin" && user.role !== "management")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const tournamentId = searchParams.get("tournamentId");
  if (!tournamentId) {
    return NextResponse.json({ error: "tournamentId required" }, { status: 400 });
  }

  const db = await readDb();
  const tournament = db.tournaments?.find((t) => t.id === tournamentId);
  if (!tournament) {
    return NextResponse.json({ error: "Tournament not found" }, { status: 404 });
  }

  return NextResponse.json({ bracket: tournament.bracket || null });
}

// PUT /api/admin/bracket
// Body: { tournamentId, bracket: BracketData }
export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || (user.role !== "admin" && user.role !== "management")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { tournamentId, bracket } = await request.json();
  if (!tournamentId || !bracket) {
    return NextResponse.json({ error: "tournamentId and bracket are required" }, { status: 400 });
  }

  const db = await readDb();
  const idx = db.tournaments?.findIndex((t) => t.id === tournamentId) ?? -1;
  if (idx === -1) {
    return NextResponse.json({ error: "Tournament not found" }, { status: 404 });
  }

  db.tournaments![idx] = { ...db.tournaments![idx], bracket };
  await writeDb(db);

  return NextResponse.json({ success: true, bracket });
}
