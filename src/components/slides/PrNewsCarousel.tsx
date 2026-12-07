"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Eye,
  ArrowRight,
  Sparkles,
  Pause,
  Play,
} from "lucide-react";
import type { Post, Slide } from "@/types/hospital";

interface PrNewsCarouselProps {
  slides?: Slide[];
  posts: Post[];
  onSelectPost: (post: Post) => void;
  onViewAllPrNews?: () => void;
}

interface UnifiedSlideItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  badge: string;
  publishedAt?: string;
  viewCount?: number;
  linkUrl?: string | null;
  post?: Post;
}

const AUTOPLAY_INTERVAL = 4500; // เปลี่ยนสไลด์อัตโนมัติทุก 4.5 วินาที

const DEFAULT_HOSPITAL_SLIDES: UnifiedSlideItem[] = [
  {
    id: "default-1",
    title: "โรงพยาบาลยางตลาด พร้อมให้บริการด้วยหัวใจและมาตรฐานวิชาชีพ",
    subtitle:
      "ศูนย์รวมข้อมูลข่าวสาร ประกาศจัดซื้อจัดจ้าง รับสมัครงาน และสาระความรู้ด้านยาเพื่อประชาชนอำเภอยางตลาด",
    imageUrl:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1600&q=80",
    badge: "ประชาสัมพันธ์โรงพยาบาลยางตลาด",
    linkUrl: "#news-section",
  },
  {
    id: "default-2",
    title: "คลินิกให้คำปรึกษาด้านยาและเภสัชสารสนเทศ",
    subtitle:
      "สอบถามข้อมูลการใช้ยาอย่างปลอดภัยและสมเหตุผล โดยทีมเภสัชกรโรงพยาบาลยางตลาด",
    imageUrl:
      "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=1600&q=80",
    badge: "เภสัชสารสนเทศ",
    linkUrl: "#pharmacy-highlight",
  },
  {
    id: "default-3",
    title: "บริการตรวจสุขภาพและคลินิกเฉพาะทางครบวงจร",
    subtitle:
      "ติดตามตารางออกตรวจแพทย์เฉพาะทาง กิจกรรมหน่วยแพทย์เคลื่อนที่ และข่าวสารล่าสุดได้ที่นี่",
    imageUrl:
      "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1600&q=80",
    badge: "บริการสุขภาพ",
    linkUrl: "#news-section",
  },
];

