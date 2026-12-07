"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Megaphone,
  ArrowRight,
} from "lucide-react";
import { api, withBasePath } from "@/lib/axios";

export interface PopupSlideItem {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl?: string;
  sortOrder: number;
  isActive: boolean;
}

const MAX_POPUP_SLIDES = 6;
const AUTOPLAY_MS = 4500;
const DISMISS_STORAGE_KEY = "yth_popup_dismissed_date";

export default function PopupAnnouncementModal() {
  const [slides, setSlides] = useState<PopupSlideItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  const [dontShowToday, setDontShowToday] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const totalSlides = slides.length;
  const safeIndex = totalSlides > 0 ? current % totalSlides : 0;

  const handleClose = useCallback(() => {
    if (dontShowToday) {
      try {
        const todayKey = new Date().toISOString().slice(0, 10);
        localStorage.setItem(DISMISS_STORAGE_KEY, todayKey);
      } catch {
        // ข้ามหากเบราว์เซอร์ปิดกั้น localStorage
      }
    }
    setIsOpen(false);
  }, [dontShowToday]);

  const handleNext = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrent((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const handlePrev = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrent((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    try {
      const todayKey = new Date().toISOString().slice(0, 10);
      const dismissedDate = localStorage.getItem(DISMISS_STORAGE_KEY);
      if (dismissedDate === todayKey) return;
    } catch {
      // ข้ามหากเข้าถึง localStorage ไม่ได้
    }

    let mounted = true;
    api
      .get<PopupSlideItem[]>("/popups")
      .then(({ data }) => {
        if (!mounted) return;
        const list = Array.isArray(data) ? data.slice(0, MAX_POPUP_SLIDES) : [];
        if (list.length > 0) {
          setSlides(list);
          setIsOpen(true);
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isOpen || totalSlides <= 1 || isPaused) return;
    const timer = setInterval(handleNext, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [isOpen, totalSlides, isPaused, handleNext]);

  // รองรับปุ่ม Esc และลูกศรซ้าย-ขวาบนคีย์บอร์ด
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose, handleNext, handlePrev]);

  if (!isOpen || totalSlides === 0) return null;

  const active = slides[safeIndex];
  const trimmedLink = active.linkUrl?.trim() || "";
  const hasLink = trimmedLink.length > 0;
  const isExternal = hasLink && /^https?:\/\//i.test(trimmedLink);

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 transition-opacity duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-white/20 overflow-hidden flex flex-col"
      >
        {/* แถบหัว Modal */}
        <div className="px-4 sm:px-6 py-3.5 bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Megaphone className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <span className="block text-[10px] uppercase tracking-wider text-emerald-50 font-semibold">
                ข่าวประชาสัมพันธ์สำคัญ • โรงพยาบาลยางตลาด
              </span>
              <h3 className="text-xs sm:text-sm font-bold truncate">
                {active.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {totalSlides > 1 && (
              <span className="px-2.5 py-0.5 rounded-full bg-black/25 text-white text-xs font-bold tabular-nums">
                {safeIndex + 1} / {totalSlides}
              </span>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="ปิดหน้าต่างประชาสัมพันธ์"
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* พื้นที่แสดงรูปภาพสไลด์ */}
        <div className="relative bg-slate-900 aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden">
          <div
            className="flex h-full w-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${safeIndex * 100}%)` }}
          >
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                className="relative w-full h-full shrink-0 flex items-center justify-center bg-slate-900"
              >
                <Image
                  src={withBasePath(slide.imageUrl)}
                  alt={slide.title}
                  fill
                  unoptimized
                  priority={idx === 0}
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-contain"
                />
              </div>
            ))}
          </div>

          {/* ปุ่มเลื่อนซ้าย-ขวา */}
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="ภาพก่อนหน้า"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-[#4CAF4F] shadow-lg flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="ภาพถัดไป"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-[#4CAF4F] shadow-lg flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* จุดบอกตำแหน่งสไลด์ */}
          {totalSlides > 1 && (
            <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCurrent(idx)}
                  aria-label={`สไลด์ที่ ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex
                      ? "w-7 bg-[#4CAF4F]"
                      : "w-2 bg-white/70 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* แถบควบคุมด้านล่าง */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#F5F7FA] border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dontShowToday}
              onChange={(e) => setDontShowToday(e.target.checked)}
              className="w-4 h-4 accent-[#4CAF4F] rounded cursor-pointer"
            />
            <span>ไม่ต้องแสดงหน้าต่างนี้อีกในวันนี้</span>
          </label>

          <div className="flex items-center justify-end gap-2">
            {hasLink && (
              <a
                href={trimmedLink}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                onClick={handleClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-[#4CAF4F] border border-emerald-200 text-xs font-bold transition"
              >
                <span>ดูรายละเอียด</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <span>เข้าสู่เว็บไซต์</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
