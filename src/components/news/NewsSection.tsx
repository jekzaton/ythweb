"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import {
  Search,
  FileText,
  Briefcase,
  Video,
  Megaphone,
  Eye,
  Calendar,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  LayoutGrid,
  List,
  Paperclip,
  X,
} from "lucide-react";
import {
  CATEGORIES,
  getCategoryLabel,
  getYoutubeEmbedUrl,
} from "@/lib/constants";
import type { Post } from "@/types/hospital";

interface NewsSectionProps {
  posts: Post[];
  loading: boolean;
  activeCategory: string;
  search: string;
  onCategoryChange: (category: string) => void;
  onSearchChange: (value: string) => void;
  onSelectPost: (post: Post) => void;
}

const ITEMS_PER_PAGE = 9; // แสดงหน้าละ 9 รายการ (3 คอลัมน์ x 3 แถว)

export function getCategoryBadgeStyle(cat: string) {
  switch (cat) {
    case "PROCUREMENT":
      return "bg-amber-50 text-amber-700 border-amber-200/70";
    case "RECRUITMENT":
      return "bg-sky-50 text-sky-700 border-sky-200/70";
    case "PHARMACY":
      return "bg-emerald-50 text-emerald-700 border-emerald-200/70";
    case "VIDEO":
      return "bg-rose-50 text-rose-700 border-rose-200/70";
    default:
      return "bg-teal-50 text-teal-700 border-teal-200/70";
  }
}

/**
 * สร้างเลขหน้าสำหรับ Pagination แบบย่อ (เช่น [1, '...', 4, 5, 6, '...', 20])
 * รองรับจำนวนหน้าหลักร้อยโดยไม่ทำให้ปุ่มล้นหน้าจอ
 */
function buildPageNumbers(
  currentPage: number,
  totalPages: number,
): (number | "...")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | "...")[] = [1];

  if (currentPage > 3) {
    pages.push("...");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push("...");
  }

  pages.push(totalPages);
  return pages;
}

