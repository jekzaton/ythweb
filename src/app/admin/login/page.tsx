"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "react-toastify";
import { ArrowLeft, Lock, Loader2 } from "lucide-react";
import { api, withBasePath } from "@/lib/axios";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post(
        "/auth/login",
        { username, password },
        { withCredentials: true },
      );
      toast.success(`ยินดีต้อนรับ ${data?.user?.fullName || "ผู้ดูแลระบบ"}`);

      // สั่งเปลี่ยนหน้าแบบเต็มหน้า เพื่อให้ Browser แนบ Cookie ไปกับ Request ทันที
      window.location.href = withBasePath("/admin");
    } catch (err) {
      const axiosErr = err as { friendlyMessage?: string };
      toast.error(
        axiosErr?.friendlyMessage || "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F7FA] via-emerald-50/50 to-teal-50/60 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 p-2.5 flex items-center justify-center mb-3">
            <Image
              src={withBasePath("/images/logo/logo-icon.svg")}
              alt="โลโก้โรงพยาบาลยางตลาด"
              width={44}
              height={44}
              unoptimized
              className="w-full h-full object-contain"
            />
          </div>

          <h1 className="text-xl font-bold text-slate-800">
            ระบบจัดการเว็บไซต์โรงพยาบาลยางตลาด
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic Content Management System (CMS)
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              ชื่อผู้ใช้ (Username)
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ชื่อผู้ใช้งาน"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              รหัสผ่าน (Password)
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-60 text-white font-semibold text-sm shadow-md shadow-emerald-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            <span>
              {submitting ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบจัดการ"}
            </span>
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#4CAF4F]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> กลับสู่หน้าหลักเว็บไซต์
          </Link>
        </div>
      </div>
    </div>
  );
}
