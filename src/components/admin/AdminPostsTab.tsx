"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import {
  Plus,
  Pencil,
  Trash2,
  Paperclip,
  Video,
  Newspaper,
  Star,
  Search,
  Sparkles,
  FileText,
  X,
  CheckCircle2,
  Layers,
  ExternalLink,
} from "lucide-react";
import { api, withBasePath } from "@/lib/axios";
import { CATEGORIES, getCategoryLabel } from "@/lib/constants";
import MediaUploaderField from "./MediaUploaderField";
import AdminPagination from "./AdminPagination";
import type { PostItem } from "./types";

interface AdminPostsTabProps {
  posts: PostItem[];
  onRefresh: () => void;
  onError: (err: unknown, fallback: string) => void;
  onUnauthorized: () => void;
}

const EMPTY_POST = {
  title: "",
  category: "PR_NEWS",
  summary: "",
  content: "",
  coverImage: "",
  attachmentUrl: "",
  videoUrl: "",
  isFeatured: false,
};

function getCategoryBadgeClass(category: string): string {
  switch (category) {
    case "PROCUREMENT":
      return "bg-amber-50 text-amber-700 border-amber-200/80";
    case "RECRUITMENT":
      return "bg-sky-50 text-sky-700 border-sky-200/80";
    case "PHARMACY":
      return "bg-teal-50 text-teal-700 border-teal-200/80";
    case "VIDEO":
      return "bg-rose-50 text-rose-600 border-rose-200/80";
    default:
      return "bg-emerald-50 text-[#4CAF4F] border-emerald-200/80";
  }
}