export default function NewsSection({
  posts,
  loading,
  activeCategory,
  search,
  onCategoryChange,
  onSearchChange,
  onSelectPost,
}: NewsSectionProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<"GRID" | "LIST">("GRID");
  const [sortBy, setSortBy] = useState<"LATEST" | "POPULAR">("LATEST");

  // เรียงลำดับข่าวตามตัวเลือก
  const sortedPosts = useMemo(() => {
    const copy = [...posts];
    if (sortBy === "POPULAR") {
      return copy.sort((a, b) => b.viewCount - a.viewCount);
    }
    return copy.sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  }, [posts, sortBy]);

  // คำนวณหน้าทั้งหมดและตัดรายการเฉพาะหน้าปัจจุบัน (9 รายการ)
  const totalItems = sortedPosts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, totalItems);
  const paginatedPosts = sortedPosts.slice(startIndex, endIndex);
  const pageNumbers = buildPageNumbers(safePage, totalPages);

  // เปลี่ยนหน้าพร้อมเลื่อนขึ้นไปที่หัวข้อข่าวอย่างนุ่มนวล
  const handlePageChange = (page: number) => {
    const target = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(target);
    document
      .getElementById("news-section")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCategoryClick = (categoryId: string) => {
    setCurrentPage(1);
    onCategoryChange(categoryId);
  };

  const handleSearchInput = (value: string) => {
    setCurrentPage(1);
    onSearchChange(value);
  };

  return (
    <main
      id="news-section"
      className="flex-1 py-16 lg:py-20 bg-white scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ส่วนหัวข้อ */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">
            ข่าวประชาสัมพันธ์และสาระน่ารู้ล่าสุด
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            เลือกดูข้อมูลตามหมวดหมู่ ข่าวประชาสัมพันธ์ จัดซื้อจัดจ้าง
            รับสมัครงาน เภสัชสารสนเทศ และวิดีทัศน์
          </p>
        </div>

        {/* แถบตัวกรองหมวดหมู่ + ช่องค้นหา */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap justify-center lg:justify-start gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-sm shadow-emerald-500/20"
                    : "bg-[#F5F7FA] text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-76 mx-auto lg:mx-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="ค้นหาหัวข้อข่าว ประกาศ..."
              className="w-full pl-10 pr-9 py-2 rounded-full bg-[#F5F7FA] border border-slate-200/80 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => handleSearchInput("")}
                aria-label="ล้างคำค้นหา"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* แถบควบคุมเสริม: สรุปจำนวนรายการ + เรียงลำดับ + สลับมุมมอง Grid/List */}
        {!loading && totalItems > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8 px-4 py-2.5 rounded-2xl bg-[#F5F7FA]/80 border border-slate-100 text-xs text-slate-500">
            <div>
              แสดงรายการที่{" "}
              <span className="font-semibold text-slate-700">
                {startIndex + 1}–{endIndex}
              </span>{" "}
              จากทั้งหมด{" "}
              <span className="font-semibold text-[#4CAF4F]">
                {totalItems.toLocaleString("th-TH")}
              </span>{" "}
              รายการ
            </div>

            <div className="flex items-center gap-2.5">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as "LATEST" | "POPULAR");
                  setCurrentPage(1);
                }}
                aria-label="เรียงลำดับข่าว"
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200/80 text-xs font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                <option value="LATEST">เรียงตาม: ล่าสุด</option>
                <option value="POPULAR">เรียงตาม: ยอดเข้าชมสูงสุด</option>
              </select>

              <div className="inline-flex rounded-xl bg-white p-0.5 border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setViewMode("GRID")}
                  title="มุมมองการ์ด (3x3)"
                  aria-label="มุมมองการ์ด"
                  className={`p-1.5 rounded-lg transition ${
                    viewMode === "GRID"
                      ? "bg-emerald-50 text-[#4CAF4F]"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("LIST")}
                  title="มุมมองรายการแบบย่อ (เหมาะสำหรับดูประกาศจำนวนมาก)"
                  aria-label="มุมมองรายการ"
                  className={`p-1.5 rounded-lg transition ${
                    viewMode === "LIST"
                      ? "bg-emerald-50 text-[#4CAF4F]"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ส่วนแสดงรายการข่าว */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, n) => (
              <div
                key={n}
                className="h-80 rounded-2xl bg-slate-100 animate-pulse"
              />
            ))}
          </div>
        ) : totalItems === 0 ? (
          <div className="text-center py-16 bg-[#F5F7FA] rounded-2xl border border-slate-100">
            <p className="text-slate-500 text-sm">
              ไม่พบข้อมูลข่าวสารในหมวดหมู่หรือคำค้นหาที่เลือก
            </p>
            {(activeCategory !== "ALL" || search) && (
              <button
                type="button"
                onClick={() => {
                  handleCategoryClick("ALL");
                  handleSearchInput("");
                }}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#4CAF4F] hover:bg-emerald-50 transition"
              >
                แสดงข่าวทั้งหมด
              </button>
            )}
          </div>
        ) : viewMode === "GRID" ? (
          /* ================= มุมมองการ์ด 3x3 (9 รายการ/หน้า) ================= */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {paginatedPosts.map((post) => {
              const embedUrl = getYoutubeEmbedUrl(post.videoUrl);
              return (
                <article
                  key={post.id}
                  onClick={() => onSelectPost(post)}
                  className="group cursor-pointer flex flex-col"
                >
                  {/* ส่วนภาพหรือวิดีโอด้านบน */}
                  <div className="relative h-56 w-full rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 border border-slate-100">
                    {embedUrl ? (
                      <iframe
                        src={embedUrl}
                        title={post.title}
                        className="w-full h-full pointer-events-none"
                      />
                    ) : post.coverImage ? (
                      <Image
                        src={post.coverImage}
                        alt={post.title}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                        <div className="p-4 rounded-2xl bg-white/95 text-[#4CAF4F] shadow-sm mb-2">
                          {post.category === "PROCUREMENT" ? (
                            <FileText className="w-8 h-8" />
                          ) : post.category === "RECRUITMENT" ? (
                            <Briefcase className="w-8 h-8" />
                          ) : post.category === "VIDEO" ? (
                            <Video className="w-8 h-8" />
                          ) : (
                            <Megaphone className="w-8 h-8" />
                          )}
                        </div>
                        <span className="text-xs font-medium text-teal-700/80">
                          {getCategoryLabel(post.category)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* กล่องเนื้อหาสีขาวซ้อนทับขอบล่าง */}
                  <div className="relative z-10 -mt-14 mx-4 flex-1 flex flex-col justify-between bg-[#F5F7FA] group-hover:bg-white rounded-xl p-5 shadow-md shadow-slate-200/70 border border-white group-hover:border-emerald-200/80 transition-all duration-300">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span
                          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${getCategoryBadgeStyle(
                            post.category,
                          )}`}
                        >
                          {getCategoryLabel(post.category)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <Eye className="w-3.5 h-3.5" />
                          {post.viewCount.toLocaleString("th-TH")}
                        </span>
                      </div>

                      <h3 className="font-semibold text-slate-800 text-sm sm:text-base text-center line-clamp-2 leading-snug group-hover:text-[#4CAF4F] transition-colors">
                        {post.title}
                      </h3>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                      <span className="text-slate-400 inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(post.publishedAt).toLocaleDateString(
                          "th-TH",
                          {
                            day: "numeric",
                            month: "short",
                            year: "2-digit",
                          },
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#4CAF4F] group-hover:translate-x-0.5 transition-transform">
                        อ่านเพิ่มเติม <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* ================= มุมมองรายการแบบย่อ (Compact List View) ================= */
          <div className="rounded-2xl border border-slate-200/80 bg-white divide-y divide-slate-100 shadow-sm overflow-hidden">
            {paginatedPosts.map((post, idx) => (
              <button
                key={post.id}
                type="button"
                onClick={() => onSelectPost(post)}
                className="group w-full text-left p-4 sm:px-6 hover:bg-emerald-50/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="mt-0.5 w-7 h-7 rounded-lg bg-[#F5F7FA] group-hover:bg-white text-slate-500 group-hover:text-[#4CAF4F] text-xs font-bold flex items-center justify-center shrink-0 border border-slate-200/60">
                    {startIndex + idx + 1}
                  </span>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${getCategoryBadgeStyle(
                          post.category,
                        )}`}
                      >
                        {getCategoryLabel(post.category)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(post.publishedAt).toLocaleDateString(
                          "th-TH",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </span>
                      {post.attachmentUrl && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                          <Paperclip className="w-3 h-3" />
                          มีเอกสารแนบ
                        </span>
                      )}
                    </div>

                    <h3 className="font-semibold text-slate-800 text-sm sm:text-base line-clamp-1 group-hover:text-[#4CAF4F] transition-colors">
                      {post.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-10 sm:pl-0">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Eye className="w-3.5 h-3.5" />
                    {post.viewCount.toLocaleString("th-TH")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4CAF4F]">
                    เปิดอ่าน <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ================= แถบเปลี่ยนหน้า (Smart Pagination) ================= */}
        {!loading && totalPages > 1 && (
          <nav
            aria-label="การแบ่งหน้าข่าวสาร"
            className="mt-12 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <p className="text-xs text-slate-500">
              หน้า <span className="font-bold text-slate-800">{safePage}</span>{" "}
              จาก <span className="font-bold text-slate-800">{totalPages}</span>
            </p>

            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              {/* ไปหน้าแรกสุด */}
              <button
                type="button"
                onClick={() => handlePageChange(1)}
                disabled={safePage === 1}
                aria-label="หน้าแรก"
                className="p-2 rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>

              {/* หน้าก่อนหน้า */}
              <button
                type="button"
                onClick={() => handlePageChange(safePage - 1)}
                disabled={safePage === 1}
                aria-label="หน้าก่อนหน้า"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200/80 bg-white text-xs font-medium text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">ก่อนหน้า</span>
              </button>

              {/* ตัวเลขหน้า */}
              {pageNumbers.map((page, index) =>
                page === "..." ? (
                  <span
                    key={`ellipsis-${index}`}
                    className="px-2.5 py-1.5 text-xs text-slate-400 select-none"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handlePageChange(page)}
                    aria-current={safePage === page ? "page" : undefined}
                    className={`min-w-9 h-9 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      safePage === page
                        ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-md shadow-emerald-500/20"
                        : "bg-white border border-slate-200/80 text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F]"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}

              {/* หน้าถัดไป */}
              <button
                type="button"
                onClick={() => handlePageChange(safePage + 1)}
                disabled={safePage === totalPages}
                aria-label="หน้าถัดไป"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200/80 bg-white text-xs font-medium text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition"
              >
                <span className="hidden sm:inline">ถัดไป</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* ไปหน้าสุดท้าย */}
              <button
                type="button"
                onClick={() => handlePageChange(totalPages)}
                disabled={safePage === totalPages}
                aria-label="หน้าสุดท้าย"
                className="p-2 rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
            </div>
          </nav>
        )}
      </div>
    </main>
  );
}
