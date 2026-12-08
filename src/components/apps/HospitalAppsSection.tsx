"use client";

import {
  Smartphone,
  CalendarCheck,
  ShieldCheck,
  Video,
  MessageCircle,
  FileSearch,
  Activity,
  ExternalLink,
  Sparkles,
  HeartPulse,
  Stethoscope,
  Globe,
} from "lucide-react";

export interface DynamicHospitalApp {
  id: string;
  name: string;
  tagline: string;
  description: string;
  href: string;
  badge: string;
  iconName: string;
  gradient: string;
  sortOrder?: number;
}

const ICON_MAP: Record<string, React.ElementType> = {
  Smartphone,
  CalendarCheck,
  ShieldCheck,
  Video,
  MessageCircle,
  FileSearch,
  Activity,
  HeartPulse,
  Stethoscope,
  Globe,
};

export default function HospitalAppsSection({
  apps = [],
}: {
  apps: DynamicHospitalApp[];
}) {
  if (apps.length === 0) return null;

  return (
    <section
      id="hospital-apps"
      className="py-16 lg:py-20 bg-gradient-to-b from-[#F5F7FA] via-emerald-50/35 to-white border-y border-slate-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-emerald-200/80 shadow-2xs text-xs font-medium text-[#4CAF4F] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Smart Hospital Digital Services</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">
            แอปพลิเคชันและบริการออนไลน์{" "}
            <span className="bg-gradient-to-r from-[#4CAF4F] to-teal-500 bg-clip-text text-transparent">
              โรงพยาบาลยางตลาด
            </span>
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            เชื่อมโยงบริการสุขภาพยุคดิจิทัล เข้าถึงง่าย สะดวก รวดเร็ว
            ผ่านสมาร์ทโฟนและเว็บไซต์
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {apps.map((app) => {
            const Icon = ICON_MAP[app.iconName] || Smartphone;
            const isExternal = app.href.startsWith("http");

            return (
              <a
                key={app.id}
                href={app.href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="group relative rounded-2xl bg-white p-6 border border-slate-200/75 shadow-sm hover:shadow-xl hover:border-emerald-200 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${app.gradient} text-white flex items-center justify-center shadow-lg shadow-emerald-500/15 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className="w-7 h-7" />
                    </div>

                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#F5F7FA] text-slate-600 border border-slate-200/70">
                      {app.badge}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-800 text-base group-hover:text-[#4CAF4F] transition-colors">
                    {app.name}
                  </h3>
                  <p className="text-xs font-medium text-teal-600 mt-0.5">
                    {app.tagline}
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                    {app.description}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#4CAF4F]">
                  <span>เข้าใช้งานบริการ</span>
                  <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
