"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Megaphone,
  FileText,
  Briefcase,
  Calendar,
  Eye,
  Paperclip,
  ArrowRight,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { withBasePath } from "@/lib/axios";
import type { Post } from "@/types/hospital";

interface ThreeColumnBoardProps {
  posts: Post[];
  onSelectPost: (post: Post) => void;
  onViewAllCategory: (category: string) => void;
}

const COLUMN_CONFIG = [
  {
    category: "PR_NEWS",
    title: "ข่าวประชาสัมพันธ์",
    subtitle: "ข่าวสาร กิจกรรม และบริการสุขภาพ",
    icon: Megaphone,
    headerGradient: "from-[#4CAF4F] to-emerald-500",
    rankBg: "bg-[#4CAF4F] text-white",
    borderHover: "hover:border-emerald-300",
    footerBtn:
      "bg-emerald-50/70 hover:bg-emerald-100/80 text-[#4CAF4F] border-emerald-100",
    fallbackImage:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=400&q=80",
  },
  {
    category: "PROCUREMENT",
    title: "จัดซื้อจัดจ้าง",
    subtitle: "ประกาศประกวดราคาและราคากลาง",
    icon: FileText,
    headerGradient: "from-teal-500 to-cyan-500",
    rankBg: "bg-teal-600 text-white",
    borderHover: "hover:border-teal-300",
    footerBtn:
      "bg-teal-50/70 hover:bg-teal-100/80 text-teal-700 border-teal-100",
    fallbackImage:
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=400&q=80",
  },
  {
    category: "RECRUITMENT",
    title: "รับสมัครงาน",
    subtitle: "ประกาศรับสมัครบุคลากรโรงพยาบาล",
    icon: Briefcase,
    headerGradient: "from-emerald-600 to-teal-500",
    rankBg: "bg-emerald-600 text-white",
    borderHover: "hover:border-emerald-300",
    footerBtn:
      "bg-emerald-50/70 hover:bg-emerald-100/80 text-emerald-700 border-emerald-100",
    fallbackImage:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=400&q=80",
  },
] as const;

function formatSafeThaiDate(post: Post): string {
  const record = post as unknown as Record<string, unknown>;
  const rawDate = record.createdAt ?? record.publishedAt ?? record.updatedAt;

  if (typeof rawDate !== "string" && !(rawDate instanceof Date)) {
    return "ล่าสุด";
  }

  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return "ล่าสุด";
  }

  return parsed.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
}

export default function ThreeColumnBoard({
  posts = [],
  onSelectPost,
  onViewAllCategory,
}: ThreeColumnBoardProps) {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const safePosts = Array.isArray(posts) ? posts : [];

  return (
    <section
      id="three-column-board"
      className="relative py-16 lg:py-24 bg-gradient-to-b from-white via-[#F5F7FA]/65 to-white scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* หัวข้อหลักของส่วนข่าว 3 คอลัมน์ */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-xs font-medium text-[#4CAF4F] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hospital Information Board</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">
            ข่าวสารและประกาศสำคัญ{" "}
            <span className="bg-gradient-to-r from-[#4CAF4F] to-teal-500 bg-clip-text text-transparent">
              โรงพยาบาลยางตลาด
            </span>
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            อัปเดตข่าวประชาสัมพันธ์ ประกาศจัดซื้อจัดจ้าง และตำแหน่งงานว่างล่าสุด
            (แสดงหมวดละ 3 รายการล่าสุด)
          </p>
        </div>

        {/* ตาราง 3 คอลัมน์ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
          {COLUMN_CONFIG.map((col) => {
            const Icon = col.icon;
            const categoryPosts = safePosts.filter(
              (p) => p.category === col.category,
            );
            const topThree = categoryPosts.slice(0, 3);

            return (
              <div
                key={col.category}
                className={`rounded-3xl bg-white border border-slate-200/80 ${col.borderHover} shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden`}
              >
                <div>
                  {/* แถบหัวคอลัมน์ไล่เฉดสี */}
                  <div
                    className={`bg-gradient-to-r ${col.headerGradient} px-6 py-5 text-white flex items-center justify-between gap-3`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-base sm:text-lg leading-tight truncate">
                          {col.title}
                        </h3>
                        <p className="text-xs text-white/85 truncate mt-0.5">
                          {col.subtitle}
                        </p>
                      </div>
                    </div>

                    <span className="w-8 h-8 rounded-full bg-white/20 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {categoryPosts.length}
                    </span>
                  </div>

                  {/* รายการข่าว 3 อันดับล่าสุด (มีรูปภาพอยู่ด้านหน้าทุกรายการ) */}
                  <div className="p-4 sm:p-5 divide-y divide-slate-100">
                    {topThree.length === 0 ? (
                      <div className="py-12 text-center text-xs text-slate-400">
                        ยังไม่มีรายการในหมวดหมู่นี้
                      </div>
                    ) : (
                      topThree.map((post, idx) => {
                        const cover = post.coverImage?.trim();
                        const resolvedSrc =
                          brokenImages[post.id] || !cover
                            ? col.fallbackImage
                            : withBasePath(cover);

                        return (
                          <button
                            key={post.id}
                            type="button"
                            onClick={() => onSelectPost(post)}
                            className="group w-full py-3.5 first:pt-1 last:pb-1 text-left flex items-start gap-3.5 hover:bg-slate-50/80 rounded-2xl px-2 -mx-2 transition-colors cursor-pointer"
                          >
                            {/* รูปภาพหน้าปกด้านซ้าย + ป้ายลำดับมุมซ้ายบน */}
                            <div className="relative w-20 h-16 sm:w-24 sm:h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0 shadow-2xs">
                              <Image
                                src={resolvedSrc}
                                alt={post.title}
                                fill
                                unoptimized
                                sizes="96px"
                                onError={() =>
                                  setBrokenImages((prev) => ({
                                    ...prev,
                                    [post.id]: true,
                                  }))
                                }
                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <span
                                className={`absolute top-1.5 left-1.5 w-5 h-5 rounded-md ${col.rankBg} text-[10px] font-bold flex items-center justify-center shadow-xs`}
                              >
                                {idx + 1}
                              </span>
                            </div>

                            {/* รายละเอียดข้อความด้านขวา */}
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-[#4CAF4F]" />
                                  {formatSafeThaiDate(post)}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Eye className="w-3 h-3" />
                                  {(post.viewCount ?? 0).toLocaleString(
                                    "th-TH",
                                  )}
                                </span>
                              </div>

                              <h4 className="font-semibold text-slate-800 text-xs sm:text-sm leading-snug line-clamp-2 group-hover:text-[#4CAF4F] transition-colors">
                                {post.title}
                              </h4>

                              <div className="flex items-center justify-between pt-0.5">
                                {post.attachmentUrl ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600">
                                    <Paperclip className="w-3 h-3" />
                                    มีเอกสารแนบ
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-medium text-slate-400 group-hover:text-[#4CAF4F] transition-colors">
                                    อ่านรายละเอียด
                                  </span>
                                )}

                                <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#4CAF4F] group-hover:translate-x-0.5 transition-all" />
                              </div>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* ปุ่มดูทั้งหมดด้านล่างของการ์ด */}
                <div className="p-4 pt-0">
                  <button
                    type="button"
                    onClick={() => onViewAllCategory(col.category)}
                    className={`w-full py-3 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${col.footerBtn}`}
                  >
                    <span>ดูทั้งหมด ({categoryPosts.length})</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
