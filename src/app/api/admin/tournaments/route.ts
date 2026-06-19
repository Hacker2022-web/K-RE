import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

// POST: Add a new tournament
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const user = db.users.find(u => u.id === userId);

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { title, prize, date, game, type, desc, price } = await request.json();

    if (!title || !prize || !date || !game || !type) {
      return NextResponse.json({ error: "All fields except description are required." }, { status: 400 });
    }

    // Generate unique slug id from title
    let baseId = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    if (!baseId) baseId = "tournament";

    let id = baseId;
    let suffix = 1;
    const tournaments = db.tournaments || [];
    while (tournaments.some(t => t.id === id)) {
      id = `${baseId}-${suffix}`;
      suffix++;
    }

    const newTournament = {
      id,
      title: title.trim(),
      prize: prize.trim(),
      date: date.trim(),
      game: game.trim(),
      type: type.trim(),
      desc: (desc || "").trim(),
      price: price !== undefined ? Number(price) : 100
    };

    db.tournaments = [...tournaments, newTournament];
    await writeDb(db);

    return NextResponse.json({ success: true, tournament: newTournament });
  } catch (error) {
    console.error("Admin tournament POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE: Delete a tournament and remove registration tags from players
export async function DELETE(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const user = db.users.find(u => u.id === userId);

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "Tournament ID is required." }, { status: 400 });
    }

    const tournaments = db.tournaments || [];
    const tournamentIndex = tournaments.findIndex(t => t.id === id);

    if (tournamentIndex === -1) {
      return NextResponse.json({ error: "Tournament not found." }, { status: 404 });
    }

    // Remove from active list
    tournaments.splice(tournamentIndex, 1);
    db.tournaments = tournaments;

    // Remove from players' registered list
    db.users.forEach(u => {
      if (u.registeredEvents) {
        u.registeredEvents = u.registeredEvents.filter(eId => eId !== id);
      }
    });

    await writeDb(db);

    return NextResponse.json({ success: true, message: "Tournament deleted and user registrations updated." });
  } catch (error) {
    console.error("Admin tournament DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PUT: Edit an existing tournament
export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const user = db.users.find(u => u.id === userId);

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id, title, prize, date, game, type, desc, price } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "Tournament ID is required." }, { status: 400 });
    }

    if (!title || !prize || !date || !game || !type) {
      return NextResponse.json({ error: "All fields except description are required." }, { status: 400 });
    }

    const tournaments = db.tournaments || [];
    const tournamentIndex = tournaments.findIndex(t => t.id === id);

    if (tournamentIndex === -1) {
      return NextResponse.json({ error: "Tournament not found." }, { status: 404 });
    }

    // Update fields (preserve existing fields like bracket)
    const existing = tournaments[tournamentIndex];
    tournaments[tournamentIndex] = {
      ...existing,
      title: title.trim(),
      prize: prize.trim(),
      date: date.trim(),
      game: game.trim(),
      type: type.trim(),
      desc: (desc || "").trim(),
      price: price !== undefined ? Number(price) : (existing.price || 100)
    };

    db.tournaments = tournaments;
    await writeDb(db);

    return NextResponse.json({ success: true, tournament: tournaments[tournamentIndex] });
  } catch (error) {
    console.error("Admin tournament PUT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
