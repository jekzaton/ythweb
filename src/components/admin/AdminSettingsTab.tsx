"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import {
  Save,
  UserCheck,
  Compass,
  Target,
  Award,
  Sparkles,
  Trash2,
  Plus,
  CheckCircle2,
  Loader2,
  Building2,
} from "lucide-react";
import { api, withBasePath } from "@/lib/axios";
import type { HospitalSettingsData } from "@/lib/default-site-data";
import MediaUploaderField from "./MediaUploaderField";

interface AdminSettingsTabProps {
  settings: HospitalSettingsData;
  onChange: (next: HospitalSettingsData) => void;
  onError: (err: unknown, fallback: string) => void;
  onUnauthorized: () => void;
}

export default function AdminSettingsTab({
  settings,
  onChange,
  onError,
  onUnauthorized,
}: AdminSettingsTabProps) {
  const [saving, setSaving] = useState(false);

  // เก็บ URL รูปที่บันทึกไว้ล่าสุดในฐานข้อมูล และไฟล์ชั่วคราวที่อัปโหลดในรอบนี้เพื่อทำความสะอาดไฟล์ขยะ
  const savedImageRef = useRef<string | null>(null);
  const [sessionUploadedUrls, setSessionUploadedUrls] = useState<string[]>([]);

  useEffect(() => {
    if (savedImageRef.current === null && settings) {
      savedImageRef.current = settings.directorImage || "";
    }
  }, [settings]);

  const cleanupTempUploads = (urlsToKeep: string[] = []) => {
    sessionUploadedUrls.forEach((url) => {
      if (url && !urlsToKeep.includes(url)) {
        api.delete("/upload", { params: { url } }).catch(() => {});
      }
    });
    setSessionUploadedUrls([]);
  };

  // จัดการเมื่ออัปโหลดรูปใหม่หรือกดลบรูปผู้อำนวยการ
  const handleDirectorImageChange = (nextUrl: string) => {
    const prevUrl = settings.directorImage || "";
    const committedUrl = savedImageRef.current || "";

    // หากมีรูปชั่วคราวที่เพิ่งอัปโหลดไปก่อนหน้าแล้วไม่ได้ใช้ ให้ลบทิ้งทันที
    if (
      prevUrl &&
      prevUrl !== nextUrl &&
      prevUrl !== committedUrl &&
      sessionUploadedUrls.includes(prevUrl)
    ) {
      api.delete("/upload", { params: { url: prevUrl } }).catch(() => {});
    }

    if (nextUrl && nextUrl !== committedUrl) {
      setSessionUploadedUrls((prev) =>
        prev.includes(nextUrl) ? prev : [...prev, nextUrl],
      );
    }

    onChange({ ...settings, directorImage: nextUrl });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const prevCommittedUrl = savedImageRef.current || "";
    const nextImageUrl = (settings.directorImage || "").trim();

    try {
      await api.put("/settings", {
        ...settings,
        directorImage: nextImageUrl,
      });

      // หากมีการเปลี่ยนรูปใหม่หรือลบรูปเดิมที่เคยบันทึกไว้ ให้ลบไฟล์รูปเก่าออกจากเซิร์ฟเวอร์
      if (prevCommittedUrl && prevCommittedUrl !== nextImageUrl) {
        api
          .delete("/upload", { params: { url: prevCommittedUrl } })
          .catch(() => {});
      }

      // ล้างไฟล์ชั่วคราวอื่นๆ ที่ไม่ได้ใช้ และอัปเดตค่าอ้างอิงล่าสุด
      cleanupTempUploads(nextImageUrl ? [nextImageUrl] : []);
      savedImageRef.current = nextImageUrl;

      toast.success(
        "บันทึกข้อมูลโรงพยาบาล ผู้อำนวยการ และวิสัยทัศน์เรียบร้อยแล้ว",
      );
    } catch (err) {
      onError(err, "ไม่สามารถบันทึกการตั้งค่าได้");
    } finally {
      setSaving(false);
    }
  };

  const handleAddCoreValue = () => {
    onChange({
      ...settings,
      coreValues: [
        ...settings.coreValues,
        { letter: "M", title: "ค่านิยมใหม่", en: "New Core Value" },
      ],
    });
  };

  const handleRemoveCoreValue = (indexToRemove: number) => {
    if (settings.coreValues.length <= 1) {
      toast.warning("ต้องมีค่านิยมองค์กรอย่างน้อย 1 รายการ");
      return;
    }
    onChange({
      ...settings,
      coreValues: settings.coreValues.filter((_, idx) => idx !== indexToRemove),
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* ==================== แถบหัวข้อและปุ่มบันทึกแบบ Sticky ==================== */}
      <div className="bg-white/95 backdrop-blur-md p-5 sm:px-7 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#4CAF4F] to-teal-500 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-800 leading-tight">
              ตั้งค่าข้อมูลโรงพยาบาล ผู้อำนวยการ และยุทธศาสตร์องค์กร
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              อัปเดตข้อมูลผู้บริหาร วิสัยทัศน์ พันธกิจ เข็มมุ่ง และค่านิยมองค์กร
              MOPH
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-emerald-500/20 transition shrink-0 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>
            {saving ? "กำลังบันทึกข้อมูล..." : "บันทึกการเปลี่ยนแปลงทั้งหมด"}
          </span>
        </button>
      </div>

      {/* ==================== ส่วนที่ 1: ผู้อำนวยการ & วิสัยทัศน์ (Bento 6 : 6) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* การ์ดซ้าย: ข้อมูลและรูปภาพผู้อำนวยการพร้อม Live Preview */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-[#F5F7FA] via-emerald-50/60 to-teal-50/50 border-b border-slate-100 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4CAF4F] to-teal-500 text-white flex items-center justify-center shadow-2xs">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                ข้อมูลผู้อำนวยการโรงพยาบาล
              </h3>
              <p className="text-[11px] text-slate-400">
                อัปโหลดภาพถ่ายผู้บริหาร พร้อมแสดงตัวอย่างการ์ดจริงทันที
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* กล่องพรีวิวการ์ดผู้อำนวยการแบบสด */}
            <div className="rounded-2xl bg-gradient-to-br from-[#F5F7FA] via-emerald-50/40 to-teal-50/40 border border-slate-200/80 p-4">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                ตัวอย่างการแสดงผลผู้บริหารบนหน้าเว็บไซต์
              </span>

              <div className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-2xs flex items-center gap-4">
                <div className="relative w-18 h-22 rounded-2xl overflow-hidden bg-slate-100 border border-emerald-200/70 shrink-0 flex items-center justify-center">
                  {settings.directorImage ? (
                    <Image
                      src={withBasePath(settings.directorImage)}
                      alt={settings.directorName || "ผู้อำนวยการโรงพยาบาล"}
                      fill
                      unoptimized
                      sizes="72px"
                      className="object-cover object-top"
                    />
                  ) : (
                    <UserCheck className="w-7 h-7 text-slate-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#4CAF4F] border border-emerald-200/70 text-[10px] font-bold">
                    <Sparkles className="w-2.5 h-2.5" />
                    ผู้บริหารโรงพยาบาล
                  </span>
                  <h4 className="font-bold text-slate-800 text-sm sm:text-base truncate">
                    {settings.directorName || "ระบุชื่อ-นามสกุล ผู้อำนวยการ"}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {settings.directorPosition || "ผู้อำนวยการโรงพยาบาลยางตลาด"}
                  </p>
                </div>
              </div>
            </div>

            {/* ฟอร์มกรอกชื่อ-ตำแหน่ง */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  ชื่อ-นามสกุล ผู้อำนวยการ
                </label>
                <input
                  type="text"
                  placeholder="เช่น นพ.สมชาย ใจดี"
                  value={settings.directorName}
                  onChange={(e) =>
                    onChange({ ...settings, directorName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  ตำแหน่ง
                </label>
                <input
                  type="text"
                  placeholder="ผู้อำนวยการโรงพยาบาลยางตลาด"
                  value={settings.directorPosition}
                  onChange={(e) =>
                    onChange({ ...settings, directorPosition: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>
            </div>

            {/* อัปโหลด แก้ไข และลบรูปภาพผู้อำนวยการ */}
            <div className="space-y-2.5">
              <MediaUploaderField
                label="รูปภาพผู้อำนวยการ (แนะนำภาพแนวตั้ง 3:4 หรือสี่เหลี่ยมจัตุรัส)"
                mode="IMAGE"
                value={settings.directorImage}
                onChange={handleDirectorImageChange}
                onUnauthorized={onUnauthorized}
              />

              {settings.directorImage && (
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50/70 border border-rose-200/70">
                  <span className="text-[11px] text-slate-600 truncate">
                    เมื่อเปลี่ยนหรือลบรูป
                    ไฟล์เก่าจะถูกลบออกจากเซิร์ฟเวอร์อัตโนมัติ
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      handleDirectorImageChange("");
                      toast.info(
                        "นำรูปผู้อำนวยการออกแล้ว (กดบันทึกการเปลี่ยนแปลงเพื่อยืนยัน)",
                      );
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold shrink-0 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>ลบรูปภาพ</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* การ์ดขวา: วิสัยทัศน์ & เป้าหมายร่วม */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-[#F5F7FA] via-teal-50/60 to-cyan-50/50 border-b border-slate-100 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white flex items-center justify-center shadow-2xs">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                วิสัยทัศน์ (Vision) & เป้าหมายร่วม
              </h3>
              <p className="text-[11px] text-slate-400">
                ทิศทางการพัฒนาและเป้าหมายหลักของโรงพยาบาลยางตลาด
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="rounded-2xl bg-emerald-50/50 border border-emerald-200/70 p-4 space-y-2">
              <label className="block text-xs font-bold text-[#4CAF4F]">
                วิสัยทัศน์องค์กร (Vision)
              </label>
              <textarea
                rows={4}
                placeholder="ระบุวิสัยทัศน์ของโรงพยาบาล..."
                value={settings.vision}
                onChange={(e) =>
                  onChange({ ...settings, vision: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200/80 text-sm leading-relaxed focus:ring-2 focus:ring-emerald-400 outline-none transition"
              />
            </div>

            <div className="rounded-2xl bg-teal-50/50 border border-teal-200/70 p-4 space-y-2">
              <label className="block text-xs font-bold text-teal-700">
                เป้าหมายร่วม (Shared Goal)
              </label>
              <textarea
                rows={4}
                placeholder="ระบุเป้าหมายร่วมของบุคลากรและองค์กร..."
                value={settings.sharedGoal}
                onChange={(e) =>
                  onChange({ ...settings, sharedGoal: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-teal-200/80 text-sm leading-relaxed focus:ring-2 focus:ring-teal-400 outline-none transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ==================== ส่วนที่ 2: พันธกิจ & เข็มมุ่งสำคัญ (Bento 6 : 6) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* การ์ดซ้าย: พันธกิจ (Mission) */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-[#F5F7FA] via-emerald-50/60 to-white border-b border-slate-100 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 text-white flex items-center justify-center shadow-2xs">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                พันธกิจองค์กร (Mission)
              </h3>
              <p className="text-[11px] text-slate-400">
                ภารกิจหลักและขอบเขตการให้บริการด้านสาธารณสุข
              </p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                หัวข้อพันธกิจหลัก (ข้อ 1)
              </label>
              <input
                type="text"
                value={settings.missionPrimaryTitle}
                onChange={(e) =>
                  onChange({ ...settings, missionPrimaryTitle: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-600">
                  รายละเอียด 5 ด้านบริการ (ขึ้นบรรทัดใหม่เพื่อแยกข้อ)
                </label>
                <span className="text-[11px] font-semibold text-[#4CAF4F] tabular-nums">
                  {settings.missionFiveAreas.length} ข้อ
                </span>
              </div>
              <textarea
                rows={5}
                value={settings.missionFiveAreas.join("\n")}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    missionFiveAreas: e.target.value
                      .split("\n")
                      .filter((line) => line.trim() !== ""),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm leading-relaxed focus:ring-2 focus:ring-emerald-400 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                หัวข้อพันธกิจรอง (ข้อ 2)
              </label>
              <input
                type="text"
                value={settings.missionSecondaryTitle}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    missionSecondaryTitle: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
              />
            </div>
          </div>
        </div>

        {/* การ์ดขวา: เข็มมุ่งสำคัญ (Strategic Focus) */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-[#F5F7FA] via-amber-50/60 to-white border-b border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-2xs">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                  เข็มมุ่งสำคัญประจำปีงบประมาณ
                </h3>
                <p className="text-[11px] text-slate-400">
                  ประเด็นเร่งด่วนในการพัฒนาคุณภาพโรงพยาบาล
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500">พ.ศ.</span>
              <input
                type="text"
                value={settings.strategicYear}
                onChange={(e) =>
                  onChange({ ...settings, strategicYear: e.target.value })
                }
                className="w-20 px-2.5 py-1.5 rounded-xl bg-white border border-amber-200 text-xs text-center font-bold text-amber-700 tabular-nums focus:ring-2 focus:ring-amber-400 outline-none"
              />
            </div>
          </div>

          <div className="p-6 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-600">
                รายการเข็มมุ่งสำคัญ (บรรทัดละ 1 ข้อ)
              </label>
              <span className="text-[11px] font-semibold text-amber-600 tabular-nums">
                {settings.strategicFocus.length} รายการ
              </span>
            </div>

            <textarea
              rows={9}
              value={settings.strategicFocus.join("\n")}
              onChange={(e) =>
                onChange({
                  ...settings,
                  strategicFocus: e.target.value
                    .split("\n")
                    .filter((line) => line.trim() !== ""),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm leading-relaxed focus:ring-2 focus:ring-amber-400 outline-none transition"
            />
          </div>
        </div>
      </div>

      {/* ==================== ส่วนที่ 3: ค่านิยมองค์กร (MOPH Core Values) ==================== */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-[#F5F7FA] via-cyan-50/60 to-teal-50/40 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-teal-500 text-white flex items-center justify-center shadow-2xs">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                ค่านิยมองค์กร (MOPH Core Values)
              </h3>
              <p className="text-[11px] text-slate-400">
                กำหนดตัวอักษรย่อ ความหมายภาษาไทย และคำแปลภาษาอังกฤษ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddCoreValue}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#4CAF4F] border border-emerald-200/80 text-xs font-bold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>เพิ่มค่านิยม</span>
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {settings.coreValues.map((cv, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-2xl bg-[#F5F7FA]/80 border border-slate-200/80 flex items-center gap-2.5"
            >
              <input
                type="text"
                maxLength={3}
                value={cv.letter}
                onChange={(e) => {
                  const next = [...settings.coreValues];
                  next[idx] = { ...cv, letter: e.target.value };
                  onChange({ ...settings, coreValues: next });
                }}
                aria-label="ตัวอักษรย่อ"
                className="w-12 h-11 rounded-xl bg-gradient-to-br from-[#4CAF4F] to-teal-500 text-white text-base font-extrabold text-center shadow-2xs outline-none shrink-0"
              />

              <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="ความหมายภาษาไทย"
                  value={cv.title}
                  onChange={(e) => {
                    const next = [...settings.coreValues];
                    next[idx] = { ...cv, title: e.target.value };
                    onChange({ ...settings, coreValues: next });
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-400 outline-none"
                />
                <input
                  type="text"
                  placeholder="English Meaning"
                  value={cv.en}
                  onChange={(e) => {
                    const next = [...settings.coreValues];
                    next[idx] = { ...cv, en: e.target.value };
                    onChange({ ...settings, coreValues: next });
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-500 focus:ring-2 focus:ring-emerald-400 outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => handleRemoveCoreValue(idx)}
                title="ลบค่านิยมข้อนี้"
                className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 transition shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
