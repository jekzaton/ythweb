import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

async function deleteLocalUploadFile(fileUrl?: string | null) {
  if (!fileUrl) return;
  // รองรับเฉพาะไฟล์ที่อัปโหลดเก็บไว้ในโฟลเดอร์ public/uploads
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
    const existing = await prisma.hospitalApp.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: "ไม่พบข้อมูล" }, { status: 404 });
    }

    const nextIconUrl: string | null = body.iconUrl?.trim() || null;

    // หากมีการเปลี่ยนรูปใหม่ หรือลบรูปเดิมออก ให้ลบไฟล์รูปเก่าออกจากเซิร์ฟเวอร์ทันที
    if (existing.iconUrl && existing.iconUrl !== nextIconUrl) {
      await deleteLocalUploadFile(existing.iconUrl);
    }

    const updated = await prisma.hospitalApp.update({
      where: { id },
      data: {
        name: body.name,
        tagline: body.tagline || "",
        description: body.description || "",
        href: body.href,
        badge: body.badge || "บริการออนไลน์",
        iconName: body.iconName || "Smartphone",
        iconUrl: nextIconUrl,
        gradient: body.gradient || "from-[#4CAF4F] to-emerald-500",
        sortOrder: Number(body.sortOrder) || 1,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update app error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถแก้ไขแอปพลิเคชันได้" },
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
    const existing = await prisma.hospitalApp.findUnique({ where: { id } });

    if (existing?.iconUrl) {
      await deleteLocalUploadFile(existing.iconUrl);
    }

    await prisma.hospitalApp.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete app error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถลบแอปพลิเคชันได้" },
      { status: 500 },
    );
  }
}
