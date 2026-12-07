import { Users, Stethoscope, ShieldCheck, HeartPulse } from "lucide-react";
import type { PostStats } from "@/types/hospital";

interface StatsBannerProps {
  totalVisits: number;
  counts: PostStats;
}

export default function StatsBanner({ totalVisits, counts }: StatsBannerProps) {
  const stats = [
    {
      label: "ผู้เข้าชมเว็บไซต์ (ครั้ง)",
      value: totalVisits,
      icon: Users,
      iconColor: "text-[#4CAF4F]",
      borderColor: "border-emerald-100",
    },
    {
      label: "ข่าวสารและบทความทั้งหมด",
      value: counts.total,
      icon: Stethoscope,
      iconColor: "text-teal-600",
      borderColor: "border-teal-100",
    },
    {
      label: "ประกาศจัดซื้อจัดจ้าง",
      value: counts.procurement,
      icon: ShieldCheck,
      iconColor: "text-emerald-600",
      borderColor: "border-emerald-100",
    },
    {
      label: "ประกาศรับสมัครงาน",
      value: counts.recruitment,
      icon: HeartPulse,
      iconColor: "text-cyan-600",
      borderColor: "border-cyan-100",
    },
  ];

  return (
    <section className="py-14 bg-gradient-to-r from-[#F5F7FA] via-emerald-50/45 to-[#F5F7FA] border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">
              สื่อสารโปร่งใส ทันสมัย <br />
              <span className="bg-gradient-to-r from-[#4CAF4F] to-teal-500 bg-clip-text text-transparent">
                เคียงข้างสุขภาพชุมชน
              </span>
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              สถิติการให้บริการข้อมูลข่าวสารและการเข้าถึงเว็บไซต์ของโรงพยาบาลยางตลาด
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-5 sm:gap-8">
            {stats.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-4">
                  <div
                    className={`p-3 rounded-xl bg-white ${item.iconColor} shadow-2xs border ${item.borderColor} shrink-0`}
                  >
                    <Icon className="w-7 h-7" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xl sm:text-2xl font-bold text-slate-800 truncate">
                      {item.value.toLocaleString("th-TH")}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {item.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
