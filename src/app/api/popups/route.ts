import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

const MAX_POPUP_SLIDES = 6;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const showAll = searchParams.get("all") === "true";

  if (showAll) {
    const allPopups = await prisma.popupSlide.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(allPopups, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  }

  // หน้าเว็บไซต์หลักดึงเฉพาะรายการที่เปิดแสดง สูงสุดไม่เกิน 6 สไลด์
  const activePopups = await prisma.popupSlide.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: MAX_POPUP_SLIDES,
  });

  return NextResponse.json(activePopups, {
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
    if (!body.title?.trim() || !body.imageUrl?.trim()) {
      return NextResponse.json(
        { error: "กรุณาระบุหัวข้อและอัปโหลดรูปภาพประชาสัมพันธ์" },
        { status: 400 },
      );
    }

    const activeCount = await prisma.popupSlide.count({
      where: { isActive: true },
    });
    const shouldActive =
      Boolean(body.isActive ?? true) && activeCount < MAX_POPUP_SLIDES;

    const created = await prisma.popupSlide.create({
      data: {
        title: body.title.trim(),
        imageUrl: body.imageUrl.trim(),
        linkUrl: body.linkUrl?.trim() || "",
        sortOrder: Number(body.sortOrder) || 1,
        isActive: shouldActive,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Create popup slide error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถเพิ่มรูปประชาสัมพันธ์ได้" },
      { status: 500 },
    );
  }
}
