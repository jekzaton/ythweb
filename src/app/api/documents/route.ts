import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q")?.trim();

  const documents = await prisma.hospitalDocument.findMany({
    where: {
      isActive: true,
      ...(category && category !== "ALL" ? { category } : {}),
      ...(q
        ? {
            OR: [{ title: { contains: q } }, { description: { contains: q } }],
          }
        : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(documents, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function POST(req: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  if (!body.title || !body.fileUrl) {
    return NextResponse.json(
      { error: "กรุณากรอกชื่อเอกสารและอัปโหลดไฟล์หรือระบุลิงก์" },
      { status: 400 },
    );
  }

  const created = await prisma.hospitalDocument.create({
    data: {
      title: body.title,
      category: body.category || "FORM",
      description: body.description || null,
      fileUrl: body.fileUrl,
      fileType: (body.fileType || "PDF").toUpperCase(),
      fileSize: body.fileSize || null,
      sortOrder: Number(body.sortOrder) || 0,
    },
  });

  return NextResponse.json(created, { status: 201 });
}
