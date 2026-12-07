import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";
import { deleteUploadedFile } from "@/lib/file-cleanup";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const post = await prisma.post.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
  });
  return NextResponse.json(post);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await verifySession();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const updated = await prisma.post.update({
    where: { id },
    data: { isFeatured: Boolean(body.isFeatured) },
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

  const existing = await prisma.post.findUnique({ where: { id } });
  if (existing) {
    if (
      existing.coverImage &&
      existing.coverImage !== (body.coverImage || null)
    ) {
      await deleteUploadedFile(existing.coverImage);
    }
    if (
      existing.attachmentUrl &&
      existing.attachmentUrl !== (body.attachmentUrl || null)
    ) {
      await deleteUploadedFile(existing.attachmentUrl);
    }
  }

  const updated = await prisma.post.update({
    where: { id },
    data: {
      title: body.title,
      category: body.category,
      summary: body.summary || null,
      content: body.content,
      coverImage: body.coverImage || null,
      attachmentUrl: body.attachmentUrl || null,
      videoUrl: body.videoUrl || null,
      ...(body.isFeatured !== undefined
        ? { isFeatured: Boolean(body.isFeatured) }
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
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.post.findUnique({ where: { id } });

  await prisma.post.delete({ where: { id } });

  if (existing) {
    await deleteUploadedFile(existing.coverImage);
    await deleteUploadedFile(existing.attachmentUrl);
  }

  return NextResponse.json({ success: true });
}
