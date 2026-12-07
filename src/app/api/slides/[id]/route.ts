import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";
import { deleteUploadedFile } from "@/lib/file-cleanup";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  const updated = await prisma.slide.update({
    where: { id },
    data: { isActive: Boolean(body.isActive) },
  });

  return NextResponse.json(updated);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  const existing = await prisma.slide.findUnique({ where: { id } });
  if (existing && existing.imageUrl && existing.imageUrl !== body.imageUrl) {
    await deleteUploadedFile(existing.imageUrl);
  }

  const updated = await prisma.slide.update({
    where: { id },
    data: {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.subtitle !== undefined
        ? { subtitle: body.subtitle || null }
        : {}),
      ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl } : {}),
      ...(body.linkUrl !== undefined ? { linkUrl: body.linkUrl || null } : {}),
      ...(body.sortOrder !== undefined
        ? { sortOrder: Number(body.sortOrder) || 0 }
        : {}),
      ...(body.isActive !== undefined
        ? { isActive: Boolean(body.isActive) }
        : {}),
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.slide.findUnique({ where: { id } });

  await prisma.slide.delete({ where: { id } });

  if (existing) {
    await deleteUploadedFile(existing.imageUrl);
  }

  return NextResponse.json({ success: true });
}
