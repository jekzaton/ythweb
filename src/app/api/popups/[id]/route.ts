import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

const MAX_POPUP_SLIDES = 6;

async function deleteLocalUploadFile(fileUrl?: string | null) {
  if (!fileUrl) return;
  const cleanPath = fileUrl.replace(/^\/ythweb/, "");
  if (!cleanPath.startsWith("/uploads/")) return;

  try {
    const fullPath = path.join(process.cwd(), "public", cleanPath);
    await fs.unlink(fullPath);
  } catch {
    // ข้ามหากไฟล์ถูกลบไปแล้ว
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const existing = await prisma.popupSlide.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: "ไม่พบรายการ" }, { status: 404 });
    }

    const nextImageUrl = body.imageUrl?.trim() || existing.imageUrl;

    // หากมีการเปลี่ยนรูปใหม่ ให้ลบไฟล์รูปเก่าออกจาก public/uploads ทันที
    if (existing.imageUrl && existing.imageUrl !== nextImageUrl) {
      await deleteLocalUploadFile(existing.imageUrl);
    }

    const updated = await prisma.popupSlide.update({
      where: { id },
      data: {
        title: body.title?.trim() || existing.title,
        imageUrl: nextImageUrl,
        linkUrl: body.linkUrl?.trim() ?? existing.linkUrl,
        sortOrder: Number(body.sortOrder) || existing.sortOrder,
        isActive:
          typeof body.isActive === "boolean"
            ? body.isActive
            : existing.isActive,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update popup slide error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถแก้ไขรายการได้" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const nextActive = Boolean(body.isActive);

    if (nextActive) {
      const activeCount = await prisma.popupSlide.count({
        where: { isActive: true, id: { not: id } },
      });
      if (activeCount >= MAX_POPUP_SLIDES) {
        return NextResponse.json(
          {
            error: `ป๊อปอัปหน้าแรกแสดงได้สูงสุด ${MAX_POPUP_SLIDES} สไลด์ กรุณาปิดรายการเดิมก่อน`,
          },
          { status: 400 },
        );
      }
    }

    const updated = await prisma.popupSlide.update({
      where: { id },
      data: { isActive: nextActive },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Toggle popup slide error:", error);
    return NextResponse.json(
      { error: "เปลี่ยนสถานะไม่สำเร็จ" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.popupSlide.findUnique({ where: { id } });

    // ลบไฟล์รูปภาพออกจากเซิร์ฟเวอร์ทันที
    if (existing?.imageUrl) {
      await deleteLocalUploadFile(existing.imageUrl);
    }

    await prisma.popupSlide.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete popup slide error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถลบรายการได้" },
      { status: 500 },
    );
  }
}
