import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q")?.trim();

  const posts = await prisma.post.findMany({
    where: {
      isPublished: true,
      ...(category && category !== "ALL" ? { category } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { summary: { contains: q } },
              { content: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: [{ createdAt: "desc" }],
  });

  return NextResponse.json(posts, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function POST(req: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  if (!body.title || !body.category || !body.content) {
    return NextResponse.json(
      { error: "กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน" },
      { status: 400 },
    );
  }

  const post = await prisma.post.create({
    data: {
      title: body.title,
      category: body.category,
      summary: body.summary || null,
      content: body.content,
      coverImage: body.coverImage || null,
      attachmentUrl: body.attachmentUrl || null,
      videoUrl: body.videoUrl || null,
      isFeatured: Boolean(body.isFeatured),
    },
  });

  return NextResponse.json(post, { status: 201 });
}
