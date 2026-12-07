import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export async function GET() {
  const apps = await prisma.hospitalApp.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(apps, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function POST(req: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const created = await prisma.hospitalApp.create({
      data: {
        name: body.name,
        tagline: body.tagline || "",
        description: body.description || "",
        href: body.href,
        badge: body.badge || "บริการออนไลน์",
        iconName: body.iconName || "Smartphone",
        iconUrl: body.iconUrl || null,
        gradient: body.gradient || "from-[#4CAF4F] to-emerald-500",
        sortOrder: Number(body.sortOrder) || 1,
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Create app error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถเพิ่มแอปพลิเคชันได้" },
      { status: 500 },
    );
  }
}
