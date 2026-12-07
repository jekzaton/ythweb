"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import {
  Smartphone,
  CalendarCheck,
  ShieldCheck,
  Video,
  MessageCircle,
  Activity,
  FileSearch,
  HeartPulse,
  Stethoscope,
  Globe,
  Pencil,
  Trash2,
  Plus,
  Search,
  X,
  CheckCircle2,
  ExternalLink,
  Palette,
  Layers,
  Image as ImageIcon,
  type LucideIcon,
} from "lucide-react";
import { api, withBasePath } from "@/lib/axios";
import MediaUploaderField from "./MediaUploaderField";
import AdminPagination from "./AdminPagination";
import type { AppItem } from "./types";

interface AdminAppsTabProps {
  apps: AppItem[];
  onRefresh: () => void;
  onError: (err: unknown, fallback: string) => void;
  onUnauthorized?: () => void;
}

const ICON_MAP: Record<string, LucideIcon> = {
  Smartphone,
  CalendarCheck,
  ShieldCheck,
  Video,
  MessageCircle,
  Activity,
  FileSearch,
  HeartPulse,
  Stethoscope,
  Globe,
};

const ICON_OPTIONS = Object.keys(ICON_MAP);

const GRADIENT_OPTIONS = [
  { label: "เขียวใบไม้ - มรกต", value: "from-[#4CAF4F] to-emerald-500" },
  { label: "เทอร์ควอยซ์ - ฟ้า", value: "from-teal-500 to-cyan-500" },
  { label: "ฟ้า - น้ำเงิน", value: "from-sky-500 to-blue-600" },
  { label: "มรกตเข้ม - เทอร์ควอยซ์", value: "from-emerald-600 to-teal-600" },
  { label: "ส้ม - อำพัน", value: "from-amber-500 to-orange-500" },
];

const EMPTY_APP = {
  name: "",
  tagline: "",
  description: "",
  href: "",
  badge: "บริการออนไลน์",
  iconName: "Smartphone",
  iconUrl: "",
  gradient: "from-[#4CAF4F] to-emerald-500",
  sortOrder: 1,
};

function renderAppIcon(iconName: string, className = "w-5 h-5") {
  const IconComp = ICON_MAP[iconName] || Smartphone;
  return <IconComp className={className} />;
}

