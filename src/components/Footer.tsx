"use client";

import { useEffect, useRef, useState } from "react";
import {
  Users,
  Code2,
  ShieldAlert,
  X,
  MapPin,
  PhoneCall,
  ArrowUpRight,
  HeartPulse,
} from "lucide-react";
import { APP_CREDITS, verifyCreditIntegrity } from "@/lib/constants";
import Image from "next/image";
import { withBasePath } from "@/lib/axios";

interface FooterProps {
  totalVisits?: number;
}

const QUICK_LINKS = [
  { href: "#", label: "หน้าแรก" },
  { href: "#three-column-board", label: "ข่าวและประกาศ" },
  { href: "#about-hospital", label: "วิสัยทัศน์ & ผู้บริหาร" },
  { href: "#hospital-documents", label: "ดาวน์โหลดเอกสาร" },
  { href: "#hospital-apps", label: "แอปพลิเคชัน รพ." },
];

export default function Footer({ totalVisits = 0 }: FooterProps) {
  const footerRef = useRef<HTMLElement | null>(null);
  const creditRef = useRef<HTMLSpanElement | null>(null);
  const isRestoringRef = useRef(false);

  // ตรวจสอบความถูกต้องตั้งแต่ตอนสร้าง State (ป้องกัน Error: setState synchronously in useEffect)
  const [tamperAlert, setTamperAlert] = useState<boolean>(
    () => !verifyCreditIntegrity(APP_CREDITS.label),
  );

  useEffect(() => {
    const footerEl = footerRef.current;
    const creditEl = creditRef.current;
    if (!footerEl || !creditEl) return;

    const restoreAndAlert = () => {
      if (isRestoringRef.current) return;
      isRestoringRef.current = true;

      const currentEl = creditRef.current;
      if (currentEl) {
        currentEl.textContent = "@2026 By TonThanatnin version 1.0";
        currentEl.style.display = "inline-block";
        currentEl.style.visibility = "visible";
        currentEl.style.opacity = "1";
      }

      setTamperAlert(true);

      queueMicrotask(() => {
        isRestoringRef.current = false;
      });
    };

    const checkDomIntegrity = () => {
      if (isRestoringRef.current) return;
      const currentEl = creditRef.current;

      if (!currentEl || !document.body.contains(currentEl)) {
        restoreAndAlert();
        return;
      }

      const style = window.getComputedStyle(currentEl);
      const isHidden =
        style.display === "none" ||
        style.visibility === "hidden" ||
        parseFloat(style.opacity || "1") === 0;

      if (!verifyCreditIntegrity(currentEl.textContent || "") || isHidden) {
        restoreAndAlert();
      }
    };

    const observer = new MutationObserver(() => {
      checkDomIntegrity();
    });

    observer.observe(footerEl, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["style", "class", "hidden"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <footer
        ref={footerRef}
        className="relative bg-gradient-to-b from-[#1E293B] via-[#1B2536] to-[#131B29] text-slate-300 overflow-hidden"
      >
        {/* เส้นแถบสีไล่เฉดด้านบนสุดของ Footer */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#4CAF4F] via-emerald-400 to-teal-500" />

        {/* วงแสงอ่อนด้านหลัง */}
        <div className="pointer-events-none absolute -top-24 right-10 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 w-80 h-80 rounded-full bg-teal-500/10 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
          {/* ส่วนเนื้อหาหลัก 3 คอลัมน์ */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            {/* คอลัมน์ 1: ข้อมูลโรงพยาบาล (5 cols) */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-13 h-13 rounded-2xl bg-white/10 border border-white/15 p-2 flex items-center justify-center shadow-sm shrink-0">
                  <Image
                    src={withBasePath("/images/logo/logo-icon.svg")}
                    alt="โลโก้โรงพยาบาลยางตลาด"
                    width={48}
                    height={48}
                    unoptimized
                    className="w-full h-full object-contain"
                  />
                </div>

                <div>
                  <p className="font-bold text-white text-lg tracking-tight">
                    โรงพยาบาล
                    <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                      ยางตลาด
                    </span>
                  </p>
                  <p className="text-xs font-medium text-emerald-300/90">
                    Yangtalad Hospital • จังหวัดกาฬสินธุ์
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md">
                เป็นโรงพยาบาลแม่ข่ายที่เป็นเลิศในจังหวัดกาฬสินธุ์ ภายในปี 2570
                มุ่งมั่นให้บริการสุขภาพที่ได้มาตรฐาน ปลอดภัย และใส่ใจดุจญาติมิตร
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  อำเภอยางตลาด จังหวัดกาฬสินธุ์
                </span>
                <a
                  href="tel:1669"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-200 font-semibold transition"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  เจ็บป่วยฉุกเฉิน โทร. 1669
                </a>
              </div>
            </div>

            {/* คอลัมน์ 2: เมนูลัดเข้าถึงข้อมูล (3 cols) */}
            <div className="md:col-span-3 space-y-3">
              <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                <span className="w-1.5 h-4 rounded-full bg-gradient-to-b from-[#4CAF4F] to-teal-400" />
                <span>เมนูลัดบริการข้อมูล</span>
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                {QUICK_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="group inline-flex items-center gap-1.5 text-slate-400 hover:text-emerald-300 transition-colors"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* คอลัมน์ 3: การ์ดสถิติผู้เข้าชมเว็บไซต์ (4 cols) */}
            <div className="md:col-span-4">
              <div className="rounded-2xl bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 p-5 backdrop-blur-sm shadow-lg">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#4CAF4F] to-teal-500 text-white shadow-sm">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        สถิติผู้เข้าชมเว็บไซต์
                      </p>
                      <p className="text-[11px] text-slate-400">
                        ระบบนับจำนวนการเข้าใช้งานจริง
                      </p>
                    </div>
                  </div>
                  <HeartPulse className="w-5 h-5 text-emerald-400/70" />
                </div>

                <div className="mt-3 pt-3 border-t border-white/10 flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">จำนวนสะสม</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
                      {Number(totalVisits || 0).toLocaleString("th-TH")}
                    </span>
                    <span className="text-xs text-slate-400">ครั้ง</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* แถวล่างสุด: ลิขสิทธิ์ + แถบเครดิตผู้พัฒนา */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p className="text-center sm:text-left">
              © 2026 โรงพยาบาลยางตลาด (Yangtalad Hospital)
              สงวนลิขสิทธิ์ตามกฎหมาย
            </p>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 border border-emerald-400/30 shadow-sm">
              <Code2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span
                ref={creditRef}
                className="font-semibold tracking-wide bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent select-none"
              >
                {APP_CREDITS.label}
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* หน้าต่างแจ้งเตือน พ.ร.บ. คอมพิวเตอร์ฯ เมื่อตรวจพบการแก้ไขหรือลบเครดิต */}
      {tamperAlert && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-white border-2 border-rose-500 shadow-2xl overflow-hidden transition-all duration-200">
            <div className="bg-gradient-to-r from-rose-600 to-red-600 px-5 py-4 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-6 h-6 shrink-0" />
                <h3 className="font-bold text-base">
                  แจ้งเตือนการละเมิดลิขสิทธิ์และแก้ไขข้อมูลระบบ
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTamperAlert(false)}
                aria-label="ปิดหน้าต่างแจ้งเตือน"
                className="p-1 rounded-lg hover:bg-white/20 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3.5 text-sm text-slate-700 leading-relaxed">
              <p className="font-semibold text-rose-700">
                ตรวจพบการแก้ไข ดัดแปลง หรือพยายามลบข้อมูลเครดิตผู้พัฒนาระบบ!
              </p>
              <p className="text-xs sm:text-sm text-slate-600">
                การแก้ไข ทำลาย หรือดัดแปลงข้อมูลคอมพิวเตอร์ของผู้อื่นโดยมิชอบ
                อาจเข้าข่ายความผิดตาม{" "}
                <span className="font-semibold text-slate-900">
                  พระราชบัญญัติว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์ พ.ศ.
                  2550 และที่แก้ไขเพิ่มเติม (มาตรา 9 และ มาตรา 10)
                </span>{" "}
                มีโทษทั้งจำคุกและปรับ
              </p>
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setTamperAlert(false)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
                >
                  รับทราบและปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
