"use client";

import { useState } from "react";
import {
  Award,
  Target,
  Compass,
  HeartHandshake,
  CheckCircle2,
  Sparkles,
  UserCheck,
  ShieldAlert,
} from "lucide-react";
import {
  DEFAULT_HOSPITAL_SETTINGS,
  type HospitalSettingsData,
} from "@/lib/default-site-data";
import Image from "next/image";

const VALUE_GRADIENTS = [
  "from-[#4CAF4F] to-emerald-500",
  "from-emerald-500 to-teal-500",
  "from-teal-500 to-cyan-500",
  "from-cyan-600 to-teal-600",
];

export default function DirectorVisionSection({
  settings = DEFAULT_HOSPITAL_SETTINGS,
}: {
  settings?: HospitalSettingsData;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="about-hospital"
      className="relative py-16 lg:py-24 bg-gradient-to-b from-white via-[#F5F7FA] to-white overflow-hidden"
    >
      <div className="pointer-events-none absolute top-16 -left-24 w-96 h-96 rounded-full bg-emerald-100/45 blur-3xl" />
      <div className="pointer-events-none absolute bottom-16 -right-24 w-96 h-96 rounded-full bg-teal-100/45 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-xs font-medium text-[#4CAF4F] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>วิสัยทัศน์และยุทธศาสตร์องค์กร</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">
            มุ่งมั่นพัฒนาสู่ความเป็นเลิศ{" "}
            <span className="bg-gradient-to-r from-[#4CAF4F] to-teal-500 bg-clip-text text-transparent">
              {settings.hospitalName}
            </span>
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            บริหารงานด้วยหลักธรรมาภิบาล
            เพื่อคุณภาพชีวิตและสุขภาพที่ดีของประชาชนชาวจังหวัดกาฬสินธุ์
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* การ์ดผู้อำนวยการ + เป้าหมายร่วม */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-200/60 overflow-hidden">
              <div className="h-28 bg-gradient-to-r from-[#4CAF4F] via-emerald-500 to-teal-500 relative">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_60%)]" />
              </div>

              <div className="px-6 pb-7 text-center -mt-16 relative">
                <div className="relative w-36 h-44 mx-auto rounded-2xl p-1.5 bg-white shadow-lg border border-emerald-100 overflow-hidden">
                  {!imgError && settings.directorImage ? (
                    <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-100">
                      <Image
                        src={settings.directorImage}
                        alt={settings.directorName}
                        fill
                        unoptimized
                        sizes="144px"
                        onError={() => setImgError(true)}
                        className="object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-full rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 flex flex-col items-center justify-center text-[#4CAF4F] p-2">
                      <UserCheck className="w-12 h-12 mb-1 opacity-80" />
                      <span className="text-[10px] text-slate-400">
                        อัปโหลดรูปผู้อำนวยการได้ในหน้า Admin
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <span className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#4CAF4F] border border-emerald-200/70 mb-2">
                    ผู้อำนวยการโรงพยาบาล
                  </span>
                  <h3 className="text-xl font-bold text-slate-800">
                    {settings.directorName}
                  </h3>
                  <p className="text-sm font-medium text-slate-500 mt-0.5">
                    {settings.directorPosition}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {settings.directorAffiliation}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100 text-left">
                  <div className="rounded-2xl bg-gradient-to-br from-emerald-50/90 via-teal-50/80 to-cyan-50/70 p-4 border border-emerald-200/60">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#4CAF4F] uppercase tracking-wider mb-1.5">
                      <HeartHandshake className="w-4 h-4" />
                      <span>เป้าหมายร่วม (Shared Goal)</span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-slate-800 leading-relaxed">
                      “{settings.sharedGoal}”
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* วิสัยทัศน์ + ค่านิยม + พันธกิจ + เข็มมุ่ง */}
          <div className="lg:col-span-8 space-y-6">
            <div className="relative rounded-3xl bg-gradient-to-r from-[#4CAF4F] via-emerald-500 to-teal-500 p-6 sm:p-8 text-white shadow-lg shadow-emerald-500/20 overflow-hidden">
              <div className="pointer-events-none absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-white/10 blur-xl" />
              <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-13 h-13 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
                  <Target className="w-7 h-7 text-white" />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                    วิสัยทัศน์ (Vision)
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold mt-1 leading-snug">
                    “{settings.vision}”
                  </h3>
                </div>
              </div>
            </div>

            {/* ค่านิยมองค์กร MOPH */}
            <div className="rounded-3xl bg-white p-6 border border-slate-100 shadow-md shadow-slate-200/50">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="p-2 rounded-xl bg-emerald-50 text-[#4CAF4F]">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base sm:text-lg">
                    ค่านิยมองค์กร (MOPH)
                  </h3>
                  <p className="text-xs text-slate-400">
                    วัฒนธรรมการทำงานร่วมกันของบุคลากร{settings.hospitalName}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {settings.coreValues.map((item, idx) => (
                  <div
                    key={`${item.letter}-${idx}`}
                    className="group rounded-2xl bg-[#F5F7FA] hover:bg-white p-4 border border-slate-100 hover:border-emerald-200 hover:shadow-md transition-all"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${
                        VALUE_GRADIENTS[idx % VALUE_GRADIENTS.length]
                      } text-white font-extrabold text-lg flex items-center justify-center shadow-xs mb-3 group-hover:scale-105 transition-transform`}
                    >
                      {item.letter}
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {item.en}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* พันธกิจ & เข็มมุ่ง */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white p-6 border border-slate-100 shadow-md shadow-slate-200/50">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
                    <Compass className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-slate-800 text-base sm:text-lg">
                    พันธกิจ (Mission)
                  </h3>
                </div>

                <div className="space-y-3 text-sm text-slate-600">
                  <div className="p-3.5 rounded-2xl bg-[#F5F7FA] border border-slate-100">
                    <p className="font-semibold text-slate-800 mb-2">
                      {settings.missionPrimaryTitle}
                    </p>
                    <ul className="space-y-1.5 pl-1">
                      {settings.missionFiveAreas.map((area, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-2 text-xs text-slate-600"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#4CAF4F] shrink-0" />
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {settings.missionSecondaryTitle && (
                    <div className="p-3.5 rounded-2xl bg-[#F5F7FA] border border-slate-100">
                      <p className="font-semibold text-slate-800">
                        {settings.missionSecondaryTitle}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 border border-slate-100 shadow-md shadow-slate-200/50">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-base sm:text-lg">
                      เข็มมุ่งสำคัญ ({settings.strategicYear})
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      จุดเน้นคุณภาพและความปลอดภัยผู้ป่วย
                    </p>
                  </div>
                </div>

                <ul className="space-y-3">
                  {settings.strategicFocus.map((focus, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#F5F7FA] border border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#4CAF4F] shrink-0 mt-0.5" />
                      <span>{focus}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
