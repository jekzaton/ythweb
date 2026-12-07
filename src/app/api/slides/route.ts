import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const showAll = searchParams.get("all") === "true";

  const slides = await prisma.slide.findMany({
    where: showAll ? {} : { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(slides, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}

export async function POST(req: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  if (!body.title || !body.imageUrl) {
    return NextResponse.json(
      { error: "กรุณากรอกชื่อสไลด์และรูปภาพ" },
      { status: 400 },
    );
  }

  const slide = await prisma.slide.create({
    data: {
      title: body.title,
      subtitle: body.subtitle || null,
      imageUrl: body.imageUrl,
      linkUrl: body.linkUrl || null,
      sortOrder: Number(body.sortOrder) || 0,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    },
  });

  return NextResponse.json(slide, { status: 201 });
}
