"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Camera,
  Calendar,
  MapPin,
  ArrowRight,
  Eye,
  Images,
  Sparkles,
} from "lucide-react";
import { withBasePath } from "@/lib/axios";

export interface ActivityImageItem {
  id: string;
  imageUrl: string;
  caption?: string | null;
  sortOrder: number;
}

export interface HospitalActivityItem {
  id: string;
  title: string;
  summary?: string | null;
  content: string;
  location?: string | null;
  activityDate: string;
  coverImage?: string | null;
  viewCount: number;
  isFeatured?: boolean;
  images: ActivityImageItem[];
}

const FALLBACK_ACTIVITY_IMG =
  "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80";

export default function HospitalActivitiesSection({
  activities = [],
}: {
  activities: HospitalActivityItem[];
}) {
  const visibleActivities = activities.slice(0, 4);
  const featured = visibleActivities[0];
  const secondary = visibleActivities.slice(1, 4);

  return (
    <section
      id="hospital-activities"
      className="relative py-16 lg:py-22 bg-gradient-to-b from-[#F5F7FA] via-emerald-50/35 to-white border-y border-slate-100 scroll-mt-16 overflow-hidden"
    >
      {/* แสงไล่เฉดสีอ่อนด้านหลัง */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-100/45 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-teal-100/45 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ส่วนหัวข้อ */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-emerald-200/80 shadow-2xs text-xs font-medium text-[#4CAF4F] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hospital Activities & Community Care</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">
              ภาพกิจกรรมและโครงการเด่น{" "}
              <span className="bg-gradient-to-r from-[#4CAF4F] to-teal-500 bg-clip-text text-transparent">
                โรงพยาบาลยางตลาด
              </span>
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              ติดตามภาพบรรยากาศการออกหน่วยแพทย์เคลื่อนที่ โครงการส่งเสริมสุขภาพ
              และกิจกรรมเพื่อชุมชน
            </p>
          </div>

          <Link
            href="/activities"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-[#4CAF4F] border border-emerald-200/80 text-xs sm:text-sm font-semibold shadow-2xs transition shrink-0 self-start md:self-auto"
          >
            <Images className="w-4 h-4" />
            <span>ดูกิจกรรมทั้งหมด ({activities.length})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {visibleActivities.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200/70 p-14 text-center">
            <Camera className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-500">
              ยังไม่มีรายการภาพกิจกรรมในขณะนี้
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            {/* การ์ดกิจกรรมเด่นหลัก (7 คอลัมน์) */}
            {featured && (
              <Link
                href={`/activities/${featured.id}`}
                className="group lg:col-span-7 rounded-3xl bg-white border border-slate-200/80 shadow-lg shadow-slate-200/50 overflow-hidden flex flex-col justify-between hover:border-emerald-300 transition-all duration-300"
              >
                <div className="relative h-64 sm:h-80 w-full bg-slate-100 overflow-hidden">
                  <Image
                    src={withBasePath(
                      featured.coverImage ||
                        featured.images[0]?.imageUrl ||
                        FALLBACK_ACTIVITY_IMG,
                    )}
                    alt={featured.title}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-transparent to-transparent" />

                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#4CAF4F] text-white text-xs font-semibold shadow-sm">
                      กิจกรรมล่าสุด
                    </span>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-black/55 text-white text-xs font-medium backdrop-blur-xs">
                      <Camera className="w-3.5 h-3.5" />
                      {Math.max(1, featured.images.length)} ภาพ
                    </span>
                  </div>

                  {featured.location && (
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-center gap-1.5 text-white/95 text-xs">
                      <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span className="truncate">{featured.location}</span>
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-2">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#4CAF4F]" />
                        {new Date(featured.activityDate).toLocaleDateString(
                          "th-TH",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          },
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {featured.viewCount.toLocaleString("th-TH")} ครั้ง
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-slate-800 group-hover:text-[#4CAF4F] transition-colors line-clamp-2 leading-snug">
                      {featured.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-500 line-clamp-2 mt-2 leading-relaxed">
                      {featured.summary || featured.content}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#4CAF4F]">
                    <span>เปิดดูอัลบั้มภาพและรายละเอียดกิจกรรม</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            )}

            {/* รายการกิจกรรมรองฝั่งขวา (5 คอลัมน์) */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              {secondary.map((act) => (
                <Link
                  key={act.id}
                  href={`/activities/${act.id}`}
                  className="group rounded-2xl bg-white p-4 border border-slate-200/80 hover:border-emerald-300 shadow-2xs hover:shadow-md transition-all flex items-center gap-4"
                >
                  <div className="relative w-28 h-24 sm:w-32 sm:h-26 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    <Image
                      src={withBasePath(
                        act.coverImage ||
                          act.images[0]?.imageUrl ||
                          FALLBACK_ACTIVITY_IMG,
                      )}
                      alt={act.title}
                      fill
                      unoptimized
                      sizes="128px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/65 text-white text-[10px] font-semibold backdrop-blur-xs">
                      <Camera className="w-2.5 h-2.5" />
                      {Math.max(1, act.images.length)}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#4CAF4F]" />
                        {new Date(act.activityDate).toLocaleDateString(
                          "th-TH",
                          {
                            day: "numeric",
                            month: "short",
                            year: "2-digit",
                          },
                        )}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {act.viewCount}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-800 text-sm line-clamp-2 group-hover:text-[#4CAF4F] transition-colors leading-snug">
                      {act.title}
                    </h4>

                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4CAF4F]">
                      ดูรูปภาพเพิ่มเติม <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}

              {/* การ์ดปุ่มดูคลังภาพกิจกรรมทั้งหมด */}
              <Link
                href="/activities"
                className="rounded-2xl bg-gradient-to-r from-[#4CAF4F] via-emerald-500 to-teal-500 p-5 text-white shadow-md shadow-emerald-500/20 flex items-center justify-between gap-4 hover:from-emerald-600 hover:to-teal-600 transition-all"
              >
                <div>
                  <p className="font-bold text-sm sm:text-base">
                    คลังภาพกิจกรรมโรงพยาบาลยางตลาด
                  </p>
                  <p className="text-xs text-emerald-50 mt-0.5">
                    ดูภาพกิจกรรมและโครงการย้อนหลังทั้งหมด
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <ArrowRight className="w-5 h-5" />
                </div>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
