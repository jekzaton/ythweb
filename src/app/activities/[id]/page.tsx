"use client";

import { Suspense, useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Eye,
  Camera,
  X,
  ChevronLeft,
  ChevronRight,
  Images,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { api, withBasePath } from "@/lib/axios";
import type { HospitalActivityItem } from "@/components/activities/HospitalActivitiesSection";

function ActivityDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-80 sm:h-[420px] rounded-3xl bg-white animate-pulse border border-slate-200/60" />
      <div className="h-52 rounded-3xl bg-white animate-pulse border border-slate-200/60" />
    </div>
  );
}

function ActivityDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [activity, setActivity] = useState<HospitalActivityItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    api
      .get<HospitalActivityItem>(`/activities/${id}`)
      .then((res) => {
        if (isMounted) {
          setActivity(res.data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  // รวมรูปหน้าปกและรูปทั้งหมดในอัลบั้มไม่ให้ซ้ำกัน
  const galleryImages = activity
    ? (() => {
        const list = [...activity.images];
        if (
          activity.coverImage &&
          !list.some((img) => img.imageUrl === activity.coverImage)
        ) {
          list.unshift({
            id: "cover",
            imageUrl: activity.coverImage,
            caption: activity.title,
            sortOrder: 0,
          });
        }
        return list;
      })()
    : [];

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev !== null ? (prev + 1) % galleryImages.length : null,
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev !== null
            ? (prev - 1 + galleryImages.length) % galleryImages.length
            : null,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, galleryImages.length]);

  if (loading) {
    return <ActivityDetailSkeleton />;
  }

  if (!activity) {
    return (
      <div className="rounded-3xl bg-white p-16 text-center border border-slate-200/80">
        <p className="text-slate-500 text-sm">
          ไม่พบข้อมูลกิจกรรมที่ท่านต้องการ
        </p>
      </div>
    );
  }

  return (
    <>
      <article className="space-y-8">
        {/* ส่วนหัวเรื่อง + ภาพปกหลัก */}
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
          {galleryImages[0] && (
            <div
              onClick={() => setLightboxIndex(0)}
              className="relative h-72 sm:h-[420px] w-full bg-slate-100 cursor-zoom-in overflow-hidden group"
            >
              <Image
                src={withBasePath(galleryImages[0].imageUrl)}
                alt={activity.title}
                fill
                unoptimized
                priority
                sizes="(max-width: 1152px) 100vw, 1152px"
                className="object-cover group-hover:scale-102 transition-transform duration-500"
              />
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/60 text-white text-xs font-semibold backdrop-blur-xs">
                <Camera className="w-4 h-4" />
                คลิกเพื่อดูภาพขยาย ({galleryImages.length} ภาพ)
              </span>
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#4CAF4F] font-semibold border border-emerald-200/70">
                กิจกรรมโรงพยาบาลยางตลาด
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#4CAF4F]" />
                {new Date(activity.activityDate).toLocaleDateString("th-TH", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              {activity.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-teal-500" />
                  {activity.location}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 sm:ml-auto">
                <Eye className="w-4 h-4" />
                เข้าชม {activity.viewCount.toLocaleString("th-TH")} ครั้ง
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">
              {activity.title}
            </h1>

            {activity.summary && (
              <p className="text-sm sm:text-base font-medium text-teal-700 bg-teal-50/60 border border-teal-100 rounded-2xl p-4 leading-relaxed">
                {activity.summary}
              </p>
            )}

            <div className="pt-2 text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
              {activity.content}
            </div>
          </div>
        </div>

        {/* ส่วนอัลบั้มภาพกิจกรรมทั้งหมด */}
        {galleryImages.length > 0 && (
          <section className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-50 text-[#4CAF4F]">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-800 text-lg">
                    ประมวลภาพกิจกรรม ({galleryImages.length} ภาพ)
                  </h2>
                  <p className="text-xs text-slate-400">
                    คลิกที่รูปภาพเพื่อเปิดดูภาพขนาดใหญ่
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {galleryImages.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-2xs hover:shadow-lg transition-all cursor-zoom-in"
                >
                  <Image
                    src={withBasePath(img.imageUrl)}
                    alt={img.caption || `${activity.title} - ภาพที่ ${idx + 1}`}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/55 text-white text-[10px] font-semibold backdrop-blur-xs">
                    #{idx + 1}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </article>

      {/* Lightbox ขยายรูปภาพ */}
      {lightboxIndex !== null && galleryImages[lightboxIndex] && (
        <div
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="ปิดภาพขยาย"
            className="absolute top-5 right-5 z-10 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
          >
            <X className="w-6 h-6" />
          </button>

          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex - 1 + galleryImages.length) %
                      galleryImages.length,
                  );
                }}
                aria-label="ภาพก่อนหน้า"
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % galleryImages.length);
                }}
                aria-label="ภาพถัดไป"
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full h-[75vh] flex flex-col items-center justify-center"
          >
            <div className="relative w-full h-full">
              <Image
                src={withBasePath(galleryImages[lightboxIndex].imageUrl)}
                alt={galleryImages[lightboxIndex].caption || activity.title}
                fill
                unoptimized
                sizes="100vw"
                className="object-contain"
              />
            </div>
            <div className="mt-3 px-4 py-1.5 rounded-full bg-white/10 text-white text-xs font-medium">
              ภาพที่ {lightboxIndex + 1} จาก {galleryImages.length}
              {galleryImages[lightboxIndex].caption
                ? ` • ${galleryImages[lightboxIndex].caption}`
                : ""}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function ActivityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-slate-700">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* แถบปุ่มย้อนกลับ */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href="/#hospital-activities"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-slate-600 hover:text-[#4CAF4F] border border-slate-200/80 text-xs sm:text-sm font-medium shadow-2xs transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>กลับหน้าหลัก</span>
          </Link>

          <Link
            href="/activities"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#4CAF4F] text-xs sm:text-sm font-semibold transition"
          >
            <Images className="w-4 h-4" />
            <span>ดูกิจกรรมทั้งหมด</span>
          </Link>
        </div>

        <Suspense fallback={<ActivityDetailSkeleton />}>
          <ActivityDetailContent params={params} />
        </Suspense>
      </main>

      <Footer totalVisits={0} />
    </div>
  );
}