export default function AdminAppsTab({
  apps,
  onRefresh,
  onError,
  onUnauthorized = () => {},
}: AdminAppsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_APP);
  const [iconMode, setIconMode] = useState<"IMAGE" | "ICON">("IMAGE");
  const [submitting, setSubmitting] = useState(false);

  // เก็บประวัติ URL ที่อัปโหลดใหม่ในรอบนี้ เพื่อลบไฟล์ขยะออกจากเซิร์ฟเวอร์หากเปลี่ยนรูปหรือยกเลิก
  const [originalIconUrl, setOriginalIconUrl] = useState<string>("");
  const [sessionUploadedUrls, setSessionUploadedUrls] = useState<string[]>([]);

  // ตัวกรอง ค้นหา จำนวนต่อหน้า และหน้าปัจจุบัน
  const [badgeFilter, setBadgeFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const listTopRef = useRef<HTMLDivElement | null>(null);

  const cleanupUnsavedUploads = (urlsToKeep: string[] = []) => {
    sessionUploadedUrls.forEach((url) => {
      if (url && !urlsToKeep.includes(url)) {
        api.delete("/upload", { params: { url } }).catch(() => {});
      }
    });
    setSessionUploadedUrls([]);
  };

  const resetForm = (preserveSavedUrl?: string) => {
    cleanupUnsavedUploads(preserveSavedUrl ? [preserveSavedUrl] : []);
    setEditingId(null);
    setOriginalIconUrl("");
    setForm(EMPTY_APP);
    setIconMode("IMAGE");
  };

  // จัดการเมื่ออัปโหลดรูปใหม่หรือกดลบรูปใน MediaUploaderField
  const handleIconUrlChange = (nextUrl: string) => {
    const prevUrl = form.iconUrl;

    // หากอัปโหลดรูปใหม่แทนที่รูปชั่วคราวที่เพิ่งอัปโหลดไปก่อนหน้า ให้ลบรูปชั่วคราวเก่าทิ้งทันที
    if (
      prevUrl &&
      prevUrl !== nextUrl &&
      prevUrl !== originalIconUrl &&
      sessionUploadedUrls.includes(prevUrl)
    ) {
      api.delete("/upload", { params: { url: prevUrl } }).catch(() => {});
    }

    if (nextUrl && nextUrl !== originalIconUrl) {
      setSessionUploadedUrls((prev) =>
        prev.includes(nextUrl) ? prev : [...prev, nextUrl],
      );
    }

    setForm((prev) => ({ ...prev, iconUrl: nextUrl }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const finalIconUrl = iconMode === "IMAGE" ? form.iconUrl.trim() : "";

    try {
      const payload = {
        ...form,
        iconUrl: finalIconUrl,
      };

      if (editingId) {
        await api.put(`/apps/${editingId}`, payload);
        toast.success("บันทึกการแก้ไขแอปพลิเคชันเรียบร้อยแล้ว");
      } else {
        await api.post("/apps", payload);
        toast.success("เพิ่มแอปพลิเคชันเรียบร้อยแล้ว");
        setCurrentPage(1);
      }

      // เก็บเฉพาะไฟล์ที่บันทึกจริง ส่วนไฟล์ชั่วคราวอื่นที่ไม่ได้ใช้ให้ลบทิ้ง
      resetForm(finalIconUrl);
      onRefresh();
    } catch (err) {
      onError(err, "บันทึกข้อมูลแอปไม่สำเร็จ");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (app: AppItem) => {
    cleanupUnsavedUploads();
    const existingUrl = app.iconUrl || "";
    setEditingId(app.id);
    setOriginalIconUrl(existingUrl);
    setIconMode(existingUrl ? "IMAGE" : "ICON");
    setForm({
      name: app.name,
      tagline: app.tagline,
      description: app.description,
      href: app.href,
      badge: app.badge,
      iconName: app.iconName,
      iconUrl: existingUrl,
      gradient: app.gradient,
      sortOrder: app.sortOrder,
    });
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (id: string) => {
    if (
      !confirm("ยืนยันการลบแอปพลิเคชันนี้? (รูปภาพไอคอนจะถูกลบออกจากระบบด้วย)")
    ) {
      return;
    }
    try {
      await api.delete(`/apps/${id}`);
      if (editingId === id) {
        resetForm();
      }
      toast.success("ลบแอปพลิเคชันและรูปภาพเรียบร้อยแล้ว");
      onRefresh();
    } catch (err) {
      onError(err, "ลบแอปพลิเคชันไม่สำเร็จ");
    }
  };

  // สรุปรายชื่อป้ายกำกับ (Badge) ที่มีทั้งหมด
  const uniqueBadges = Array.from(
    new Set(apps.map((a) => a.badge).filter(Boolean)),
  );
  const externalLinkCount = apps.filter((a) =>
    /^https?:\/\//i.test(a.href.trim()),
  ).length;
  const customImageCount = apps.filter((a) => Boolean(a.iconUrl)).length;

  // กรองรายการแอปพลิเคชัน + คำนวณ Pagination
  const filteredApps = apps.filter((app) => {
    const matchBadge = badgeFilter === "ALL" || app.badge === badgeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      app.name.toLowerCase().includes(q) ||
      (app.tagline && app.tagline.toLowerCase().includes(q)) ||
      (app.description && app.description.toLowerCase().includes(q)) ||
      app.badge.toLowerCase().includes(q);
    return matchBadge && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredApps.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedApps = filteredApps.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const previewHasCustomImage =
    iconMode === "IMAGE" && Boolean(form.iconUrl.trim());

  return (
    <div className="space-y-6">
      {/* ==================== แถบสรุปภาพรวมระบบบริการ (Quick Metrics) ==================== */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => {
            setBadgeFilter("ALL");
            setCurrentPage(1);
          }}
          className={`group rounded-2xl p-3.5 text-left border transition-all cursor-pointer ${
            badgeFilter === "ALL"
              ? "bg-white border-emerald-400 shadow-md shadow-emerald-500/10 ring-1 ring-emerald-400/40"
              : "bg-white/85 hover:bg-white border-slate-200/80 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 group-hover:text-slate-700">
              แอปพลิเคชันทั้งหมด
            </span>
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#4CAF4F] to-teal-500" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-800 tabular-nums">
            {apps.length}{" "}
            <span className="text-[11px] font-normal text-slate-400">ระบบ</span>
          </p>
        </button>

        <div className="rounded-2xl p-3.5 bg-white/85 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              ใช้รูปไอคอนอัปโหลดเอง
            </span>
            <ImageIcon className="w-3.5 h-3.5 text-teal-500" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-800 tabular-nums">
            {customImageCount}{" "}
            <span className="text-[11px] font-normal text-slate-400">
              รายการ
            </span>
          </p>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-2xl p-3.5 bg-white/85 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              ลิงก์ระบบภายนอก
            </span>
            <Globe className="w-3.5 h-3.5 text-[#4CAF4F]" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-800 tabular-nums">
            {externalLinkCount}{" "}
            <span className="text-[11px] font-normal text-slate-400">
              ลิงก์
            </span>
          </p>
        </div>
      </div>

      {/* ==================== พื้นที่ทำงานหลัก 2 คอลัมน์ (5 : 7) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* คอลัมน์ซ้าย: ฟอร์มสร้าง / แก้ไขแอปพลิเคชัน + Live Card Preview */}
        <div
          ref={formCardRef}
          className="lg:col-span-5 lg:sticky lg:top-22 rounded-3xl bg-white border border-slate-200/80 shadow-sm overflow-hidden"
        >
          <div
            className={`px-6 py-4 flex items-center justify-between gap-3 border-b ${
              editingId
                ? "bg-gradient-to-r from-amber-50 via-orange-50/70 to-white border-amber-200/70"
                : "bg-gradient-to-r from-[#F5F7FA] via-emerald-50/60 to-teal-50/50 border-slate-100"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-2xs ${
                  editingId
                    ? "bg-gradient-to-br from-amber-500 to-orange-500"
                    : "bg-gradient-to-br from-[#4CAF4F] to-teal-500"
                }`}
              >
                {editingId ? (
                  <Pencil className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </div>
              <div>
                <h2 className="font-bold text-slate-800 text-sm sm:text-base leading-tight">
                  {editingId
                    ? "แก้ไขแอปพลิเคชัน / บริการ"
                    : "เพิ่มแอปพลิเคชัน / บริการใหม่"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {editingId
                    ? "กำลังแก้ไขข้อมูลระบบบริการ กดบันทึกเพื่ออัปเดต"
                    : "อัปโหลดรูปไอคอนหรือเลือกไอคอนมาตรฐานได้ตามต้องการ"}
                </p>
              </div>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={() => resetForm()}
                title="ยกเลิกการแก้ไข"
                className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-500 border border-slate-200 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-5">
            {/* กล่องพรีวิวการ์ดตัวอย่างสด */}
            <div className="rounded-2xl bg-gradient-to-br from-[#F5F7FA] to-emerald-50/50 border border-slate-200/80 p-3.5">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                ตัวอย่างการแสดงผลจริงบนหน้าเว็บไซต์
              </span>
              <div className="bg-white rounded-xl p-3 border border-slate-100 flex items-center gap-3 shadow-2xs">
                {previewHasCustomImage ? (
                  <div className="relative w-12 h-12 rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 shrink-0 shadow-xs">
                    <Image
                      src={withBasePath(form.iconUrl)}
                      alt={form.name || "App Icon Preview"}
                      fill
                      unoptimized
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${form.gradient} text-white flex items-center justify-center shrink-0 shadow-sm`}
                  >
                    {renderAppIcon(form.iconName, "w-5 h-5")}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#4CAF4F] border border-emerald-200/70">
                    {form.badge || "บริการออนไลน์"}
                  </span>
                  <p className="text-xs font-bold text-slate-800 truncate mt-0.5">
                    {form.name || "ชื่อแอปพลิเคชัน / ระบบบริการ"}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {form.tagline || "คำโปรยสั้นๆ ของระบบบริการ"}
                  </p>
                </div>
              </div>
            </div>

            {/* กลุ่มที่ 1: รูปภาพไอคอน หรือ ไอคอนมาตรฐาน */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <Palette className="w-3.5 h-3.5 text-teal-500" />
                  <span>ไอคอน / โลโก้แอปพลิเคชัน</span>
                </div>

                {/* สวิตช์สลับโหมดไอคอน */}
                <div className="inline-flex p-0.5 rounded-xl bg-[#F5F7FA] border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => setIconMode("IMAGE")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      iconMode === "IMAGE"
                        ? "bg-white text-[#4CAF4F] shadow-2xs"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    อัปโหลดรูปภาพ
                  </button>
                  <button
                    type="button"
                    onClick={() => setIconMode("ICON")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      iconMode === "ICON"
                        ? "bg-white text-[#4CAF4F] shadow-2xs"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    ไอคอนสำเร็จรูป
                  </button>
                </div>
              </div>

              {iconMode === "IMAGE" ? (
                <div className="space-y-2.5">
                  <MediaUploaderField
                    label="รูปภาพไอคอน / โลโก้ (แนะนำ 1:1 จัตุรัส)"
                    mode="IMAGE"
                    value={form.iconUrl}
                    onChange={handleIconUrlChange}
                    onUnauthorized={onUnauthorized}
                  />

                  {form.iconUrl && (
                    <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-rose-50/70 border border-rose-200/70">
                      <span className="text-[11px] text-slate-600 truncate">
                        หากลบรูป ระบบจะลบไฟล์ออกจากเซิร์ฟเวอร์ให้ด้วย
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          handleIconUrlChange("");
                          toast.info("นำรูปไอคอนออกแล้ว (กดบันทึกเพื่อยืนยัน)");
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold shrink-0 transition cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>ลบรูป</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      เลือกไอคอน
                    </label>
                    <select
                      value={form.iconName}
                      onChange={(e) =>
                        setForm({ ...form, iconName: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-emerald-400 outline-none transition"
                    >
                      {ICON_OPTIONS.map((ic) => (
                        <option key={ic} value={ic}>
                          {ic}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      โทนสีพื้นหลังไอคอน
                    </label>
                    <select
                      value={form.gradient}
                      onChange={(e) =>
                        setForm({ ...form, gradient: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-emerald-400 outline-none transition"
                    >
                      {GRADIENT_OPTIONS.map((g) => (
                        <option key={g.value} value={g.value}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* กลุ่มที่ 2: ข้อมูลระบบบริการและลิงก์ */}
            <div className="pt-4 border-t border-slate-100 space-y-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Layers className="w-3.5 h-3.5 text-[#4CAF4F]" />
                <span>ข้อมูลระบบบริการและลิงก์</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  ชื่อแอปพลิเคชัน / ระบบ{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น หมอพร้อม / จองคิวตรวจออนไลน์"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    คำโปรยรอง (Tagline)
                  </label>
                  <input
                    type="text"
                    placeholder="เช่น นัดหมายล่วงหน้า 24 ชม."
                    value={form.tagline}
                    onChange={(e) =>
                      setForm({ ...form, tagline: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ป้ายกำกับ (Badge)
                  </label>
                  <input
                    type="text"
                    placeholder="เช่น บริการออนไลน์"
                    value={form.badge}
                    onChange={(e) =>
                      setForm({ ...form, badge: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  คำอธิบายสั้นๆ
                </label>
                <textarea
                  rows={2}
                  placeholder="อธิบายความสามารถหรือบริการของระบบ..."
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm leading-relaxed focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ลิงก์ปลายทาง (URL) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="https://... หรือ #news-section"
                    value={form.href}
                    onChange={(e) => setForm({ ...form, href: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ลำดับแสดงผล
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        sortOrder: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm tabular-nums focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  />
                </div>
              </div>
            </div>

            {/* ปุ่มบันทึก */}
            <div className="flex gap-2.5 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-emerald-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {submitting
                    ? "กำลังบันทึก..."
                    : editingId
                      ? "บันทึกการแก้ไข"
                      : "เพิ่มแอปพลิเคชัน"}
                </span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => resetForm()}
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition cursor-pointer"
                >
                  ยกเลิก
                </button>
              )}
            </div>
          </form>
        </div>

        {/* คอลัมน์ขวา: รายการแอปพลิเคชันทั้งหมดพร้อมตัวกรองและ Pagination */}
        <div ref={listTopRef} className="lg:col-span-7 space-y-4 scroll-mt-22">
          {/* แถบค้นหาและตัวกรองป้ายกำกับ */}
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-800 text-base">
                  แอปพลิเคชันและบริการออนไลน์ (
                  {filteredApps.length.toLocaleString("th-TH")})
                </h2>
                <p className="text-xs text-slate-400">
                  คลิกเปิดทดสอบลิงก์
                  หรือกดดินสอเพื่อปรับเปลี่ยนรูปภาพไอคอนและรายละเอียด
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="ค้นหาชื่อระบบ บริการ..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setCurrentPage(1);
                    }}
                    aria-label="ล้างคำค้นหา"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {uniqueBadges.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setBadgeFilter("ALL");
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                    badgeFilter === "ALL"
                      ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-2xs"
                      : "bg-[#F5F7FA] text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F]"
                  }`}
                >
                  ทั้งหมด ({apps.length})
                </button>
                {uniqueBadges.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => {
                      setBadgeFilter(b);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                      badgeFilter === b
                        ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-2xs"
                        : "bg-[#F5F7FA] text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F]"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* รายการการ์ดแอปพลิเคชัน */}
          {paginatedApps.length === 0 ? (
            <div className="bg-white p-14 rounded-3xl border border-slate-200/80 text-center space-y-2">
              <Smartphone className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                ไม่พบรายการแอปพลิเคชันที่ค้นหา
              </p>
              <p className="text-xs text-slate-400">
                สามารถเพิ่มระบบบริการออนไลน์ใหม่ได้จากแบบฟอร์มด้านซ้าย
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedApps.map((app) => {
                const isBeingEdited = editingId === app.id;
                const isExternal = /^https?:\/\//i.test(app.href.trim());

                return (
                  <div
                    key={app.id}
                    className={`group bg-white p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                      isBeingEdited
                        ? "border-amber-400 ring-2 ring-amber-400/25 shadow-md"
                        : "border-slate-200/80 hover:border-emerald-300 shadow-2xs hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* รูปภาพไอคอนที่อัปโหลด หรือ กล่องไอคอนไล่เฉดสี */}
                      {app.iconUrl ? (
                        <div className="relative w-12 h-12 rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                          <Image
                            src={withBasePath(app.iconUrl)}
                            alt={app.name}
                            fill
                            unoptimized
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${
                            app.gradient || "from-[#4CAF4F] to-emerald-500"
                          } text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform`}
                        >
                          {renderAppIcon(app.iconName, "w-5 h-5")}
                        </div>
                      )}

                      {/* รายละเอียดแอปพลิเคชัน */}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 text-[#4CAF4F] border border-emerald-200/70">
                            #{app.sortOrder} • {app.badge}
                          </span>
                          {app.tagline && (
                            <span className="text-[11px] text-slate-400 truncate">
                              {app.tagline}
                            </span>
                          )}
                        </div>

                        <h3 className="font-bold text-slate-800 text-sm line-clamp-1 group-hover:text-[#4CAF4F] transition-colors">
                          {app.name}
                        </h3>

                        <p className="text-xs text-slate-500 line-clamp-1">
                          {app.description || app.href}
                        </p>
                      </div>
                    </div>

                    {/* ปุ่มจัดการ */}
                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={app.href}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        title="เปิดทดสอบลิงก์"
                        className="p-2 rounded-xl text-[#4CAF4F] hover:bg-emerald-50 transition"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(app)}
                        className="p-2 rounded-xl text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                        title="แก้ไขรายการ"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(app.id)}
                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="ลบรายการ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* แถบ Pagination ด้านล่างรายการ (เลือกแสดง 5, 10, 50, 100 รายการ) */}
              <AdminPagination
                currentPage={safePage}
                totalItems={filteredApps.length}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setCurrentPage(1);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
