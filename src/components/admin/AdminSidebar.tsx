"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Newspaper,
  Image as ImageIcon,
  FolderDown,
  Camera,
  Smartphone,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  ExternalLink,
  LogOut,
  X,
  ShieldCheck,
  Megaphone,
} from "lucide-react";
import { withBasePath } from "@/lib/axios";

export type AdminTabKey =
  | "POSTS"
  | "SLIDES"
  | "DOCUMENTS"
  | "ACTIVITIES"
  | "APPS"
  | "SETTINGS"
  | "POPUPS";

interface AdminSidebarProps {
  activeTab: AdminTabKey;
  onSelectTab: (tab: AdminTabKey) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
  counts: {
    posts: number;
    slides: number;
    documents: number;
    activities: number;
    apps: number;
    popups: number;
  };
}

export default function AdminSidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onLogout,
  counts,
}: AdminSidebarProps) {
  const navGroups = [
    {
      groupLabel: "จัดการเนื้อหาและสื่อ",
      items: [
        {
          id: "POSTS" as AdminTabKey,
          label: "ข่าวและประกาศ",
          subLabel: "ประชาสัมพันธ์ จัดซื้อ รับสมัคร",
          icon: Newspaper,
          count: counts.posts,
        },
        {
          id: "SLIDES" as AdminTabKey,
          label: "สไลด์โชว์หน้าแรก",
          subLabel: "แบนเนอร์และข่าวเด่น (6 ช่อง)",
          icon: ImageIcon,
          count: counts.slides,
        },
        {
          id: "ACTIVITIES" as AdminTabKey,
          label: "ภาพกิจกรรม รพ.",
          subLabel: "อัลบั้มภาพและโครงการชุมชน",
          icon: Camera,
          count: counts.activities,
        },
        {
          id: "DOCUMENTS" as AdminTabKey,
          label: "ศูนย์ดาวน์โหลดเอกสาร",
          subLabel: "แบบฟอร์ม คู่มือ และประกาศ",
          icon: FolderDown,
          count: counts.documents,
        },
      ],
    },
    {
      groupLabel: "ระบบบริการและองค์กร",
      items: [
        {
          id: "APPS" as AdminTabKey,
          label: "แอปพลิเคชัน รพ.",
          subLabel: "ระบบบริการออนไลน์และลิงก์ด่วน",
          icon: Smartphone,
          count: counts.apps,
        },
        {
          id: "SETTINGS" as AdminTabKey,
          label: "ข้อมูล รพ. & ผู้บริหาร",
          subLabel: "ผู้อำนวยการ วิสัยทัศน์ เข็มมุ่ง",
          icon: Settings,
          count: undefined,
        },
        {
          id: "POPUPS" as AdminTabKey,
          label: "ป๊อปอัปประชาสัมพันธ์",
          subLabel: "Popup ก่อนเข้าเว็บ (สูงสุด 6 รูป)",
          icon: Megaphone,
          count: counts.popups,
        },
      ],
    },
  ];

  const renderSidebarContent = (isMobileDrawer = false) => {
    const isMini = collapsed && !isMobileDrawer;

    return (
      <div className="flex flex-col h-full bg-white border-r border-slate-200/80 select-none">
        {/* ส่วนหัวแบรนด์โรงพยาบาล */}
        <div
          className={`h-16 px-4 border-b border-slate-100 flex items-center ${
            isMini ? "justify-center" : "justify-between"
          } gap-2 shrink-0`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/70 p-1.5 flex items-center justify-center shrink-0 shadow-2xs">
              <Image
                src={withBasePath("/images/logo/logo-icon.svg")}
                alt="โลโก้โรงพยาบาลยางตลาด"
                width={32}
                height={32}
                unoptimized
                className="w-full h-full object-contain"
              />
            </div>

            {!isMini && (
              <div className="min-w-0">
                <span className="font-bold text-slate-800 text-sm block truncate leading-tight">
                  รพ.ยางตลาด CMS
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#4CAF4F] font-semibold mt-0.5">
                  <ShieldCheck className="w-3 h-3" />
                  Admin Portal
                </span>
              </div>
            )}
          </div>

          {/* ปุ่มปิด Drawer บนมือถือ */}
          {isMobileDrawer && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="ปิดเมนู"
              className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* รายการเมนูนำทาง */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          {navGroups.map((group) => (
            <div key={group.groupLabel} className="space-y-1.5">
              {!isMini ? (
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  {group.groupLabel}
                </p>
              ) : (
                <div className="h-px bg-slate-100 mx-2 my-2" />
              )}

              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      if (isMobileDrawer) onCloseMobile();
                    }}
                    title={isMini ? item.label : undefined}
                    className={`group relative w-full flex items-center ${
                      isMini
                        ? "justify-center px-2 py-3"
                        : "justify-between px-3.5 py-2.5"
                    } rounded-2xl transition-all duration-150 cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-md shadow-emerald-500/20"
                        : "text-slate-600 hover:bg-emerald-50/75 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-[#F5F7FA] text-slate-500 group-hover:bg-white group-hover:text-[#4CAF4F]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      {!isMini && (
                        <div className="text-left min-w-0">
                          <span className="block text-xs sm:text-[13px] font-bold truncate leading-snug">
                            {item.label}
                          </span>
                          <span
                            className={`block text-[10px] truncate ${
                              isActive ? "text-emerald-50" : "text-slate-400"
                            }`}
                          >
                            {item.subLabel}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* ตัวนับจำนวนข้อมูล */}
                    {!isMini && item.count !== undefined && (
                      <span
                        className={`ml-2 px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums shrink-0 ${
                          isActive
                            ? "bg-white/25 text-white"
                            : "bg-slate-100 text-slate-500 group-hover:bg-emerald-100/70 group-hover:text-[#4CAF4F]"
                        }`}
                      >
                        {item.count}
                      </span>
                    )}

                    {/* จุดแจ้งเตือนมุมไอคอนตอนย่อ Sidebar */}
                    {isMini && isActive && (
                      <span className="absolute right-1.5 top-2 w-2 h-2 rounded-full bg-white ring-2 ring-emerald-500" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* ส่วนท้าย Sidebar: ปุ่มย่อ/ขยาย, ดูหน้าเว็บ และออกจากระบบ */}
        <div className="p-3 border-t border-slate-100 bg-[#F5F7FA]/50 space-y-2 shrink-0">
          {/* ปุ่มย่อ/ขยาย Sidebar (เฉพาะบนหน้าจอ Desktop) */}
          {!isMobileDrawer && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={isMini ? "ขยายแถบเมนู" : "ย่อแถบเมนู"}
              className={`w-full flex items-center ${
                isMini ? "justify-center" : "justify-between px-3.5"
              } py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-slate-600 hover:text-[#4CAF4F] border border-slate-200/80 text-xs font-semibold transition cursor-pointer`}
            >
              {!isMini && <span>ย่อแถบเมนู</span>}
              {isMini ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}

          {/* ปุ่มเปิดดูหน้าเว็บไซต์ */}
          <Link
            href="/"
            title={isMini ? "ดูหน้าเว็บไซต์" : undefined}
            className={`w-full flex items-center ${
              isMini ? "justify-center" : "justify-center gap-2 px-3.5"
            } py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/80 text-xs font-semibold transition`}
          >
            <ExternalLink className="w-4 h-4 text-[#4CAF4F] shrink-0" />
            {!isMini && <span>ดูหน้าเว็บไซต์</span>}
          </Link>

          {/* ปุ่มออกจากระบบ */}
          <button
            type="button"
            onClick={onLogout}
            title={isMini ? "ออกจากระบบ" : undefined}
            className={`w-full flex items-center ${
              isMini ? "justify-center" : "justify-center gap-2 px-3.5"
            } py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/60 text-xs font-semibold transition cursor-pointer`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isMini && <span>ออกจากระบบ</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar (ย่อ/ขยายได้) */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-300 ease-in-out ${
          collapsed ? "w-20" : "w-72"
        }`}
      >
        <div className="sticky top-0 h-dvh">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-50 lg:hidden bg-slate-900/50 backdrop-blur-xs flex"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full shadow-2xl"
          >
            {renderSidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