export default function PrNewsCarousel({
  slides = [],
  posts = [],
  onSelectPost,
  onViewAllPrNews,
}: PrNewsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const prPosts = Array.isArray(posts)
    ? posts.filter((p) => p.category === "PR_NEWS")
    : [];

  const mergedItems: UnifiedSlideItem[] = [
    ...(Array.isArray(slides)
      ? slides.map((s) => ({
          id: `slide-${s.id}`,
          title: s.title,
          subtitle: s.subtitle || "ข่าวสารและกิจกรรมเด่น โรงพยาบาลยางตลาด",
          imageUrl: s.imageUrl,
          badge: "ข่าวเด่นประชาสัมพันธ์",
          linkUrl: s.linkUrl || "#news-section",
        }))
      : []),
    ...prPosts.map((p) => ({
      id: `post-${p.id}`,
      title: p.title,
      subtitle: p.summary || p.content,
      imageUrl:
        p.coverImage ||
        "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1600&q=80",
      badge: "ข่าวประชาสัมพันธ์",
      publishedAt: p.publishedAt,
      viewCount: p.viewCount,
      post: p,
    })),
  ];

  const items = mergedItems.length > 0 ? mergedItems : DEFAULT_HOSPITAL_SLIDES;
  const isPlaying = items.length > 1 && !isHovered && !isManualPaused;

  const goToSlide = useCallback(
    (index: number) => {
      const normalized = (index + items.length) % items.length;
      setCurrentIndex(normalized);
      setProgress(0);
    },
    [items.length],
  );

  const handleNext = useCallback(() => {
    goToSlide(currentIndex + 1);
  }, [currentIndex, goToSlide]);

  const handlePrev = useCallback(() => {
    goToSlide(currentIndex - 1);
  }, [currentIndex, goToSlide]);

  // ระบบนับเวลาและเลื่อนสไลด์อัตโนมัติพร้อมอัปเดต Progress Bar
  useEffect(() => {
    if (!isPlaying) return;

    const tickMs = 50;
    const step = (tickMs / AUTOPLAY_INTERVAL) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setCurrentIndex((idx) => (idx + 1) % items.length);
          return 0;
        }
        return prev + step;
      });
    }, tickMs);

    return () => clearInterval(timer);
  }, [isPlaying, items.length]);

  // ป้องกัน index เกินขอบเขตเมื่อจำนวนรายการเปลี่ยน
  useEffect(() => {
    if (currentIndex >= items.length) {
      setCurrentIndex(0);
      setProgress(0);
    }
  }, [items.length, currentIndex]);

  // รองรับการปัดหน้าจอบนมือถือ (Touch Swipe)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
  };

  return (
    <section
      id="services-section"
      className="relative py-14 lg:py-20 bg-gradient-to-b from-[#F5F7FA] via-emerald-50/35 to-white overflow-hidden"
    >
      {/* แสงไล่เฉดสีอ่อนละมุนด้านหลัง */}
      <div className="pointer-events-none absolute -top-24 right-10 w-96 h-96 rounded-full bg-gradient-to-br from-emerald-200/30 to-teal-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-10 w-96 h-96 rounded-full bg-gradient-to-tr from-teal-200/25 to-cyan-200/25 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ส่วนหัวข้อ */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-emerald-200/80 shadow-2xs text-xs font-medium text-[#4CAF4F] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ภาพกิจกรรมและข่าวประชาสัมพันธ์</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">
            ศูนย์รวมข้อมูลข่าวสารและบริการ <br className="hidden sm:inline" />
            สำหรับประชาชนและผู้รับบริการ
          </h2>
          <p className="mt-2.5 text-sm text-slate-500">
            เข้าถึงประกาศสำคัญ ข้อมูลด้านยา
            และสื่อความรู้สุขภาพของโรงพยาบาลยางตลาดได้สะดวกในที่เดียว
          </p>
        </div>

        {/* กรอบสไลด์หลัก (Main Slideshow Stage) */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative rounded-3xl overflow-hidden bg-slate-900 shadow-2xl shadow-slate-300/60 border-4 border-white group"
        >
          {/* แถบ Progress Bar ด้านบนสุด */}
          {items.length > 1 && (
            <div className="absolute top-0 inset-x-0 z-30 h-1 bg-white/20">
              <div
                className="h-full bg-gradient-to-r from-[#4CAF4F] via-emerald-400 to-teal-300 transition-all duration-75 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {/* แถบควบคุมมุมขวาบน (ปุ่ม Play/Pause + ตัวเลขลำดับ) */}
          <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => setIsManualPaused((prev) => !prev)}
                aria-label={
                  isManualPaused ? "เล่นสไลด์อัตโนมัติ" : "หยุดสไลด์ชั่วคราว"
                }
                title={isManualPaused ? "เล่นอัตโนมัติ" : "หยุดชั่วคราว"}
                className="p-2 rounded-full bg-black/40 hover:bg-black/65 text-white backdrop-blur-md border border-white/15 transition"
              >
                {isManualPaused ? (
                  <Play className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Pause className="w-3.5 h-3.5" />
                )}
              </button>
            )}
            <span className="px-3 py-1 rounded-full bg-black/45 text-white text-xs font-medium backdrop-blur-md border border-white/15">
              {currentIndex + 1} / {items.length}
            </span>
          </div>

          {/* รางเลื่อนสไลด์แนวนอน (Horizontal Slide Track) */}
          <div
            className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {items.map((item, idx) => {
              const isActive = idx === currentIndex;
              return (
                <div
                  key={item.id}
                  className="relative w-full shrink-0 h-[360px] sm:h-[440px] lg:h-[500px] overflow-hidden"
                >
                  {/* รูปภาพพร้อมเอฟเฟกต์ซูมเบาๆ เมื่อเป็นสไลด์ปัจจุบัน */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className={`w-full h-full object-cover transition-transform duration-[5000ms] ease-out ${
                      isActive ? "scale-105" : "scale-100"
                    }`}
                  />

                  {/* ไล่เฉดสีเข้มด้านล่างและซ้ายเพื่อให้อ่านข้อความได้ชัดเจน */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/25 to-transparent" />

                  {/* กล่องเนื้อหาบนสไลด์ */}
                  <div className="absolute inset-0 p-6 sm:p-10 lg:p-14 flex flex-col justify-end">
                    <div className="max-w-2xl space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-sm">
                          {item.badge}
                        </span>

                        {item.publishedAt && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-200 bg-black/40 px-3 py-1 rounded-full backdrop-blur-xs border border-white/10">
                            <Calendar className="w-3.5 h-3.5 text-emerald-300" />
                            {new Date(item.publishedAt).toLocaleDateString(
                              "th-TH",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </span>
                        )}

                        {typeof item.viewCount === "number" && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-200 bg-black/40 px-3 py-1 rounded-full backdrop-blur-xs border border-white/10">
                            <Eye className="w-3.5 h-3.5 text-emerald-300" />
                            {item.viewCount.toLocaleString("th-TH")}
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight line-clamp-2 drop-shadow-xs">
                        {item.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-200/90 line-clamp-2 leading-relaxed">
                        {item.subtitle}
                      </p>

                      <div className="pt-2">
                        {item.post ? (
                          <button
                            type="button"
                            onClick={() => onSelectPost(item.post!)}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs sm:text-sm font-medium shadow-lg shadow-emerald-950/30 transition-all cursor-pointer"
                          >
                            <span>อ่านรายละเอียดข่าว</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <a
                            href={item.linkUrl || "#news-section"}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs sm:text-sm font-medium shadow-lg shadow-emerald-950/30 transition-all"
                          >
                            <span>ดูข้อมูลเพิ่มเติม</span>
                            <ArrowRight className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ปุ่มลูกศรเลื่อนซ้าย - ขวา */}
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="สไลด์ก่อนหน้า"
                className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-white/25 hover:bg-white text-white hover:text-[#4CAF4F] backdrop-blur-md transition-all shadow-lg opacity-90 group-hover:opacity-100"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="สไลด์ถัดไป"
                className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-white/25 hover:bg-white text-white hover:text-[#4CAF4F] backdrop-blur-md transition-all shadow-lg opacity-90 group-hover:opacity-100"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </>
          )}
        </div>

        {/* แถบภาพย่อด้านล่าง (Thumbnail Navigation Strip) */}
        {items.length > 1 && (
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {items.slice(0, 4).map((item, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={`thumb-${item.id}`}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  className={`group/thumb flex items-center gap-3 p-2 rounded-2xl text-left border transition-all ${
                    isActive
                      ? "bg-white border-emerald-400 shadow-md shadow-emerald-500/10 ring-1 ring-emerald-400/50"
                      : "bg-white/70 hover:bg-white border-slate-200/70 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-14 h-11 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span
                      className={`block text-[10px] font-semibold truncate ${
                        isActive ? "text-[#4CAF4F]" : "text-slate-400"
                      }`}
                    >
                      {item.badge}
                    </span>
                    <p className="text-xs font-medium text-slate-700 line-clamp-1 mt-0.5">
                      {item.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* จุดบอกตำแหน่ง + ปุ่มดูข่าวประชาสัมพันธ์ทั้งหมด */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            {items.map((item, idx) => (
              <button
                key={`dot-${item.id}`}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`ไปยังสไลด์ที่ ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? "w-8 bg-gradient-to-r from-[#4CAF4F] to-teal-500"
                    : "w-2.5 bg-emerald-200 hover:bg-emerald-300"
                }`}
              />
            ))}
          </div>

          {onViewAllPrNews && prPosts.length > 0 && (
            <button
              type="button"
              onClick={onViewAllPrNews}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4CAF4F] hover:text-teal-600 transition"
            >
              <span>ดูข่าวประชาสัมพันธ์ทั้งหมด ({prPosts.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
