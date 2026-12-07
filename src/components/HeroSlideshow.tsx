"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Pause,
  Play,
  Newspaper,
  FileCheck2,
  UserPlus,
  Camera,
  Calendar,
} from "lucide-react";
import { withBasePath } from "@/lib/axios";
import type { UnifiedHeroSlide } from "@/app/api/hero-slides/route";

const AUTOPLAY_MS = 5000;
const MAX_SLIDES = 6;
const FALLBACK_SLIDE_IMAGE =
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1600&q=80";

function getBadgeStyle(sourceType: UnifiedHeroSlide["sourceType"]) {
  switch (sourceType) {
    case "PROCUREMENT":
      return {
        icon: FileCheck2,
        pillClass: "bg-amber-50/95 border-amber-200/90 text-amber-700",
        tagClass: "bg-amber-500 text-white",
      };
    case "RECRUITMENT":
      return {
        icon: UserPlus,
        pillClass: "bg-sky-50/95 border-sky-200/90 text-sky-700",
        tagClass: "bg-sky-600 text-white",
      };
    case "ACTIVITY":
      return {
        icon: Camera,
        pillClass: "bg-teal-50/95 border-teal-200/90 text-teal-700",
        tagClass: "bg-teal-600 text-white",
      };
    default:
      return {
        icon: Newspaper,
        pillClass: "bg-white/95 border-emerald-200/90 text-[#4CAF4F]",
        tagClass: "bg-[#4CAF4F] text-white",
      };
  }
}

