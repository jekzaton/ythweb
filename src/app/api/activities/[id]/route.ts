import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";
import { deleteUploadedFile } from "@/lib/file-cleanup";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const activity = await prisma.activity.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
      include: {
        images: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });
    return NextResponse.json(activity, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json({ error: "ไม่พบข้อมูลกิจกรรม" }, { status: 404 });
  }
}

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

  const updated = await prisma.activity.update({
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
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  const existing = await prisma.activity.findUnique({
    where: { id },
    include: { images: true },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "ไม่พบกิจกรรมที่ต้องการแก้ไข" },
      { status: 404 },
    );
  }

  const nextImages: {
    imageUrl: string;
    caption?: string;
    sortOrder?: number;
  }[] = Array.isArray(body.images) ? body.images : [];

  const nextCover =
    body.coverImage || (nextImages.length > 0 ? nextImages[0].imageUrl : null);

  const retainedUrls = new Set<string>(
    [nextCover, ...nextImages.map((img) => img.imageUrl)].filter(
      (u): u is string => Boolean(u),
    ),
  );

  const oldUrls = [
    existing.coverImage,
    ...existing.images.map((img) => img.imageUrl),
  ].filter((u): u is string => Boolean(u));

  for (const oldUrl of oldUrls) {
    if (!retainedUrls.has(oldUrl)) {
      await deleteUploadedFile(oldUrl);
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.activityImage.deleteMany({ where: { activityId: id } });

    return tx.activity.update({
      where: { id },
      data: {
        title: body.title,
        summary: body.summary || null,
        content: body.content,
        location: body.location || null,
        activityDate: body.activityDate
          ? new Date(body.activityDate)
          : existing.activityDate,
        coverImage: nextCover,
        ...(body.isFeatured !== undefined
          ? { isFeatured: Boolean(body.isFeatured) }
          : {}),
        images: {
          create: nextImages.map((img, idx) => ({
            imageUrl: img.imageUrl,
            caption: img.caption || null,
            sortOrder: img.sortOrder ?? idx + 1,
          })),
        },
      },
      include: {
        images: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });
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
  const existing = await prisma.activity.findUnique({
    where: { id },
    include: { images: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "ไม่พบข้อมูลกิจกรรม" }, { status: 404 });
  }

  await prisma.activity.delete({ where: { id } });

  const allUrlsToRemove = new Set<string>(
    [existing.coverImage, ...existing.images.map((img) => img.imageUrl)].filter(
      (u): u is string => Boolean(u),
    ),
  );

  for (const url of allUrlsToRemove) {
    await deleteUploadedFile(url);
  }

  return NextResponse.json({ success: true });
}
