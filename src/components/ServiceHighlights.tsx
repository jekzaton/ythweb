"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Video,
  Pill,
  ArrowRight,
  Play,
  Eye,
  Calendar,
  Sparkles,
  FileText,
} from "lucide-react";
import {
  DEFAULT_HOSPITAL_SETTINGS,
  type HospitalSettingsData,
} from "@/lib/default-site-data";
import { getYoutubeEmbedUrl } from "@/lib/constants";
import type { Post } from "@/types/hospital";

interface ServiceHighlightsProps {
  posts?: Post[];
  settings?: HospitalSettingsData;
  onSelectCategory: (category: string) => void;
  onSelectPost: (post: Post) => void;
}

export default function ServiceHighlights({
  posts = [],
  settings = DEFAULT_HOSPITAL_SETTINGS,
  onSelectCategory,
  onSelectPost,
}: ServiceHighlightsProps) {
  const videoPosts = posts.filter((p) => p.category === "VIDEO");
  const pharmacyPosts = posts.filter((p) => p.category === "PHARMACY");

  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);

  const featuredVideo =
    videoPosts.find((v) => v.id === selectedVideoId) || videoPosts[0] || null;
  const featuredEmbedUrl = getYoutubeEmbedUrl(featuredVideo?.videoUrl);

  const handleViewAll = (category: string) => {
    onSelectCategory(category);
    document
      .getElementById("news-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="pharmacy-highlight"
      className="relative py-16 lg:py-20 bg-gradient-to-b from-white via-[#F5F7FA]/70 to-white overflow-hidden"
    >
      {/* แสงไล่เฉดสีอ่อนสบายตาด้านหลัง */}
      <div className="pointer-events-none absolute top-12 -left-24 w-80 h-80 rounded-full bg-rose-100/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-12 -right-24 w-96 h-96 rounded-full bg-emerald-100/40 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* หัวข้อส่วนกลาง */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-xs font-medium text-[#4CAF4F] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>สื่อความรู้สุขภาพและข้อมูลด้านยา</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">
            วิดีทัศน์ที่น่าสนใจ &{" "}
            <span className="bg-gradient-to-r from-[#4CAF4F] to-teal-500 bg-clip-text text-transparent">
              เภสัชสารสนเทศ
            </span>
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            เรียนรู้การดูแลสุขภาพผ่านสื่อวิดีทัศน์และข้อมูลการใช้ยาอย่างปลอดภัยจากทีมสหวิชาชีพโรงพยาบาลยางตลาด
          </p>
        </div>

        {/* Grid 2 ส่วนคู่กัน (6 คอลัมน์ : 6 คอลัมน์) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* ==================== ส่วนที่ 1: วิดีทัศน์ที่น่าสนใจ (6 Cols) ==================== */}
          <div className="lg:col-span-6 flex flex-col rounded-3xl bg-white border border-slate-200/80 shadow-xl shadow-slate-200/45 overflow-hidden">
            {/* แถบหัวการ์ด */}
            <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-[#4CAF4F] px-6 py-4 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-xs shrink-0">
                  <Video className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-base sm:text-lg leading-tight truncate">
                    วิดีทัศน์ที่น่าสนใจ
                  </h3>
                  <p className="text-[11px] text-white/85 truncate">
                    Health Education & Hospital Media
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-semibold shrink-0">
                {videoPosts.length} เรื่อง
              </span>
            </div>

            {/* พื้นที่แสดงวิดีโอหลัก + รายการวิดีโอแนะนำ */}
            <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
              {featuredVideo ? (
                <div className="space-y-3.5">
                  {/* กรอบเล่นวิดีโอ YouTube */}
                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 shadow-md ring-1 ring-black/5">
                    {featuredEmbedUrl ? (
                      <iframe
                        src={featuredEmbedUrl}
                        title={featuredVideo.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 p-6 text-center">
                        <Video className="w-10 h-10 mb-2 text-emerald-400" />
                        <p className="text-xs">ไม่พบลิงก์วิดีโอ YouTube</p>
                      </div>
                    )}
                  </div>

                  {/* ชื่อและรายละเอียดวิดีโอที่กำลังแสดง */}
                  <div>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mb-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 font-medium">
                        กำลังแนะนำ
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(featuredVideo.publishedAt).toLocaleDateString(
                          "th-TH",
                          { day: "numeric", month: "short", year: "numeric" },
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 ml-auto">
                        <Eye className="w-3.5 h-3.5" />
                        {featuredVideo.viewCount.toLocaleString("th-TH")}
                      </span>
                    </div>

                    <h4
                      onClick={() => onSelectPost(featuredVideo)}
                      className="cursor-pointer font-bold text-slate-800 text-base hover:text-[#4CAF4F] transition-colors line-clamp-2 leading-snug"
                    >
                      {featuredVideo.title}
                    </h4>
                  </div>

                  {/* รายการวิดีโออื่นๆ ให้คลิกสลับดูได้ */}
                  {videoPosts.length > 1 && (
                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        วิดีทัศน์แนะนำอื่นๆ (คลิกเพื่อเล่น)
                      </p>
                      <div className="space-y-2">
                        {videoPosts.slice(0, 3).map((vid) => {
                          const isCurrent = vid.id === featuredVideo.id;
                          return (
                            <button
                              key={vid.id}
                              type="button"
                              onClick={() => setSelectedVideoId(vid.id)}
                              className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-3 transition-all ${
                                isCurrent
                                  ? "bg-emerald-50/70 border-emerald-200 text-[#4CAF4F]"
                                  : "bg-[#F5F7FA] hover:bg-white border-transparent hover:border-slate-200 text-slate-700"
                              }`}
                            >
                              <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  isCurrent
                                    ? "bg-[#4CAF4F] text-white"
                                    : "bg-white text-slate-500 shadow-2xs"
                                }`}
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                              </div>
                              <span className="text-xs font-medium line-clamp-1 flex-1">
                                {vid.title}
                              </span>
                              <span className="text-[11px] text-slate-400 shrink-0">
                                {vid.viewCount} วิว
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-12 text-center bg-[#F5F7FA] rounded-2xl">
                  <Video className="w-10 h-10 text-slate-300 mb-2" />
                  <p className="text-sm text-slate-500">
                    ยังไม่มีรายการวิดีทัศน์ในขณะนี้
                  </p>
                </div>
              )}

              {/* ปุ่มดูวิดีทัศน์ทั้งหมด */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleViewAll("VIDEO")}
                  className="w-full py-2.5 px-4 rounded-xl bg-teal-50 hover:bg-teal-100/80 text-teal-700 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>ดูวิดีทัศน์ทั้งหมด ({videoPosts.length})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* ==================== ส่วนที่ 2: เภสัชสารสนเทศ (6 Cols) ==================== */}
          <div className="lg:col-span-6 flex flex-col rounded-3xl bg-white border border-slate-200/80 shadow-xl shadow-slate-200/45 overflow-hidden">
            {/* แถบหัวการ์ด */}
            <div className="bg-gradient-to-r from-[#4CAF4F] via-emerald-500 to-teal-500 px-6 py-4 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-xs shrink-0">
                  <Pill className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-base sm:text-lg leading-tight truncate">
                    เภสัชสารสนเทศ
                  </h3>
                  <p className="text-[11px] text-white/85 truncate">
                    Drug Information & Patient Safety (RDU)
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-semibold shrink-0">
                {pharmacyPosts.length} บทความ
              </span>
            </div>

            {/* เนื้อหาส่วนเภสัชสารสนเทศ */}
            <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                {/* แบนเนอร์ไฮไลต์กลุ่มงานเภสัชกรรม */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50/90 via-teal-50/70 to-cyan-50/60 border border-emerald-100">
                  <div className="sm:col-span-5">
                    <div className="relative h-32 w-full rounded-xl overflow-hidden bg-white shadow-xs">
                      <Image
                        src={settings.pharmacyImage}
                        alt="ศูนย์เภสัชสารสนเทศ โรงพยาบาลยางตลาด"
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, 220px"
                        className="object-cover"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-7 space-y-1.5">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#4CAF4F] bg-white px-2.5 py-0.5 rounded-full border border-emerald-200/70">
                      กลุ่มงานเภสัชกรรม
                    </span>
                    <h4 className="font-bold text-slate-800 text-sm sm:text-base leading-snug line-clamp-2">
                      {settings.pharmacyTitle}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {settings.pharmacyDescription}
                    </p>
                  </div>
                </div>

                {/* รายการบทความเภสัชสารสนเทศล่าสุด (สูงสุด 3 รายการ) */}
                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    บทความและประกาศเตือนภัยด้านยาล่าสุด
                  </p>

                  {pharmacyPosts.length === 0 ? (
                    <div className="py-10 text-center bg-[#F5F7FA] rounded-2xl text-xs text-slate-400">
                      ยังไม่มีบทความเภสัชสารสนเทศในขณะนี้
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-[#F5F7FA]/60 px-4">
                      {pharmacyPosts.slice(0, 3).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectPost(item)}
                          className="group/pharma w-full text-left py-3.5 flex items-start gap-3 transition-colors"
                        >
                          <div className="mt-0.5 p-2 rounded-xl bg-white text-[#4CAF4F] shadow-2xs border border-emerald-100/80 shrink-0 group-hover/pharma:bg-[#4CAF4F] group-hover/pharma:text-white transition-colors">
                            <FileText className="w-4 h-4" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-semibold text-slate-800 group-hover/pharma:text-[#4CAF4F] line-clamp-1 transition-colors">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                              {item.summary || item.content}
                            </p>
                            <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(item.publishedAt).toLocaleDateString(
                                  "th-TH",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                {item.viewCount.toLocaleString("th-TH")}
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* ปุ่มดูข้อมูลเภสัชสารสนเทศทั้งหมด */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleViewAll("PHARMACY")}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 text-[#4CAF4F] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>
                    ดูข้อมูลเภสัชสารสนเทศทั้งหมด ({pharmacyPosts.length})
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