export default function HeroSlideshow({
  slides = [],
  onSelectPostId,
}: {
  slides: UnifiedHeroSlide[];
  onSelectPostId?: (postId: string) => void;
}) {
  const [current, setCurrent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  // แสดงผลสูงสุดไม่เกิน 6 สไลด์
  const displaySlides = slides.slice(0, MAX_SLIDES);
  const totalSlides = displaySlides.length;
  const safeIndex = totalSlides > 0 ? current % totalSlides : 0;
  const isPlaying = totalSlides > 1 && !isHovered && !isPaused;

  const goTo = useCallback(
    (index: number) => {
      if (totalSlides === 0) return;
      setCurrent(((index % totalSlides) + totalSlides) % totalSlides);
    },
    [totalSlides],
  );

  const handleNext = useCallback(() => {
    setCurrent((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const handlePrev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % totalSlides);
    }, AUTOPLAY_MS);

    return () => clearInterval(timer);
  }, [isPlaying, totalSlides, safeIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
  };

  if (totalSlides === 0) return null;

  const active = displaySlides[safeIndex];
  const badgeStyle = getBadgeStyle(active.sourceType);
  const BadgeIcon = badgeStyle.icon;

  const words = active.title.trim().split(/\s+/);
  const splitPoint = words.length > 1 ? Math.ceil(words.length / 2) : 1;
  const firstHalf = words.slice(0, splitPoint).join(" ");
  const secondHalf = words.slice(splitPoint).join(" ");

  const isPostSlide =
    active.sourceType === "PR_NEWS" ||
    active.sourceType === "PROCUREMENT" ||
    active.sourceType === "RECRUITMENT";

  const getSafeImageUrl = (slide: UnifiedHeroSlide) =>
    brokenImages[slide.id] || !slide.imageUrl
      ? FALLBACK_SLIDE_IMAGE
      : withBasePath(slide.imageUrl);

  const thumbGridClass =
    totalSlides <= 2
      ? "grid-cols-1 sm:grid-cols-2"
      : totalSlides === 3
        ? "grid-cols-1 sm:grid-cols-3"
        : totalSlides === 4
          ? "grid-cols-2 sm:grid-cols-4"
          : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6";

  return (
    <section
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden bg-gradient-to-br from-[#F5F7FA] via-emerald-50/55 to-teal-50/75 border-b border-emerald-100/70"
    >
      {/* แถบ Progress Bar ด้านบนสุด */}
      {totalSlides > 1 && (
        <div className="absolute top-0 inset-x-0 z-20 h-1 bg-emerald-100/70 overflow-hidden">
          <div
            key={`progress-${safeIndex}-${isPlaying ? "play" : "pause"}`}
            className="h-full bg-gradient-to-r from-[#4CAF4F] via-emerald-500 to-teal-500"
            style={
              isPlaying
                ? {
                    animation: `slideProgress ${AUTOPLAY_MS}ms linear forwards`,
                  }
                : { width: "0%" }
            }
          />
        </div>
      )}

      <style jsx>{`
        @keyframes slideProgress {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
      `}</style>

      {/* แสงไล่เฉดสีอ่อนละมุนด้านหลัง */}
      <div className="pointer-events-none absolute -top-28 -right-24 w-[440px] h-[440px] rounded-full bg-gradient-to-br from-emerald-200/35 to-teal-200/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-24 w-96 h-96 rounded-full bg-gradient-to-tr from-teal-200/25 to-cyan-200/30 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* คอลัมน์ซ้าย: ข้อความและป้ายหมวดหมู่ */}
          <div
            key={`text-${active.id}`}
            className="lg:col-span-6 space-y-5 transition-opacity duration-300"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border shadow-2xs text-xs font-semibold ${badgeStyle.pillClass}`}
              >
                <BadgeIcon className="w-3.5 h-3.5" />
                <span>{active.badgeLabel}</span>
              </div>

              {active.date && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(active.date).toLocaleDateString("th-TH", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-[36px] font-bold tracking-tight leading-[1.3] text-slate-800 line-clamp-3">
              <span>{firstHalf}</span>
              {secondHalf && (
                <>
                  {" "}
                  <span className="bg-gradient-to-r from-[#4CAF4F] via-emerald-500 to-teal-500 bg-clip-text text-transparent">
                    {secondHalf}
                  </span>
                </>
              )}
            </h1>

            {active.subtitle && (
              <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl line-clamp-3">
                {active.subtitle}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {isPostSlide && onSelectPostId ? (
                <button
                  type="button"
                  onClick={() => onSelectPostId(active.sourceId)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium text-sm shadow-md shadow-emerald-500/20 transition-all duration-200 cursor-pointer"
                >
                  <span>อ่านรายละเอียด</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : active.sourceType === "ACTIVITY" ? (
                <Link
                  href={active.linkUrl}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium text-sm shadow-md shadow-emerald-500/20 transition-all duration-200"
                >
                  <span>เปิดดูอัลบั้มภาพกิจกรรม</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <a
                  href={active.linkUrl}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium text-sm shadow-md shadow-emerald-500/20 transition-all duration-200"
                >
                  <span>อ่านรายละเอียด</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              )}

              <a
                href="#three-column-board"
                className="inline-flex items-center px-5 py-3 rounded-xl bg-white/90 hover:bg-white text-slate-600 hover:text-slate-800 border border-slate-200/80 font-medium text-sm shadow-2xs transition"
              >
                ข่าวและประกาศล่าสุด
              </a>
            </div>
          </div>

          {/* คอลัมน์ขวา: กรอบภาพสไลด์โชว์ */}
          <div className="lg:col-span-6 relative">
            <div className="rounded-2xl bg-white p-2.5 shadow-xl shadow-slate-200/75 border border-white">
              <div className="relative w-full h-[250px] sm:h-[330px] md:h-[370px] rounded-xl overflow-hidden bg-slate-100">
                <span
                  className={`absolute top-3 left-3 z-10 px-3 py-1 rounded-full text-[11px] font-semibold shadow-sm ${badgeStyle.tagClass}`}
                >
                  {active.badgeLabel}
                </span>

                <span className="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-black/50 text-white text-xs font-semibold backdrop-blur-xs">
                  {safeIndex + 1} / {totalSlides}
                </span>

                <div
                  className="flex h-full w-full transition-transform duration-700 ease-out"
                  style={{ transform: `translateX(-${safeIndex * 100}%)` }}
                >
                  {displaySlides.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="relative w-full h-full shrink-0 overflow-hidden"
                    >
                      <Image
                        src={getSafeImageUrl(slide)}
                        alt={slide.title}
                        fill
                        unoptimized
                        priority={idx === 0}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [slide.id]: true,
                          }))
                        }
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
                <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-black/5 pointer-events-none" />
              </div>
            </div>

            {totalSlides > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="สไลด์ก่อนหน้า"
                  className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-white/95 hover:bg-emerald-50 text-slate-700 hover:text-[#4CAF4F] shadow-md border border-slate-100 transition cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="สไลด์ถัดไป"
                  className="absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-white/95 hover:bg-emerald-50 text-slate-700 hover:text-[#4CAF4F] shadow-md border border-slate-100 transition cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* แถบภาพตัวอย่างด้านล่าง (สูงสุด 6 ช่องพอดี) */}
        {totalSlides > 1 && (
          <div className={`mt-8 grid ${thumbGridClass} gap-3`}>
            {displaySlides.map((slide, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={`thumb-${slide.id}`}
                  type="button"
                  onClick={() => goTo(idx)}
                  className={`flex items-center gap-2.5 p-2 rounded-2xl text-left border transition-all cursor-pointer ${
                    isActive
                      ? "bg-white border-emerald-400 shadow-md shadow-emerald-500/10 ring-1 ring-emerald-400/50"
                      : "bg-white/65 hover:bg-white border-white/80 opacity-80 hover:opacity-100"
                  }`}
                >
                  <div className="relative w-12 h-10 rounded-xl overflow-hidden shrink-0 bg-slate-100">
                    <Image
                      src={getSafeImageUrl(slide)}
                      alt={slide.title}
                      fill
                      unoptimized
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`block text-[10px] font-bold truncate ${
                        isActive ? "text-[#4CAF4F]" : "text-slate-400"
                      }`}
                    >
                      #{idx + 1} • {slide.badgeLabel}
                    </span>
                    <p className="text-xs font-semibold text-slate-700 line-clamp-1">
                      {slide.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* จุดเปลี่ยนสไลด์ (สูงสุด 6 จุด) และปุ่มเล่น/หยุดชั่วคราว */}
        {totalSlides > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <div className="flex items-center gap-2">
              {displaySlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`สไลด์ที่ ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === safeIndex
                      ? "w-8 bg-gradient-to-r from-[#4CAF4F] to-teal-500"
                      : "w-2.5 bg-emerald-200 hover:bg-emerald-300"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? "เล่นสไลด์อัตโนมัติ" : "หยุดสไลด์ชั่วคราว"}
              title={isPaused ? "เล่นอัตโนมัติ" : "หยุดชั่วคราว"}
              className="p-1.5 rounded-full bg-white/85 hover:bg-white text-slate-500 hover:text-[#4CAF4F] border border-slate-200/70 shadow-2xs transition cursor-pointer"
            >
              {isPaused ? (
                <Play className="w-3 h-3 fill-current" />
              ) : (
                <Pause className="w-3 h-3" />
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
