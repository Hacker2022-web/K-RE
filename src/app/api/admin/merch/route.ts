import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

// POST: Add a new merchandise item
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

    const { name, desc, price, code, image, category, color } = await request.json();

    if (!name || !price || !code) {
      return NextResponse.json({ error: "Name, price, and code are required." }, { status: 400 });
    }

    // Generate unique slug id from code or name
    let baseId = code.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    if (!baseId) baseId = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    let id = baseId;
    let suffix = 1;
    const merchandise = db.merchandise || [];
    while (merchandise.some(m => m.id === id)) {
      id = `${baseId}-${suffix}`;
      suffix++;
    }

    const newMerch = {
      id,
      name: name.trim(),
      desc: (desc || "").trim(),
      price: price.trim().startsWith("₹") ? price.trim() : `₹${price.trim()}`,
      code: code.trim().toUpperCase(),
      image: (image || "/merch/tee.png").trim(),
      category: (category || "T-Shirts").trim(),
      color: (color || "from-gray-950 to-purple-950/20").trim()
    };

    db.merchandise = [...merchandise, newMerch];
    await writeDb(db);

    return NextResponse.json({ success: true, merchandise: newMerch });
  } catch (error) {
    console.error("Admin merchandise POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE: Delete a merchandise item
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
      return NextResponse.json({ error: "Merchandise ID is required." }, { status: 400 });
    }

    const merchandise = db.merchandise || [];
    const merchIndex = merchandise.findIndex(m => m.id === id);

    if (merchIndex === -1) {
      return NextResponse.json({ error: "Merchandise not found." }, { status: 404 });
    }

    merchandise.splice(merchIndex, 1);
    db.merchandise = merchandise;

    await writeDb(db);

    return NextResponse.json({ success: true, message: "Merchandise item deleted successfully." });
  } catch (error) {
    console.error("Admin merchandise DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