export default function AdminPostsTab({
  posts,
  onRefresh,
  onError,
  onUnauthorized,
}: AdminPostsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_POST);
  const [submitting, setSubmitting] = useState(false);

  // ตัวกรอง ค้นหา จำนวนต่อหน้า และหน้าปัจจุบัน
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const listTopRef = useRef<HTMLDivElement | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/posts/${editingId}`, form);
        toast.success("บันทึกการแก้ไขข้อมูลเรียบร้อยแล้ว");
      } else {
        await api.post("/posts", form);
        toast.success("เผยแพร่ข่าวใหม่เรียบร้อยแล้ว");
        setCurrentPage(1);
      }
      setEditingId(null);
      setForm(EMPTY_POST);
      onRefresh();
    } catch (err) {
      onError(err, "ไม่สามารถบันทึกข่าวได้");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleFeatured = async (post: PostItem) => {
    try {
      const nextState = !post.isFeatured;
      await api.patch(`/posts/${post.id}`, { isFeatured: nextState });
      toast.success(
        nextState
          ? "ปักหมุดขึ้นสไลด์โชว์หน้าแรกแล้ว"
          : "นำออกจากรายการปักหมุดสไลด์แล้ว",
      );
      onRefresh();
    } catch (err) {
      onError(err, "อัปเดตสถานะปักหมุดไม่สำเร็จ");
    }
  };

  const handleStartEdit = (post: PostItem) => {
    setEditingId(post.id);
    setForm({
      title: post.title,
      category: post.category,
      summary: post.summary || "",
      content: post.content,
      coverImage: post.coverImage || "",
      attachmentUrl: post.attachmentUrl || "",
      videoUrl: post.videoUrl || "",
      isFeatured: Boolean(post.isFeatured),
    });
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_POST);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("ยืนยันการลบข่าวนี้? (รูปภาพและไฟล์แนบจะถูกลบออกจากระบบด้วย)"))
      return;
    try {
      await api.delete(`/posts/${id}`);
      if (editingId === id) {
        handleCancelEdit();
      }
      toast.success("ลบข่าวและไฟล์แนบเรียบร้อยแล้ว");
      onRefresh();
    } catch (err) {
      onError(err, "ลบข้อมูลไม่สำเร็จ");
    }
  };

  // คำนวณสถิติภาพรวม
  const featuredCount = posts.filter((p) => p.isFeatured).length;
  const prCount = posts.filter((p) => p.category === "PR_NEWS").length;
  const procCount = posts.filter((p) => p.category === "PROCUREMENT").length;
  const recCount = posts.filter((p) => p.category === "RECRUITMENT").length;

  // กรองรายการข่าว + คำนวณ Pagination
  const filteredPosts = posts.filter((post) => {
    const matchCat =
      filterCategory === "ALL" || post.category === filterCategory;
    const matchFeat = !onlyFeatured || Boolean(post.isFeatured);
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      post.title.toLowerCase().includes(q) ||
      (post.summary && post.summary.toLowerCase().includes(q)) ||
      post.content.toLowerCase().includes(q);
    return matchCat && matchFeat && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPosts = filteredPosts.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      {/* ==================== แถบสถิติภาพรวมหมวดหมู่ข่าว (Quick Filter Cards) ==================== */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          {
            id: "ALL",
            label: "ข่าวทั้งหมด",
            count: posts.length,
            accent: "from-[#4CAF4F] to-teal-500",
          },
          {
            id: "PR_NEWS",
            label: "ประชาสัมพันธ์",
            count: prCount,
            accent: "from-emerald-500 to-green-500",
          },
          {
            id: "PROCUREMENT",
            label: "จัดซื้อจัดจ้าง",
            count: procCount,
            accent: "from-amber-500 to-orange-500",
          },
          {
            id: "RECRUITMENT",
            label: "รับสมัครงาน",
            count: recCount,
            accent: "from-sky-500 to-blue-600",
          },
          {
            id: "FEATURED_ONLY",
            label: "ปักหมุดสไลด์",
            count: featuredCount,
            accent: "from-teal-500 to-cyan-500",
          },
        ].map((stat) => {
          const isSelected =
            stat.id === "FEATURED_ONLY"
              ? onlyFeatured
              : !onlyFeatured && filterCategory === stat.id;

          return (
            <button
              key={stat.id}
              type="button"
              onClick={() => {
                if (stat.id === "FEATURED_ONLY") {
                  setOnlyFeatured((prev) => !prev);
                  setFilterCategory("ALL");
                } else {
                  setOnlyFeatured(false);
                  setFilterCategory(stat.id);
                }
                setCurrentPage(1);
              }}
              className={`group rounded-2xl p-3.5 text-left border transition-all cursor-pointer ${
                isSelected
                  ? "bg-white border-emerald-400 shadow-md shadow-emerald-500/10 ring-1 ring-emerald-400/40"
                  : "bg-white/85 hover:bg-white border-slate-200/80 shadow-2xs"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500 group-hover:text-slate-700">
                  {stat.label}
                </span>
                <span
                  className={`w-2 h-2 rounded-full bg-gradient-to-r ${stat.accent}`}
                />
              </div>
              <p className="mt-1.5 text-xl font-bold text-slate-800 tabular-nums">
                {stat.count.toLocaleString("th-TH")}{" "}
                <span className="text-[11px] font-normal text-slate-400">
                  รายการ
                </span>
              </p>
            </button>
          );
        })}
      </div>

      {/* ==================== พื้นที่ทำงานหลัก 2 คอลัมน์ (5 : 7) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* คอลัมน์ซ้าย: ฟอร์มสร้าง / แก้ไขข่าว */}
        <div
          ref={formCardRef}
          className="lg:col-span-5 lg:sticky lg:top-22 rounded-3xl bg-white border border-slate-200/80 shadow-sm overflow-hidden"
        >
          {/* แถบหัวฟอร์มไล่เฉดสี */}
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
                  {editingId ? "แก้ไขข่าว / ประกาศ" : "เพิ่มข่าว / ประกาศใหม่"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {editingId
                    ? "กำลังแก้ไขรายการที่เลือก กดบันทึกเพื่ออัปเดต"
                    : "กรอกข้อมูลและแนบไฟล์เพื่อเผยแพร่บนหน้าเว็บไซต์"}
                </p>
              </div>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                title="ยกเลิกการแก้ไข"
                className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-500 border border-slate-200 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-5">
            {/* กลุ่มที่ 1: ข้อมูลเนื้อหาหลัก */}
            <div className="space-y-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <FileText className="w-3.5 h-3.5 text-[#4CAF4F]" />
                <span>ข้อมูลเนื้อหาข่าว</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  หมวดหมู่ <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-400 outline-none transition"
                >
                  {CATEGORIES.filter((c) => c.id !== "ALL").map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  หัวข้อเรื่อง <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="ระบุหัวข้อข่าวหรือชื่อประกาศ..."
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  คำโปรยสั้นๆ (Summary)
                </label>
                <input
                  type="text"
                  placeholder="สรุปใจความสำคัญสั้นๆ สำหรับแสดงบนการ์ด..."
                  value={form.summary}
                  onChange={(e) =>
                    setForm({ ...form, summary: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  รายละเอียดเนื้อหา <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="พิมพ์รายละเอียดเนื้อหาข่าวหรือรายละเอียดประกาศ..."
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm leading-relaxed focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>
            </div>

            {/* กลุ่มที่ 2: สื่อประกอบและเอกสารแนบ */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Layers className="w-3.5 h-3.5 text-teal-500" />
                <span>รูปภาพและเอกสารแนบ</span>
              </div>

              <MediaUploaderField
                label="รูปภาพหน้าปก"
                mode="IMAGE"
                value={form.coverImage}
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, coverImage: url }))
                }
                onUnauthorized={onUnauthorized}
              />

              <MediaUploaderField
                label="เอกสารแนบ PDF / ประกาศ"
                mode="DOCUMENT"
                value={form.attachmentUrl}
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, attachmentUrl: url }))
                }
                onUnauthorized={onUnauthorized}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  ลิงก์วิดีโอ YouTube (สำหรับหมวดวิดีทัศน์ที่น่าสนใจ)
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={form.videoUrl}
                  onChange={(e) =>
                    setForm({ ...form, videoUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>
            </div>

            {/* ตัวเลือกปักหมุดขึ้นสไลด์โชว์หน้าแรก */}
            <label
              className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition cursor-pointer ${
                form.isFeatured
                  ? "bg-emerald-50/80 border-emerald-300"
                  : "bg-[#F5F7FA] border-slate-200/80 hover:border-emerald-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sparkles
                  className={`w-4 h-4 shrink-0 ${
                    form.isFeatured ? "text-[#4CAF4F]" : "text-slate-400"
                  }`}
                />
                <div>
                  <span className="block text-xs font-bold text-slate-700">
                    ปักหมุดแสดงบนสไลด์หน้าแรก
                  </span>
                  <span className="block text-[11px] text-slate-500">
                    นำรายการนี้ไปหมุนวนบน Hero Slideshow
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  setForm({ ...form, isFeatured: e.target.checked })
                }
                className="w-4 h-4 accent-[#4CAF4F] rounded cursor-pointer"
              />
            </label>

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
                      : "เผยแพร่ข้อมูล"}
                </span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition cursor-pointer"
                >
                  ยกเลิก
                </button>
              )}
            </div>
          </form>
        </div>

        {/* คอลัมน์ขวา: รายการข่าวและประกาศทั้งหมดพร้อมตัวกรองและ Pagination */}
        <div ref={listTopRef} className="lg:col-span-7 space-y-4 scroll-mt-22">
          {/* แถบค้นหาและกรองหมวดหมู่ */}
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-800 text-base">
                  รายการข่าวและประกาศ (
                  {filteredPosts.length.toLocaleString("th-TH")})
                </h2>
                <p className="text-xs text-slate-400">
                  กดไอคอนดาวเพื่อปักหมุดขึ้นสไลด์ หรือกดดินสอเพื่อแก้ไขเนื้อหา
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
                  placeholder="ค้นหาหัวข้อหรือเนื้อหา..."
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

            {/* ปุ่มกรองหมวดหมู่ */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {CATEGORIES.map((cat) => {
                const active = !onlyFeatured && filterCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setOnlyFeatured(false);
                      setFilterCategory(cat.id);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                      active
                        ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-2xs"
                        : "bg-[#F5F7FA] text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* รายการการ์ดข่าว */}
          {paginatedPosts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-14 text-center space-y-2">
              <Newspaper className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                ไม่พบรายการข่าวในหมวดหมู่ที่เลือก
              </p>
              <p className="text-xs text-slate-400">
                ลองเปลี่ยนคำค้นหาหรือเลือกดูหมวดหมู่ทั้งหมด
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedPosts.map((post) => {
                const isBeingEdited = editingId === post.id;
                return (
                  <div
                    key={post.id}
                    className={`group bg-white p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                      isBeingEdited
                        ? "border-amber-400 ring-2 ring-amber-400/25 shadow-md"
                        : "border-slate-200/80 hover:border-emerald-300 shadow-2xs hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* รูปหน้าปก */}
                      {post.coverImage ? (
                        <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200/70">
                          <Image
                            src={withBasePath(post.coverImage)}
                            alt={post.title}
                            fill
                            unoptimized
                            sizes="80px"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      ) : (
                        <div className="w-20 h-16 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 text-[#4CAF4F] flex items-center justify-center shrink-0">
                          <Newspaper className="w-6 h-6" />
                        </div>
                      )}

                      {/* รายละเอียดข่าว */}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${getCategoryBadgeClass(
                              post.category,
                            )}`}
                          >
                            {getCategoryLabel(post.category)}
                          </span>

                          {post.isFeatured && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-700">
                              <Star className="w-2.5 h-2.5 fill-current" />
                              สไลด์หน้าแรก
                            </span>
                          )}

                          {post.attachmentUrl && (
                            <a
                              href={withBasePath(post.attachmentUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              title="เปิดดูเอกสารแนบ"
                              className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-[#4CAF4F] transition"
                            >
                              <Paperclip className="w-3 h-3" /> เอกสารแนบ
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}

                          {post.videoUrl && (
                            <a
                              href={post.videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              title="เปิดดูวิดีโอ YouTube"
                              className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                            >
                              <Video className="w-3 h-3" /> วิดีโอ
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>

                        <h3 className="font-bold text-slate-800 text-sm line-clamp-1 group-hover:text-[#4CAF4F] transition-colors">
                          {post.title}
                        </h3>

                        <p className="text-xs text-slate-500 line-clamp-1">
                          {post.summary || post.content}
                        </p>
                      </div>
                    </div>

                    {/* ปุ่มจัดการ */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(post)}
                        title={
                          post.isFeatured
                            ? "กำลังแสดงบนสไลด์หน้าแรก (คลิกเพื่อยกเลิก)"
                            : "ปักหมุดขึ้นสไลด์หน้าแรก"
                        }
                        className={`p-2 rounded-xl transition cursor-pointer ${
                          post.isFeatured
                            ? "bg-amber-100 text-amber-600 hover:bg-amber-200/70"
                            : "text-slate-400 hover:bg-slate-100 hover:text-amber-500"
                        }`}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            post.isFeatured ? "fill-current" : ""
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(post)}
                        className="p-2 rounded-xl text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                        title="แก้ไขรายการ"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(post.id)}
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
                totalItems={filteredPosts.length}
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
