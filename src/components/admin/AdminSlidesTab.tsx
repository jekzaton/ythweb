"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import {
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  Circle,
  Search,
  Layers,
  Image as ImageIcon,
  X,
  Newspaper,
  Camera,
  Plus,
  Sparkles,
  FileText,
  Link2,
} from "lucide-react";
import { api, withBasePath } from "@/lib/axios";
import { getCategoryLabel } from "@/lib/constants";
import MediaUploaderField from "./MediaUploaderField";
import AdminPagination from "./AdminPagination";
import type { SlideItem, PostItem } from "./types";
import type { HospitalActivityItem } from "@/components/activities/HospitalActivitiesSection";

interface AdminSlidesTabProps {
  slides: SlideItem[];
  posts?: PostItem[];
  activities?: HospitalActivityItem[];
  onRefresh: () => void;
  onError: (err: unknown, fallback: string) => void;
  onUnauthorized: () => void;
}

const MAX_HERO_SLIDES = 6;

const EMPTY_SLIDE = {
  title: "",
  subtitle: "",
  imageUrl: "",
  linkUrl: "",
  sortOrder: 1,
};

interface ActiveSlotItem {
  key: string;
  category: string;
  badge: string;
  title: string;
  imageUrl: string;
  onRemove: () => void;
}

function getSourceBadgeStyle(category: string): string {
  switch (category) {
    case "BANNER":
      return "bg-emerald-50 text-[#4CAF4F] border-emerald-200/80";
    case "PROCUREMENT":
      return "bg-amber-50 text-amber-700 border-amber-200/80";
    case "RECRUITMENT":
      return "bg-sky-50 text-sky-700 border-sky-200/80";
    case "ACTIVITY":
      return "bg-teal-50 text-teal-700 border-teal-200/80";
    default:
      return "bg-emerald-50 text-[#4CAF4F] border-emerald-200/80";
  }
}

