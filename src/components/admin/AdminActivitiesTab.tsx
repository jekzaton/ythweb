"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import {
  Camera,
  Upload,
  Trash2,
  Pencil,
  Star,
  Loader2,
  Calendar,
  MapPin,
  Pin,
  Search,
  Sparkles,
  FileText,
  Images,
  X,
  CheckCircle2,
  Eye,
} from "lucide-react";
import { api, withBasePath } from "@/lib/axios";
import AdminPagination from "./AdminPagination";
import type { HospitalActivityItem } from "@/components/activities/HospitalActivitiesSection";

interface AdminActivitiesTabProps {
  activities: HospitalActivityItem[];
  onRefresh: () => void;
  onError: (err: unknown, fallback: string) => void;
  onUnauthorized: () => void;
}

interface DraftImage {
  imageUrl: string;
  caption: string;
}

export default function AdminActivitiesTab({
  activities,
  onRefresh,
  onError,
  onUnauthorized,
}: AdminActivitiesTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [location, setLocation] = useState("");
  const [activityDate, setActivityDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [coverImage, setCoverImage] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [images, setImages] = useState<DraftImage[]>([]);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [sessionUploadedUrls, setSessionUploadedUrls] = useState<string[]>([]);

  // ตัวกรอง ค้นหา จำนวนต่อหน้า และหน้าปัจจุบัน
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const listTopRef = useRef<HTMLDivElement | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSummary("");
    setContent("");
    setLocation("");
    setActivityDate(new Date().toISOString().slice(0, 10));
    setCoverImage("");
    setIsFeatured(false);
    setImages([]);
    setSessionUploadedUrls([]);
  };

  const handleMultiImageUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setUploadingCount(files.length);

    const uploadedBatch: DraftImage[] = [];
    const newTempUrls: string[] = [];

    for (const file of files) {
      try {
        const fd = new FormData();
        fd.append("file", file);
        const { data } = await api.post<{ url: string }>("/upload", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (data?.url) {
          uploadedBatch.push({ imageUrl: data.url, caption: "" });
          newTempUrls.push(data.url);
        }
      } catch (err) {
        const axiosErr = err as { response?: { status?: number } };
        if (axiosErr?.response?.status === 401) {
          onUnauthorized();
          setUploadingCount(0);
          return;
        }
        toast.error(`อัปโหลดไฟล์ "${file.name}" ไม่สำเร็จ`);
      }
    }

    if (uploadedBatch.length > 0) {
      setSessionUploadedUrls((prev) => [...prev, ...newTempUrls]);
      setImages((prev) => {
        const merged = [...prev, ...uploadedBatch];
        if (!coverImage && merged[0]) {
          setCoverImage(merged[0].imageUrl);
        }
        return merged;
      });
      toast.success(
        `อัปโหลดรูปภาพเพิ่ม ${uploadedBatch.length} รูปเรียบร้อยแล้ว`,
      );
    }

    setUploadingCount(0);
  };

  const handleRemoveImage = async (indexToRemove: number) => {
    const target = images[indexToRemove];
    if (!target) return;

    if (sessionUploadedUrls.includes(target.imageUrl)) {
      api
        .delete("/upload", { params: { url: target.imageUrl } })
        .catch(() => {});
    }

    const nextImages = images.filter((_, idx) => idx !== indexToRemove);
    setImages(nextImages);

    if (coverImage === target.imageUrl) {
      setCoverImage(nextImages[0]?.imageUrl || "");
    }
  };

  const handleToggleFeatured = async (act: HospitalActivityItem) => {
    try {
      const nextState = !act.isFeatured;
      await api.patch(`/activities/${act.id}`, { isFeatured: nextState });
      toast.success(
        nextState
          ? "ปักหมุดกิจกรรมขึ้นสไลด์โชว์หน้าแรกแล้ว"
          : "นำออกจากรายการปักหมุดสไลด์แล้ว",
      );
      onRefresh();
    } catch (err) {
      onError(err, "อัปเดตสถานะปักหมุดไม่สำเร็จ");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title,
        summary,
        content,
        location,
        activityDate,
        isFeatured,
        coverImage: coverImage || images[0]?.imageUrl || "",
        images: images.map((img, idx) => ({
          imageUrl: img.imageUrl,
          caption: img.caption,
          sortOrder: idx + 1,
        })),
      };

      if (editingId) {
        await api.put(`/activities/${editingId}`, payload);
        toast.success("บันทึกการแก้ไขกิจกรรมและอัลบั้มภาพเรียบร้อยแล้ว");
      } else {
        await api.post("/activities", payload);
        toast.success("เพิ่มกิจกรรมและอัลบั้มภาพเรียบร้อยแล้ว");
        setCurrentPage(1);
      }

      resetForm();
      onRefresh();
    } catch (err) {
      onError(err, "ไม่สามารถบันทึกข้อมูลกิจกรรมได้");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSelect = (act: HospitalActivityItem) => {
    setEditingId(act.id);
    setTitle(act.title);
    setSummary(act.summary || "");
    setContent(act.content);
    setLocation(act.location || "");
    setIsFeatured(Boolean(act.isFeatured));
    setActivityDate(
      act.activityDate
        ? new Date(act.activityDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
    );

    const existingList: DraftImage[] = act.images.map((img) => ({
      imageUrl: img.imageUrl,
      caption: img.caption || "",
    }));

    if (
      act.coverImage &&
      !existingList.some((item) => item.imageUrl === act.coverImage)
    ) {
      existingList.unshift({ imageUrl: act.coverImage, caption: "" });
    }

    setImages(existingList);
    setCoverImage(act.coverImage || existingList[0]?.imageUrl || "");
    setSessionUploadedUrls([]);

    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDeleteActivity = async (id: string) => {
    if (
      !confirm(
        "ยืนยันการลบกิจกรรมนี้? (รูปภาพทั้งหมดในอัลบั้มจะถูกลบออกจากเซิร์ฟเวอร์ด้วย)",
      )
    ) {
      return;
    }

    try {
      await api.delete(`/activities/${id}`);
      if (editingId === id) resetForm();
      toast.success("ลบกิจกรรมและรูปภาพทั้งหมดในอัลบั้มเรียบร้อยแล้ว");
      onRefresh();
    } catch (err) {
      onError(err, "ลบกิจกรรมไม่สำเร็จ");
    }
  };

  // สถิติภาพรวม
  const featuredCount = activities.filter((a) => a.isFeatured).length;
  const totalPhotosCount = activities.reduce(
    (sum, a) => sum + Math.max(1, a.images.length),
    0,
  );
  const totalViewsCount = activities.reduce(
    (sum, a) => sum + (a.viewCount ?? 0),
    0,
  );

  // กรองรายการกิจกรรม + คำนวณ Pagination
  const filteredActivities = activities.filter((act) => {
    const matchFeat = !onlyFeatured || Boolean(act.isFeatured);
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      act.title.toLowerCase().includes(q) ||
      (act.location && act.location.toLowerCase().includes(q)) ||
      (act.summary && act.summary.toLowerCase().includes(q)) ||
      act.content.toLowerCase().includes(q);
    return matchFeat && matchSearch;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredActivities.length / pageSize),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedActivities = filteredActivities.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      {/* แถบสถิติภาพรวมกิจกรรม */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => {
            setOnlyFeatured(false);
            setCurrentPage(1);
          }}
          className={`group rounded-2xl p-3.5 text-left border transition-all cursor-pointer ${
            !onlyFeatured
              ? "bg-white border-emerald-400 shadow-md shadow-emerald-500/10 ring-1 ring-emerald-400/40"
              : "bg-white/85 hover:bg-white border-slate-200/80 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 group-hover:text-slate-700">
              กิจกรรมทั้งหมด
            </span>
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#4CAF4F] to-teal-500" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-800 tabular-nums">
            {activities.length}{" "}
            <span className="text-[11px] font-normal text-slate-400">
              โครงการ
            </span>
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setOnlyFeatured((prev) => !prev);
            setCurrentPage(1);
          }}
          className={`group rounded-2xl p-3.5 text-left border transition-all cursor-pointer ${
            onlyFeatured
              ? "bg-white border-amber-400 shadow-md shadow-amber-500/10 ring-1 ring-amber-400/40"
              : "bg-white/85 hover:bg-white border-slate-200/80 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 group-hover:text-slate-700">
              ปักหมุดสไลด์หน้าแรก
            </span>
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-800 tabular-nums">
            {featuredCount}{" "}
            <span className="text-[11px] font-normal text-slate-400">
              รายการ
            </span>
          </p>
        </button>

        <div className="rounded-2xl p-3.5 bg-white/85 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              รูปภาพในคลังรวม
            </span>
            <Images className="w-3.5 h-3.5 text-teal-500" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-800 tabular-nums">
            {totalPhotosCount.toLocaleString("th-TH")}{" "}
            <span className="text-[11px] font-normal text-slate-400">ภาพ</span>
          </p>
        </div>

        <div className="rounded-2xl p-3.5 bg-white/85 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              ยอดเข้าชมกิจกรรมรวม
            </span>
            <Eye className="w-3.5 h-3.5 text-[#4CAF4F]" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-800 tabular-nums">
            {totalViewsCount.toLocaleString("th-TH")}{" "}
            <span className="text-[11px] font-normal text-slate-400">
              ครั้ง
            </span>
          </p>
        </div>
      </div>

      {/* พื้นที่ทำงานหลัก 2 คอลัมน์ (5 : 7) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* คอลัมน์ซ้าย: ฟอร์มสร้าง / แก้ไขกิจกรรมและอัลบั้มภาพ */}
        <div
          ref={formCardRef}
          className="lg:col-span-5 lg:sticky lg:top-22 rounded-3xl bg-white border border-slate-200/80 shadow-sm overflow-hidden"
        >
          <div
            className={`px-6 py-4 flex items-center justify-between gap-3 border-b ${
              editingId
                ? "bg-gradient-to-r from-amber-50 via-orange-50/70 to-white border-amber-200/70"
                : "bg-gradient-to-r from-[#F5F7FA] via-emerald-50/60 to-teal-50/50 border-slate-100"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-2xs ${
                  editingId
                    ? "bg-gradient-to-br from-amber-500 to-orange-500"
                    : "bg-gradient-to-br from-[#4CAF4F] to-teal-500"
                }`}
              >
                {editingId ? (
                  <Pencil className="w-4 h-4" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </div>
              <div>
                <h2 className="font-bold text-slate-800 text-sm sm:text-base leading-tight">
                  {editingId
                    ? "แก้ไขกิจกรรมและอัลบั้มภาพ"
                    : "เพิ่มกิจกรรมและอัลบั้มภาพใหม่"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {editingId
                    ? "แก้ไขรายละเอียด เพิ่มหรือลบรูปภาพในอัลบั้ม"
                    : "อัปโหลดภาพบรรยากาศกิจกรรมได้ทีละหลายรูปพร้อมกัน"}
                </p>
              </div>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                title="ยกเลิกการแก้ไข"
                className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-500 border border-slate-200 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-5">
            <div className="space-y-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <FileText className="w-3.5 h-3.5 text-[#4CAF4F]" />
                <span>ข้อมูลกิจกรรมและสถานที่</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  ชื่อกิจกรรม / โครงการ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น โครงการหน่วยแพทย์เคลื่อนที่ พอ.สว. ออกให้บริการประชาชน"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    วันที่จัดกิจกรรม
                  </label>
                  <input
                    type="date"
                    value={activityDate}
                    onChange={(e) => setActivityDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    สถานที่จัดกิจกรรม
                  </label>
                  <input
                    type="text"
                    placeholder="เช่น หอประชุมอำเภอยางตลาด"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  คำโปรยสรุปสั้นๆ (Summary)
                </label>
                <input
                  type="text"
                  placeholder="สรุปสาระสำคัญของกิจกรรมสำหรับแสดงบนการ์ด..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  รายละเอียดกิจกรรม <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="บรรยายรายละเอียดการจัดกิจกรรม วัตถุประสงค์ และผู้เข้าร่วม..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm leading-relaxed focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <Images className="w-3.5 h-3.5 text-teal-500" />
                  <span>อัลบั้มรูปภาพ ({images.length} รูป)</span>
                </div>
                <span className="text-[11px] text-slate-400">
                  กดรูปดาวเพื่อตั้งเป็นภาพปก
                </span>
              </div>

              <label
                className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed border-emerald-300 bg-gradient-to-b from-emerald-50/50 to-teal-50/30 hover:from-emerald-50 hover:to-teal-50/60 text-center cursor-pointer transition ${
                  uploadingCount > 0 ? "opacity-60 pointer-events-none" : ""
                }`}
              >
                {uploadingCount > 0 ? (
                  <>
                    <Loader2 className="w-7 h-7 text-[#4CAF4F] animate-spin mb-1.5" />
                    <span className="text-xs font-semibold text-[#4CAF4F]">
                      กำลังอัปโหลดรูปภาพ {uploadingCount} ไฟล์...
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-2xl bg-white shadow-2xs border border-emerald-100 flex items-center justify-center text-[#4CAF4F] mb-2">
                      <Upload className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-700">
                      คลิกเพื่อเลือกรูปภาพกิจกรรม (เลือกพร้อมกันได้หลายรูป)
                    </span>
                    <span className="text-[11px] text-slate-400 mt-0.5">
                      รองรับ JPG, PNG, WEBP • สูงสุด 15MB ต่อภาพ
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    handleMultiImageUpload(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>

              {images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto p-1">
                  {images.map((img, idx) => {
                    const isCover = coverImage === img.imageUrl;
                    return (
                      <div
                        key={`${img.imageUrl}-${idx}`}
                        className={`group relative rounded-2xl overflow-hidden border bg-[#F5F7FA] transition ${
                          isCover
                            ? "border-[#4CAF4F] ring-2 ring-[#4CAF4F]/35 shadow-xs"
                            : "border-slate-200/80"
                        }`}
                      >
                        <div className="relative aspect-[4/3] w-full bg-white">
                          <Image
                            src={withBasePath(img.imageUrl)}
                            alt={`รูปที่ ${idx + 1}`}
                            fill
                            unoptimized
                            sizes="160px"
                            className="object-cover"
                          />

                          {isCover && (
                            <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-[#4CAF4F] text-white text-[10px] font-bold shadow-2xs">
                              ภาพปก
                            </span>
                          )}

                          <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                            {!isCover && (
                              <button
                                type="button"
                                onClick={() => setCoverImage(img.imageUrl)}
                                title="ตั้งเป็นภาพหน้าปก"
                                className="p-1.5 rounded-lg bg-white/95 hover:bg-amber-50 text-amber-500 shadow-xs transition cursor-pointer"
                              >
                                <Star className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              title="ลบรูปภาพนี้"
                              className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <input
                          type="text"
                          placeholder="คำบรรยายภาพ..."
                          value={img.caption}
                          onChange={(e) => {
                            const next = [...images];
                            next[idx] = { ...img, caption: e.target.value };
                            setImages(next);
                          }}
                          className="w-full px-2.5 py-1.5 text-[11px] bg-white border-t border-slate-100 outline-none focus:bg-emerald-50/30"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <label
              className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition cursor-pointer ${
                isFeatured
                  ? "bg-emerald-50/80 border-emerald-300"
                  : "bg-[#F5F7FA] border-slate-200/80 hover:border-emerald-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sparkles
                  className={`w-4 h-4 shrink-0 ${
                    isFeatured ? "text-[#4CAF4F]" : "text-slate-400"
                  }`}
                />
                <div>
                  <span className="block text-xs font-bold text-slate-700">
                    ปักหมุดแสดงบนสไลด์หน้าแรก
                  </span>
                  <span className="block text-[11px] text-slate-500">
                    นำกิจกรรมนี้ไปแสดงบน Hero Slideshow
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#4CAF4F] rounded cursor-pointer"
              />
            </label>

            <div className="flex gap-2.5 pt-1">
              <button
                type="submit"
                disabled={submitting || uploadingCount > 0}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-emerald-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {submitting
                    ? "กำลังบันทึก..."
                    : editingId
                      ? "บันทึกการแก้ไขกิจกรรม"
                      : "เผยแพร่กิจกรรม"}
                </span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition cursor-pointer"
                >
                  ยกเลิก
                </button>
              )}
            </div>
          </form>
        </div>

        {/* คอลัมน์ขวา: รายการกิจกรรมทั้งหมดพร้อม Pagination */}
        <div ref={listTopRef} className="lg:col-span-7 space-y-4 scroll-mt-22">
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-800 text-base">
                  รายการกิจกรรมและโครงการ ({filteredActivities.length})
                </h2>
                <p className="text-xs text-slate-400">
                  กดไอคอนหมุดเพื่อโชว์บนสไลด์หน้าแรก
                  หรือกดดินสอเพื่อแก้ไขอัลบั้มภาพ
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="ค้นหากิจกรรม สถานที่..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setOnlyFeatured(false);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  !onlyFeatured
                    ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-2xs"
                    : "bg-[#F5F7FA] text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F]"
                }`}
              >
                ทั้งหมด ({activities.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setOnlyFeatured(true);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  onlyFeatured
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-2xs"
                    : "bg-[#F5F7FA] text-slate-600 hover:bg-amber-50 hover:text-amber-700"
                }`}
              >
                ปักหมุดสไลด์หน้าแรก ({featuredCount})
              </button>
            </div>
          </div>

          {paginatedActivities.length === 0 ? (
            <div className="bg-white p-14 rounded-3xl border border-slate-200/80 text-center space-y-2">
              <Camera className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                ไม่พบรายการกิจกรรมที่ค้นหา
              </p>
              <p className="text-xs text-slate-400">
                สามารถเพิ่มกิจกรรมใหม่พร้อมอัลบั้มภาพได้จากแบบฟอร์มด้านซ้าย
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedActivities.map((act) => {
                const isBeingEdited = editingId === act.id;
                const photoCount = Math.max(1, act.images.length);
                const thumbUrl =
                  act.coverImage || act.images[0]?.imageUrl || "";

                return (
                  <div
                    key={act.id}
                    className={`group bg-white p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                      isBeingEdited
                        ? "border-amber-400 ring-2 ring-amber-400/25 shadow-md"
                        : "border-slate-200/80 hover:border-emerald-300 shadow-2xs hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="relative w-24 h-18 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0">
                        {thumbUrl ? (
                          <Image
                            src={withBasePath(thumbUrl)}
                            alt={act.title}
                            fill
                            unoptimized
                            sizes="96px"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <Camera className="w-6 h-6" />
                          </div>
                        )}
                        <span className="absolute bottom-1 right-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/65 text-white text-[10px] font-semibold backdrop-blur-xs">
                          <Camera className="w-2.5 h-2.5" />
                          {photoCount}
                        </span>
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-[#4CAF4F] font-semibold">
                            <Calendar className="w-3 h-3" />
                            {new Date(act.activityDate).toLocaleDateString(
                              "th-TH",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </span>

                          {act.isFeatured && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-700">
                              <Pin className="w-2.5 h-2.5" />
                              สไลด์หน้าแรก
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {(act.viewCount ?? 0).toLocaleString("th-TH")}
                          </span>
                        </div>

                        <h3 className="font-bold text-slate-800 text-sm line-clamp-1 group-hover:text-[#4CAF4F] transition-colors">
                          {act.title}
                        </h3>

                        {act.location ? (
                          <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-teal-500 shrink-0" />
                            <span className="truncate">{act.location}</span>
                          </p>
                        ) : (
                          <p className="text-xs text-slate-500 line-clamp-1">
                            {act.summary || act.content}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(act)}
                        title={
                          act.isFeatured
                            ? "กำลังแสดงบนสไลด์หน้าแรก (คลิกเพื่อยกเลิก)"
                            : "ปักหมุดขึ้นสไลด์หน้าแรก"
                        }
                        className={`p-2 rounded-xl transition cursor-pointer ${
                          act.isFeatured
                            ? "bg-amber-100 text-amber-600 hover:bg-amber-200/70"
                            : "text-slate-400 hover:bg-slate-100 hover:text-amber-500"
                        }`}
                      >
                        <Pin className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEditSelect(act)}
                        className="p-2 rounded-xl text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                        title="แก้ไขกิจกรรมและรูปภาพ"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteActivity(act.id)}
                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="ลบกิจกรรมและรูปทั้งหมด"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* แถบ Pagination ด้านล่างรายการ */}
              <AdminPagination
                currentPage={safePage}
                totalItems={filteredActivities.length}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setCurrentPage(1);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
