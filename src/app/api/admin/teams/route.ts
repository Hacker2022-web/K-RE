import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET: Retrieve all teams & available management users
export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const currentUser = db.users.find(u => u.id === userId);

    if (!currentUser || (currentUser.role !== "admin" && currentUser.role !== "management")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get all management role users (only admins need this list)
    const managers = currentUser.role === "admin"
      ? db.users
          .filter(u => u.role === "management")
          .map(({ id, username, email, phoneNumber }) => ({ id, username, email, phoneNumber }))
      : [];

    // Filter teams based on role
    const teamsToProcess = currentUser.role === "admin"
      ? db.teams
      : db.teams.filter(t => t.managerId === currentUser.id);

    // Enhance team list with owner's username and manager details
    const enhancedTeams = teamsToProcess.map(team => {
      const owner = db.users.find(u => u.id === team.ownerId);
      const manager = db.users.find(u => u.id === team.managerId);
      return {
        ...team,
        ownerName: owner ? owner.username : "Unknown",
        managerName: manager ? manager.username : "Unassigned",
        managerPhone: manager ? manager.phoneNumber : "",
      };
    });

    return NextResponse.json({ success: true, teams: enhancedTeams, managers });
  } catch (error) {
    console.error("Admin teams GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PUT: Assign a team manager to a squad
export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("kore_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await readDb();
    const currentUser = db.users.find(u => u.id === userId);

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { teamId, managerId } = await request.json();

    if (!teamId) {
      return NextResponse.json({ error: "Team ID is required." }, { status: 400 });
    }

    const teamIndex = db.teams.findIndex(t => t.id === teamId);
    if (teamIndex === -1) {
      return NextResponse.json({ error: "Team not found." }, { status: 404 });
    }

    // If managerId is provided, verify they have management role
    if (managerId) {
      const managerUser = db.users.find(u => u.id === managerId);
      if (!managerUser || managerUser.role !== "management") {
        return NextResponse.json({ error: "Assigned user must have the management role." }, { status: 400 });
      }
    }

    db.teams[teamIndex].managerId = managerId || null;
    await writeDb(db);

    return NextResponse.json({ success: true, message: "Team manager updated successfully." });
  } catch (error) {
    console.error("Admin teams PUT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
