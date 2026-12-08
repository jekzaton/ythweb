"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Menu, X, Hospital } from "lucide-react";
import { withBasePath } from "@/lib/axios";

const NAV_LINKS = [
  { href: "#", label: "หน้าแรก" },
  { href: "#three-column-board", label: "ข่าวและประกาศ" },
  { href: "#about-hospital", label: "วิสัยทัศน์ & ผู้บริหาร" },
  { href: "#hospital-documents", label: "ดาวน์โหลดเอกสาร" },
  { href: "#hospital-apps", label: "แอปพลิเคชัน รพ." },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100/90 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group min-w-0">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100/80 p-1.5 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform shrink-0">
            {!logoError ? (
              <Image
                src={withBasePath("/images/logo/logo-icon.svg")}
                alt="โลโก้โรงพยาบาลยางตลาด"
                width={40}
                height={40}
                unoptimized
                priority
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain"
              />
            ) : (
              <Hospital className="w-6 h-6 text-[#4CAF4F]" />
            )}
          </div>
          <div className="min-w-0">
            <span className="font-bold text-slate-800 text-base sm:text-lg tracking-tight block leading-tight truncate">
              โรงพยาบาล
              <span className="bg-gradient-to-r from-[#4CAF4F] to-teal-500 bg-clip-text text-transparent">
                ยางตลาด
              </span>
            </span>
            <span className="text-[11px] font-medium text-slate-400 tracking-wide block truncate">
              Yangtalad Hospital
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="relative py-1 hover:text-[#4CAF4F] transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-0.5 after:w-0 hover:after:w-full after:bg-gradient-to-r after:from-[#4CAF4F] after:to-teal-500 after:transition-all"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs sm:text-sm font-medium shadow-sm shadow-emerald-500/20 transition-all"
          >
            <span>สำหรับเจ้าหน้าที่</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="เปิดเมนูนำทาง"
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-slate-100 px-4 pt-2 pb-4 space-y-1">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F] transition"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
