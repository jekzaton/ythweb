import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken, COOKIE_NAME } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อผู้ใช้งานและรหัสผ่าน" },
        { status: 400 },
      );
    }

    // หากตาราง User ยังว่างเปล่า (เพิ่งเชื่อมต่อ DB ใหม่) ให้สร้างบัญชี admin เริ่มต้นให้อัตโนมัติ
    const userCount = await prisma.user.count();
    if (userCount === 0 && username === "admin") {
      const defaultHash = await bcrypt.hash("admin1234", 10);
      await prisma.user.create({
        data: {
          username: "admin",
          passwordHash: defaultHash,
          fullName: "ผู้ดูแลระบบ รพ.ยางตลาด",
        },
      });
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return NextResponse.json(
        { error: "ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง" },
        { status: 401 },
      );
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง" },
        { status: 401 },
      );
    }

    const token = await signToken({
      userId: user.id,
      username: user.username,
      fullName: user.fullName,
    });

    // เช็กโปรโตคอลจริงจาก Origin/Referer ของเบราว์เซอร์ เพื่อไม่ให้บล็อก Cookie บน http://ip:2024
    const origin =
      req.headers.get("origin") || req.headers.get("referer") || "";
    const isHttps = origin.startsWith("https://");

    const res = NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );

    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 12, // 12 ชั่วโมง ตามอายุ JWT
    });

    return res;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล" },
      { status: 500 },
    );
  }
}
