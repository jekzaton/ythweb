import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();

  const activities = await prisma.activity.findMany({
    where: {
      isPublished: true,
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { summary: { contains: q } },
              { location: { contains: q } },
            ],
          }
        : {}),
    },
    include: {
      images: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      },
    },
    orderBy: [{ activityDate: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(activities, {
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
    if (!body.title || !body.content) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อกิจกรรมและรายละเอียด" },
        { status: 400 },
      );
    }

    const imageList: {
      imageUrl: string;
      caption?: string;
      sortOrder?: number;
    }[] = Array.isArray(body.images) ? body.images : [];

    const resolvedCover =
      body.coverImage || (imageList.length > 0 ? imageList[0].imageUrl : null);

    const created = await prisma.activity.create({
      data: {
        title: body.title,
        summary: body.summary || null,
        content: body.content,
        location: body.location || null,
        activityDate: body.activityDate
          ? new Date(body.activityDate)
          : new Date(),
        coverImage: resolvedCover,
        isFeatured: Boolean(body.isFeatured),
        images: {
          create: imageList.map((img, idx) => ({
            imageUrl: img.imageUrl,
            caption: img.caption || null,
            sortOrder: img.sortOrder ?? idx + 1,
          })),
        },
      },
      include: { images: true },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Create activity failed:", error);
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกข้อมูลกิจกรรมได้" },
      { status: 500 },
    );
  }
}
