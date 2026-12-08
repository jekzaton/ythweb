import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
<<<<<<< HEAD
import { signToken, COOKIE_NAME } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อผู้ใช้งานและรหัสผ่าน" },
=======
import { COOKIE_NAME, signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();
    if (!username || !password) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน" },
>>>>>>> a889481a6ccb54a4a78ea284a3377bfd463eb21d
        { status: 400 },
      );
    }

<<<<<<< HEAD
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
=======
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return NextResponse.json(
        { error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" },
>>>>>>> a889481a6ccb54a4a78ea284a3377bfd463eb21d
        { status: 401 },
      );
    }

    const token = await signToken({
      userId: user.id,
      username: user.username,
      fullName: user.fullName,
    });

<<<<<<< HEAD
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
=======
    const response = NextResponse.json({
      success: true,
      user: { username: user.username, fullName: user.fullName },
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในระบบ" },
>>>>>>> a889481a6ccb54a4a78ea284a3377bfd463eb21d
      { status: 500 },
    );
  }
}
