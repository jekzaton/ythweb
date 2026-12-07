"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  Camera,
  Eye,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { api, withBasePath } from "@/lib/axios";
import type { HospitalActivityItem } from "@/components/activities/HospitalActivitiesSection";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1000&q=80";

export default function AllActivitiesPage() {
  const [activities, setActivities] = useState<HospitalActivityItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api
      .get<HospitalActivityItem[]>("/activities", {
        params: search.trim() ? { q: search.trim() } : {},
      })
      .then((res) => {
        if (isMounted) {
          setActivities(Array.isArray(res.data) ? res.data : []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [search]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-slate-700">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <Link
              href="/#hospital-activities"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4CAF4F] hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> กลับหน้าหลัก
            </Link>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#4CAF4F]" />
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
                คลังภาพกิจกรรมโรงพยาบาลยางตลาด
              </h1>
            </div>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setLoading(true);
                setSearch(e.target.value);
              }}
              placeholder="ค้นหากิจกรรม สถานที่..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-80 rounded-3xl bg-white animate-pulse"
              />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="rounded-3xl bg-white p-16 text-center border border-slate-200/80">
            <p className="text-sm text-slate-500">ไม่พบรายการกิจกรรม</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {activities.map((act) => (
              <Link
                key={act.id}
                href={`/activities/${act.id}`}
                className="group rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:border-emerald-300 transition-all flex flex-col justify-between"
              >
                <div className="relative h-56 w-full bg-slate-100 overflow-hidden">
                  <Image
                    src={withBasePath(
                      act.coverImage || act.images[0]?.imageUrl || FALLBACK_IMG,
                    )}
                    alt={act.title}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 text-white text-xs font-semibold backdrop-blur-xs">
                    <Camera className="w-3.5 h-3.5" />
                    {Math.max(1, act.images.length)} ภาพ
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#4CAF4F]" />
                        {new Date(act.activityDate).toLocaleDateString(
                          "th-TH",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {act.viewCount}
                      </span>
                    </div>

                    <h2 className="font-bold text-slate-800 text-base line-clamp-2 group-hover:text-[#4CAF4F] transition-colors">
                      {act.title}
                    </h2>

                    {act.location && (
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                        <span className="truncate">{act.location}</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 text-xs font-semibold text-[#4CAF4F]">
                    เปิดดูอัลบั้มภาพ →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer totalVisits={0} />
    </div>
  );
}