export default function AdminSlidesTab({
  slides,
  posts = [],
  activities = [],
  onRefresh,
  onError,
  onUnauthorized,
}: AdminSlidesTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_SLIDE);
  const [submitting, setSubmitting] = useState(false);

  // สลับมุมมองฝั่งขวา: เลือกข่าว/กิจกรรม หรือ จัดการแบนเนอร์ที่สร้างเอง
  const [rightView, setRightView] = useState<"PICKER" | "BANNERS">("PICKER");
  const [sourceFilter, setSourceFilter] = useState<
    "ALL" | "PR_NEWS" | "PROCUREMENT" | "RECRUITMENT" | "ACTIVITY"
  >("ALL");
  const [pickerSearch, setPickerSearch] = useState("");
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const listTopRef = useRef<HTMLDivElement | null>(null);

  const eligiblePosts = posts.filter((p) =>
    ["PR_NEWS", "PROCUREMENT", "RECRUITMENT"].includes(p.category),
  );

  // ฟังก์ชันเปิด/ปิดการแสดงผลแต่ละประเภท
  const handleToggleBannerActive = async (slide: SlideItem) => {
    const nextState = !(slide.isActive ?? true);
    if (nextState && activeSlots.length >= MAX_HERO_SLIDES) {
      toast.warning(
        `สไลด์หน้าแรกแสดงได้สูงสุด ${MAX_HERO_SLIDES} รายการ กรุณานำรายการเดิมออกก่อน`,
      );
      return;
    }

    try {
      await api.patch(`/slides/${slide.id}`, { isActive: nextState });
      toast.success(nextState ? "เปิดแสดงบนสไลด์แล้ว" : "ซ่อนจากสไลด์แล้ว");
      onRefresh();
    } catch (err) {
      onError(err, "เปลี่ยนสถานะแบนเนอร์ไม่สำเร็จ");
    }
  };

  const handleTogglePostSlide = async (post: PostItem) => {
    const nextState = !post.isFeatured;
    if (nextState && activeSlots.length >= MAX_HERO_SLIDES) {
      toast.warning(
        `สไลด์หน้าแรกแสดงได้สูงสุด ${MAX_HERO_SLIDES} รายการ กรุณานำรายการเดิมออกก่อน`,
      );
      return;
    }

    try {
      await api.patch(`/posts/${post.id}`, { isFeatured: nextState });
      toast.success(
        nextState ? "เพิ่มขึ้นสไลด์หน้าแรกแล้ว" : "นำออกจากสไลด์หน้าแรกแล้ว",
      );
      onRefresh();
    } catch (err) {
      onError(err, "อัปเดตสถานะไม่สำเร็จ");
    }
  };

  const handleToggleActivitySlide = async (act: HospitalActivityItem) => {
    const nextState = !act.isFeatured;
    if (nextState && activeSlots.length >= MAX_HERO_SLIDES) {
      toast.warning(
        `สไลด์หน้าแรกแสดงได้สูงสุด ${MAX_HERO_SLIDES} รายการ กรุณานำรายการเดิมออกก่อน`,
      );
      return;
    }

    try {
      await api.patch(`/activities/${act.id}`, { isFeatured: nextState });
      toast.success(
        nextState ? "เพิ่มขึ้นสไลด์หน้าแรกแล้ว" : "นำออกจากสไลด์หน้าแรกแล้ว",
      );
      onRefresh();
    } catch (err) {
      onError(err, "อัปเดตสถานะไม่สำเร็จ");
    }
  };

  // รวมรายการที่กำลังแสดงอยู่จริงทั้งหมด (สูงสุด 6 ช่อง)
  const activeSlots: ActiveSlotItem[] = [
    ...slides
      .filter((s) => s.isActive ?? true)
      .map((s) => ({
        key: `banner-${s.id}`,
        category: "BANNER",
        badge: "แบนเนอร์",
        title: s.title,
        imageUrl: s.imageUrl,
        onRemove: () => handleToggleBannerActive(s),
      })),
    ...eligiblePosts
      .filter((p) => p.isFeatured)
      .map((p) => ({
        key: `post-${p.id}`,
        category: p.category,
        badge: getCategoryLabel(p.category),
        title: p.title,
        imageUrl: p.coverImage || "",
        onRemove: () => handleTogglePostSlide(p),
      })),
    ...activities
      .filter((a) => a.isFeatured)
      .map((a) => ({
        key: `act-${a.id}`,
        category: "ACTIVITY",
        badge: "กิจกรรม รพ.",
        title: a.title,
        imageUrl: a.coverImage || a.images[0]?.imageUrl || "",
        onRemove: () => handleToggleActivitySlide(a),
      })),
  ].slice(0, MAX_HERO_SLIDES);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_SLIDE);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/slides/${editingId}`, form);
        toast.success("บันทึกการแก้ไขแบนเนอร์เรียบร้อยแล้ว");
      } else {
        const canAutoShow = activeSlots.length < MAX_HERO_SLIDES;
        await api.post("/slides", { ...form, isActive: canAutoShow });
        toast.success(
          canAutoShow
            ? "เพิ่มแบนเนอร์และแสดงบนสไลด์หน้าแรกแล้ว"
            : "บันทึกแบนเนอร์แล้ว (ซ่อนไว้เนื่องจากครบ 6 สไลด์)",
        );
        setCurrentPage(1);
      }
      resetForm();
      setRightView("BANNERS");
      onRefresh();
    } catch (err) {
      onError(err, "บันทึกแบนเนอร์ไม่สำเร็จ");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEditBanner = (s: SlideItem) => {
    setEditingId(s.id);
    setForm({
      title: s.title,
      subtitle: s.subtitle || "",
      imageUrl: s.imageUrl,
      linkUrl: s.linkUrl || "",
      sortOrder: s.sortOrder,
    });
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("ยืนยันการลบแบนเนอร์นี้? (ไฟล์รูปภาพจะถูกลบออกจากระบบด้วย)"))
      return;
    try {
      await api.delete(`/slides/${id}`);
      if (editingId === id) {
        resetForm();
      }
      toast.success("ลบแบนเนอร์เรียบร้อยแล้ว");
      onRefresh();
    } catch (err) {
      onError(err, "ลบแบนเนอร์ไม่สำเร็จ");
    }
  };

  // รายการรวมสำหรับแท็บเลือกข่าว/กิจกรรม
  const combinedCandidates = [
    ...eligiblePosts.map((p) => ({
      id: p.id,
      kind: "POST" as const,
      category: p.category,
      badge: getCategoryLabel(p.category),
      title: p.title,
      imageUrl: p.coverImage || "",
      selected: Boolean(p.isFeatured),
      rawPost: p,
      rawActivity: null,
    })),
    ...activities.map((a) => ({
      id: a.id,
      kind: "ACTIVITY" as const,
      category: "ACTIVITY",
      badge: "ภาพกิจกรรม รพ.",
      title: a.title,
      imageUrl: a.coverImage || a.images[0]?.imageUrl || "",
      selected: Boolean(a.isFeatured),
      rawPost: null,
      rawActivity: a,
    })),
  ].filter((item) => {
    const matchCat = sourceFilter === "ALL" || item.category === sourceFilter;
    const q = pickerSearch.trim().toLowerCase();
    const matchQ = !q || item.title.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  // คำนวณ Pagination ตามมุมมองที่เลือก
  const activeListCount =
    rightView === "PICKER" ? combinedCandidates.length : slides.length;
  const totalPages = Math.max(1, Math.ceil(activeListCount / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedCandidates = combinedCandidates.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
  const paginatedBanners = slides.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const quotaPercent = Math.round((activeSlots.length / MAX_HERO_SLIDES) * 100);

  return (
    <div className="space-y-6">
      {/* ==================== แถบพรีวิว 6 ช่องสไลด์หน้าแรก (Hero 6-Slot Monitor) ==================== */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#4CAF4F] to-teal-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-800">
                  สไลด์ที่กำลังแสดงบนหน้าแรก
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums border ${
                    activeSlots.length >= MAX_HERO_SLIDES
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "bg-emerald-50 text-[#4CAF4F] border-emerald-200"
                  }`}
                >
                  {activeSlots.length} / {MAX_HERO_SLIDES} ช่อง
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                จัดสลับได้ทั้งแบนเนอร์ ข่าวประชาสัมพันธ์ จัดซื้อจัดจ้าง
                รับสมัครงาน และภาพกิจกรรม (กด × เพื่อนำออก)
              </p>
            </div>
          </div>

          {/* แถบ Progress Bar โควต้า */}
          <div className="w-full sm:w-48 space-y-1">
            <div className="flex justify-between text-[11px] font-semibold text-slate-500 tabular-nums">
              <span>โควต้าพื้นที่สไลด์</span>
              <span className="text-[#4CAF4F]">{quotaPercent}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  activeSlots.length >= MAX_HERO_SLIDES
                    ? "bg-gradient-to-r from-amber-500 to-orange-500"
                    : "bg-gradient-to-r from-[#4CAF4F] to-teal-500"
                }`}
                style={{ width: `${quotaPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* การ์ดสล็อตทั้ง 6 ช่อง */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: MAX_HERO_SLIDES }).map((_, idx) => {
            const slot = activeSlots[idx];
            if (!slot) {
              return (
                <div
                  key={`empty-slot-${idx}`}
                  className="h-22 rounded-2xl border border-dashed border-slate-200 bg-[#F5F7FA]/80 flex flex-col items-center justify-center text-slate-400 gap-0.5"
                >
                  <span className="text-xs font-bold text-slate-400">
                    ช่องที่ #{idx + 1}
                  </span>
                  <span className="text-[10px]">ว่าง (เลือกเพิ่มได้)</span>
                </div>
              );
            }

            return (
              <div
                key={slot.key}
                className="group relative h-22 rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50/50 via-white to-teal-50/40 p-2.5 flex items-center gap-2.5 shadow-2xs hover:border-emerald-400 transition"
              >
                <div className="relative w-12 h-15 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/60 shrink-0">
                  {slot.imageUrl ? (
                    <Image
                      src={withBasePath(slot.imageUrl)}
                      alt={slot.title}
                      fill
                      unoptimized
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#4CAF4F] bg-emerald-50">
                      <Newspaper className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 pr-4">
                  <span className="block text-[10px] font-bold text-[#4CAF4F] truncate">
                    #{idx + 1} • {slot.badge}
                  </span>
                  <p className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug mt-0.5">
                    {slot.title}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={slot.onRemove}
                  title="นำออกจากสไลด์หน้าแรก"
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white hover:bg-rose-500 text-slate-400 hover:text-white border border-slate-200/80 hover:border-rose-500 flex items-center justify-center shadow-2xs transition cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ==================== พื้นที่ทำงานหลัก 2 คอลัมน์ (5 : 7) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* คอลัมน์ซ้าย: ฟอร์มสร้าง/แก้ไขแบนเนอร์ */}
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
                  {editingId ? "แก้ไขแบนเนอร์สไลด์" : "สร้างแบนเนอร์สไลด์ใหม่"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {editingId
                    ? "กำลังแก้ไขแบนเนอร์ที่เลือก กดบันทึกเพื่ออัปเดต"
                    : "ออกแบบแบนเนอร์ประชาสัมพันธ์พร้อมลิงก์ปลายทาง"}
                </p>
              </div>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                title="ยกเลิกการแก้ไข"
                className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-500 border border-slate-200 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-5">
            {/* กลุ่มที่ 1: ข้อความบนสไลด์ */}
            <div className="space-y-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <FileText className="w-3.5 h-3.5 text-[#4CAF4F]" />
                <span>ข้อความบนแบนเนอร์</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  หัวข้อบนสไลด์ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น บริการจองคิวตรวจออนไลน์ และพบแพทย์ทางไกล"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  คำบรรยายรอง
                </label>
                <textarea
                  rows={2}
                  placeholder="รายละเอียดสั้นๆ ใต้หัวข้อหลัก..."
                  value={form.subtitle}
                  onChange={(e) =>
                    setForm({ ...form, subtitle: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm leading-relaxed focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>
            </div>

            {/* กลุ่มที่ 2: รูปภาพและลิงก์ */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Link2 className="w-3.5 h-3.5 text-teal-500" />
                <span>รูปภาพและลิงก์ปลายทาง</span>
              </div>

              <MediaUploaderField
                label="รูปภาพแบนเนอร์"
                mode="IMAGE"
                required
                value={form.imageUrl}
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, imageUrl: url }))
                }
                onUnauthorized={onUnauthorized}
              />

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ลิงก์เมื่อคลิก
                  </label>
                  <input
                    type="text"
                    placeholder="#three-column-board"
                    value={form.linkUrl}
                    onChange={(e) =>
                      setForm({ ...form, linkUrl: e.target.value })
                    }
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
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm tabular-nums focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  />
                </div>
              </div>
            </div>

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
                      : "บันทึกแบนเนอร์"}
                </span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition cursor-pointer"
                >
                  ยกเลิก
                </button>
              )}
            </div>
          </form>
        </div>

        {/* คอลัมน์ขวา: สลับดูระหว่าง "เลือกข่าว/กิจกรรม" กับ "แบนเนอร์ที่สร้างเอง" */}
        <div ref={listTopRef} className="lg:col-span-7 space-y-4 scroll-mt-22">
          {/* แถบควบคุมมุมมอง + ค้นหา + ตัวกรอง */}
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* สวิตช์สลับมุมมอง */}
              <div className="inline-flex p-1 rounded-2xl bg-[#F5F7FA] border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => {
                    setRightView("PICKER");
                    setCurrentPage(1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    rightView === "PICKER"
                      ? "bg-white text-[#4CAF4F] shadow-2xs"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>เลือกข่าว & กิจกรรม ({combinedCandidates.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRightView("BANNERS");
                    setCurrentPage(1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    rightView === "BANNERS"
                      ? "bg-white text-[#4CAF4F] shadow-2xs"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>แบนเนอร์ที่สร้างเอง ({slides.length})</span>
                </button>
              </div>

              {rightView === "PICKER" && (
                <div className="relative w-full sm:w-60">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={pickerSearch}
                    onChange={(e) => {
                      setPickerSearch(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="ค้นหาข่าวหรือกิจกรรม..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
                  />
                  {pickerSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setPickerSearch("");
                        setCurrentPage(1);
                      }}
                      aria-label="ล้างคำค้นหา"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {rightView === "PICKER" && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {[
                  { id: "ALL", label: "ทั้งหมด" },
                  { id: "PR_NEWS", label: "ข่าวประชาสัมพันธ์" },
                  { id: "PROCUREMENT", label: "จัดซื้อจัดจ้าง" },
                  { id: "RECRUITMENT", label: "รับสมัครงาน" },
                  { id: "ACTIVITY", label: "ภาพกิจกรรม รพ." },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSourceFilter(cat.id as typeof sourceFilter);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                      sourceFilter === cat.id
                        ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-2xs"
                        : "bg-[#F5F7FA] text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F]"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* มุมมอง A: เลือกข่าวประชาสัมพันธ์ / จัดซื้อจัดจ้าง / รับสมัครงาน / กิจกรรม */}
          {rightView === "PICKER" ? (
            paginatedCandidates.length === 0 ? (
              <div className="bg-white p-14 rounded-3xl border border-slate-200/80 text-center space-y-2">
                <Layers className="w-9 h-9 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-600">
                  ไม่พบรายการข่าวหรือกิจกรรมที่ค้นหา
                </p>
                <p className="text-xs text-slate-400">
                  ลองเปลี่ยนคำค้นหาหรือเลือกดูหมวดหมู่ทั้งหมด
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {paginatedCandidates.map((item) => (
                  <button
                    key={`${item.kind}-${item.id}`}
                    type="button"
                    onClick={() => {
                      if (item.kind === "POST" && item.rawPost) {
                        handleTogglePostSlide(item.rawPost);
                      } else if (item.kind === "ACTIVITY" && item.rawActivity) {
                        handleToggleActivitySlide(item.rawActivity);
                      }
                    }}
                    className={`group w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-4 transition-all cursor-pointer ${
                      item.selected
                        ? "bg-emerald-50/60 border-emerald-400 shadow-2xs"
                        : "bg-white hover:border-emerald-300 border-slate-200/80 shadow-2xs hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative w-16 h-13 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0 flex items-center justify-center">
                        {item.imageUrl ? (
                          <Image
                            src={withBasePath(item.imageUrl)}
                            alt={item.title}
                            fill
                            unoptimized
                            sizes="64px"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : item.kind === "ACTIVITY" ? (
                          <Camera className="w-5 h-5 text-teal-600" />
                        ) : (
                          <Newspaper className="w-5 h-5 text-[#4CAF4F]" />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <span
                          className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getSourceBadgeStyle(
                            item.category,
                          )}`}
                        >
                          {item.badge}
                        </span>
                        <p className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-[#4CAF4F] transition-colors">
                          {item.title}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {item.selected ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white text-[11px] font-bold shadow-2xs">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>แสดงอยู่</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F7FA] group-hover:bg-emerald-50 text-slate-500 group-hover:text-[#4CAF4F] border border-slate-200/70 text-[11px] font-semibold transition">
                          <Circle className="w-3.5 h-3.5" />
                          <span>เลือกแสดง</span>
                        </span>
                      )}
                    </div>
                  </button>
                ))}

                <AdminPagination
                  currentPage={safePage}
                  totalItems={combinedCandidates.length}
                  pageSize={pageSize}
                  onPageChange={handlePageChange}
                  onPageSizeChange={(newSize) => {
                    setPageSize(newSize);
                    setCurrentPage(1);
                  }}
                />
              </div>
            )
          ) : /* มุมมอง B: รายการแบนเนอร์ที่สร้างเอง */
          paginatedBanners.length === 0 ? (
            <div className="bg-white p-14 rounded-3xl border border-slate-200/80 text-center space-y-2">
              <ImageIcon className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                ยังไม่มีแบนเนอร์ที่สร้างเอง
              </p>
              <p className="text-xs text-slate-400">
                สามารถสร้างแบนเนอร์ใหม่ได้จากแบบฟอร์มด้านซ้าย
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedBanners.map((s) => {
                const isShown = s.isActive ?? true;
                const isBeingEdited = editingId === s.id;
                return (
                  <div
                    key={s.id}
                    className={`group p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                      isBeingEdited
                        ? "bg-white border-amber-400 ring-2 ring-amber-400/25 shadow-md"
                        : isShown
                          ? "bg-white border-slate-200/80 hover:border-emerald-300 shadow-2xs hover:shadow-md"
                          : "bg-slate-50/80 border-slate-200/50 opacity-65"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative w-24 h-15 rounded-xl overflow-hidden shrink-0 bg-slate-100 border border-slate-200/70">
                        <Image
                          src={withBasePath(s.imageUrl)}
                          alt={s.title}
                          fill
                          unoptimized
                          sizes="96px"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-[#4CAF4F] border border-emerald-200/70 tabular-nums">
                            ลำดับ #{s.sortOrder}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isShown
                                ? "bg-emerald-100/80 text-[#4CAF4F]"
                                : "bg-slate-200 text-slate-500"
                            }`}
                          >
                            {isShown ? "กำลังแสดง" : "ซ่อนอยู่"}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-800 text-sm truncate group-hover:text-[#4CAF4F] transition-colors">
                          {s.title}
                        </h3>
                        {s.subtitle && (
                          <p className="text-xs text-slate-500 truncate">
                            {s.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleBannerActive(s)}
                        title={
                          isShown ? "ซ่อนจากสไลด์" : "เปิดแสดงบนสไลด์หน้าแรก"
                        }
                        className={`p-2 rounded-xl transition cursor-pointer ${
                          isShown
                            ? "bg-emerald-50 text-[#4CAF4F] hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        {isShown ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartEditBanner(s)}
                        title="แก้ไขแบนเนอร์"
                        className="p-2 rounded-xl text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(s.id)}
                        title="ลบแบนเนอร์"
                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <AdminPagination
                currentPage={safePage}
                totalItems={slides.length}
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
