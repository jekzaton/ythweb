import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const cookieStore = await cookies();
  const hasVisited = cookieStore.get("hospital_visited")?.value;

  if (!hasVisited) {
    const stat = await prisma.siteStat.upsert({
      where: { id: "main" },
      update: { totalVisits: { increment: 1 } },
      create: { id: "main", totalVisits: 1 },
    });

    const res = NextResponse.json({ totalVisits: stat.totalVisits });
    res.cookies.set("hospital_visited", "1", {
      maxAge: 60 * 30, // นับ 1 ครั้งต่อ 30 นาทีต่อเครื่อง
      path: "/",
    });
    return res;
  }

  const current = await prisma.siteStat.findUnique({ where: { id: "main" } });
  return NextResponse.json({ totalVisits: current?.totalVisits ?? 1 });
}
