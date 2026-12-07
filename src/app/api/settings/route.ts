import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";
import { DEFAULT_HOSPITAL_SETTINGS } from "@/lib/default-site-data";
import { deleteUploadedFile } from "@/lib/file-cleanup";

export async function GET() {
  try {
    const record = await prisma.siteConfig.findUnique({
      where: { key: "hospital_settings" },
    });
    if (!record) return NextResponse.json(DEFAULT_HOSPITAL_SETTINGS);
    const parsed = JSON.parse(record.value);
    return NextResponse.json({ ...DEFAULT_HOSPITAL_SETTINGS, ...parsed });
  } catch {
    return NextResponse.json(DEFAULT_HOSPITAL_SETTINGS);
  }
}

export async function PUT(req: Request) {
  const session = await verifySession();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const existingRecord = await prisma.siteConfig.findUnique({
      where: { key: "hospital_settings" },
    });

    if (existingRecord) {
      const prev = JSON.parse(existingRecord.value);
      if (prev.directorImage && prev.directorImage !== body.directorImage) {
        await deleteUploadedFile(prev.directorImage);
      }
    }

    const merged = { ...DEFAULT_HOSPITAL_SETTINGS, ...body };
    await prisma.siteConfig.upsert({
      where: { key: "hospital_settings" },
      update: { value: JSON.stringify(merged) },
      create: { key: "hospital_settings", value: JSON.stringify(merged) },
    });

    return NextResponse.json(merged);
  } catch {
    return NextResponse.json(
      { error: "บันทึกการตั้งค่าไม่สำเร็จ" },
      { status: 500 },
    );
  }
}
