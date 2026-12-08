import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";
import { deleteUploadedFile } from "@/lib/file-cleanup";

export async function PATCH(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const updated = await prisma.hospitalDocument.update({
    where: { id },
    data: { downloadCount: { increment: 1 } },
  });
  return NextResponse.json(updated);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await verifySession();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const existing = await prisma.hospitalDocument.findUnique({ where: { id } });
  if (existing && existing.fileUrl && existing.fileUrl !== body.fileUrl) {
    await deleteUploadedFile(existing.fileUrl);
  }

  const updated = await prisma.hospitalDocument.update({
    where: { id },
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

  return NextResponse.json(updated);
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await verifySession();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.hospitalDocument.findUnique({ where: { id } });

  await prisma.hospitalDocument.delete({ where: { id } });

  if (existing) {
    await deleteUploadedFile(existing.fileUrl);
  }

  return NextResponse.json({ success: true });
}
