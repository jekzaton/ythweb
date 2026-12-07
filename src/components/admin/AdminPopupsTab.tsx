"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import {
  Megaphone,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  CheckCircle2,
  Sparkles,
  Link2,
  FileText,
} from "lucide-react";
import { api, withBasePath } from "@/lib/axios";
import MediaUploaderField from "./MediaUploaderField";
import AdminPagination from "./AdminPagination";
import type { PopupSlideItem } from "@/components/PopupAnnouncementModal";

interface AdminPopupsTabProps {
  popups: PopupSlideItem[];
  onRefresh: () => void;
  onError: (err: unknown, fallback: string) => void;
  onUnauthorized: () => void;
}

const MAX_POPUP_SLIDES = 6;

const EMPTY_FORM = {
  title: "",
  imageUrl: "",
  linkUrl: "",
  sortOrder: 1,
};

export default function AdminPopupsTab({
  popups,
  onRefresh,
  onError,
  onUnauthorized,
}: AdminPopupsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  // ติดตามไฟล์รูปภาพชั่วคราวที่อัปโหลดในรอบนี้ เพื่อลบไฟล์ขยะทันทีหากเปลี่ยนรูปหรือยกเลิก
  const [originalImageUrl, setOriginalImageUrl] = useState("");
  const [sessionUploadedUrls, setSessionUploadedUrls] = useState<string[]>([]);

  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const listTopRef = useRef<HTMLDivElement | null>(null);

  const activeSlots = popups
    .filter((p) => p.isActive)
    .slice(0, MAX_POPUP_SLIDES);

  const cleanupTempUploads = (urlsToKeep: string[] = []) => {
    sessionUploadedUrls.forEach((url) => {
      if (url && !urlsToKeep.includes(url)) {
        api.delete("/upload", { params: { url } }).catch(() => {});
      }
    });
    setSessionUploadedUrls([]);
  };

  const resetForm = (preserveSavedUrl?: string) => {
    cleanupTempUploads(preserveSavedUrl ? [preserveSavedUrl] : []);
    setEditingId(null);
    setOriginalImageUrl("");
    setForm(EMPTY_FORM);
  };

  const handleImageChange = (nextUrl: string) => {
    const prevUrl = form.imageUrl;

    // หากอัปโหลดรูปใหม่แทนที่รูปชั่วคราวเก่า ให้ลบรูปชั่วคราวเก่าทิ้งทันที
    if (
      prevUrl &&
      prevUrl !== nextUrl &&
      prevUrl !== originalImageUrl &&
      sessionUploadedUrls.includes(prevUrl)
    ) {
      api.delete("/upload", { params: { url: prevUrl } }).catch(() => {});
    }

    if (nextUrl && nextUrl !== originalImageUrl) {
      setSessionUploadedUrls((prev) =>
        prev.includes(nextUrl) ? prev : [...prev, nextUrl],
      );
    }

    setForm((prev) => ({ ...prev, imageUrl: nextUrl }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.imageUrl.trim()) {
      toast.warning("กรุณาอัปโหลดรูปภาพประชาสัมพันธ์ก่อนบันทึก");
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/popups/${editingId}`, form);
        toast.success("บันทึกการแก้ไขรูปประชาสัมพันธ์เรียบร้อยแล้ว");
      } else {
        const canAutoShow = activeSlots.length < MAX_POPUP_SLIDES;
        await api.post("/popups", { ...form, isActive: canAutoShow });
        toast.success(
          canAutoShow
            ? "เพิ่มรูปประชาสัมพันธ์และเปิดแสดงบน Popup หน้าแรกแล้ว"
            : "บันทึกข้อมูลแล้ว (ซ่อนไว้เนื่องจากครบ 6 สไลด์แล้ว)",
        );
        setCurrentPage(1);
      }

      resetForm(form.imageUrl.trim());
      onRefresh();
    } catch (err) {
      onError(err, "บันทึกรูปประชาสัมพันธ์ไม่สำเร็จ");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (item: PopupSlideItem) => {
    const nextState = !item.isActive;
    if (nextState && activeSlots.length >= MAX_POPUP_SLIDES) {
      toast.warning(
        `ป๊อปอัปหน้าแรกแสดงได้สูงสุด ${MAX_POPUP_SLIDES} สไลด์ กรุณาปิดรายการเดิมก่อน`,
      );
      return;
    }

    try {
      await api.patch(`/popups/${item.id}`, { isActive: nextState });
      toast.success(
        nextState
          ? "เปิดแสดงบน Popup หน้าแรกแล้ว"
          : "ซ่อนจาก Popup หน้าแรกแล้ว",
      );
      onRefresh();
    } catch (err) {
      onError(err, "เปลี่ยนสถานะไม่สำเร็จ");
    }
  };

  const handleStartEdit = (item: PopupSlideItem) => {
    cleanupTempUploads();
    setEditingId(item.id);
    setOriginalImageUrl(item.imageUrl);
    setForm({
      title: item.title,
      imageUrl: item.imageUrl,
      linkUrl: item.linkUrl || "",
      sortOrder: item.sortOrder,
    });
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        "ยืนยันการลบรายการนี้? (ไฟล์รูปภาพประชาสัมพันธ์จะถูกลบออกจากเซิร์ฟเวอร์ด้วย)",
      )
    ) {
      return;
    }

    try {
      await api.delete(`/popups/${id}`);
      if (editingId === id) {
        resetForm();
      }
      toast.success("ลบรายการและไฟล์รูปภาพเรียบร้อยแล้ว");
      onRefresh();
    } catch (err) {
      onError(err, "ลบรายการไม่สำเร็จ");
    }
  };

  const totalPages = Math.max(1, Math.ceil(popups.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPopups = popups.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      {/* ==================== แถบพรีวิว 6 ช่อง Popup หน้าแรก ==================== */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#4CAF4F] to-teal-500 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-800">
                  รูปประชาสัมพันธ์ที่จะเด้งแสดงก่อนเข้าหน้าเว็บไซต์
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums border ${
                    activeSlots.length >= MAX_POPUP_SLIDES
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "bg-emerald-50 text-[#4CAF4F] border-emerald-200"
                  }`}
                >
                  {activeSlots.length} / {MAX_POPUP_SLIDES} สไลด์
                </span>
              </div>
              <p className="text-xs text-slate-400">
                แสดงได้สูงสุด 6 รูปภาพ (กดปุ่ม × เพื่อซ่อนออกจาก Popup)
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: MAX_POPUP_SLIDES }).map((_, idx) => {
            const slot = activeSlots[idx];
            if (!slot) {
              return (
                <div
                  key={`popup-empty-${idx}`}
                  className="h-22 rounded-2xl border border-dashed border-slate-200 bg-[#F5F7FA]/80 flex flex-col items-center justify-center text-slate-400"
                >
                  <span className="text-xs font-bold">ช่องที่ #{idx + 1}</span>
                  <span className="text-[10px]">ว่าง</span>
                </div>
              );
            }

            return (
              <div
                key={slot.id}
                className="relative h-22 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-2.5 flex items-center gap-2.5 shadow-2xs"
              >
                <div className="relative w-12 h-15 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <Image
                    src={withBasePath(slot.imageUrl)}
                    alt={slot.title}
                    fill
                    unoptimized
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 pr-4">
                  <span className="block text-[10px] font-bold text-[#4CAF4F]">
                    สไลด์ #{idx + 1}
                  </span>
                  <p className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug mt-0.5">
                    {slot.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleActive(slot)}
                  title="ซ่อนออกจาก Popup"
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white hover:bg-rose-500 text-slate-400 hover:text-white border border-slate-200 flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ==================== พื้นที่ทำงานหลัก 2 คอลัมน์ (5 : 7) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* คอลัมน์ซ้าย: ฟอร์มเพิ่ม/แก้ไขรูปประชาสัมพันธ์ */}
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
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-white ${
                  editingId
                    ? "bg-gradient-to-br from-amber-500 to-orange-500"
                    : "bg-gradient-to-br from-[#4CAF4F] to-teal-500"
                }`}
              >
                {editingId ? (
                  <Pencil className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </div>
              <div>
                <h2 className="font-bold text-slate-800 text-sm sm:text-base">
                  {editingId
                    ? "แก้ไขรูปประชาสัมพันธ์ Popup"
                    : "เพิ่มรูปประชาสัมพันธ์ Popup"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  เมื่อแก้ไขหรือลบรูป ไฟล์รูปเก่าจะถูกลบออกจากเซิร์ฟเวอร์ทันที
                </p>
              </div>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={() => resetForm()}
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
                <span>ข้อมูลรูปประชาสัมพันธ์</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  หัวข้อประชาสัมพันธ์ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ประกาศแจ้งวันหยุดให้บริการ หรือ กิจกรรมสำคัญ"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>

              <MediaUploaderField
                label="รูปภาพแบนเนอร์ Popup (แนะนำ 16:9 หรือโปสเตอร์แนวตั้ง)"
                mode="IMAGE"
                required
                value={form.imageUrl}
                onChange={handleImageChange}
                onUnauthorized={onUnauthorized}
              />
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Link2 className="w-3.5 h-3.5 text-teal-500" />
                <span>ลิงก์เมื่อคลิกและลำดับ</span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ลิงก์ปลายทาง (ถ้ามี)
                  </label>
                  <input
                    type="text"
                    placeholder="https://... หรือ #three-column-board"
                    value={form.linkUrl}
                    onChange={(e) =>
                      setForm({ ...form, linkUrl: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ลำดับ
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm({ ...form, sortOrder: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm tabular-nums focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-emerald-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {submitting
                    ? "กำลังบันทึก..."
                    : editingId
                      ? "บันทึกการแก้ไข"
                      : "เพิ่มรูปประชาสัมพันธ์"}
                </span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => resetForm()}
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition cursor-pointer"
                >
                  ยกเลิก
                </button>
              )}
            </div>
          </form>
        </div>

        {/* คอลัมน์ขวา: รายการรูปประชาสัมพันธ์ทั้งหมด */}
        <div ref={listTopRef} className="lg:col-span-7 space-y-4 scroll-mt-22">
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-800 text-base">
                รายการรูปประชาสัมพันธ์ทั้งหมด ({popups.length})
              </h2>
              <p className="text-xs text-slate-400">
                กดไอคอนดวงตาเพื่อเลือกเปิดแสดงบน Popup หน้าแรก (สูงสุด 6 สไลด์)
              </p>
            </div>
          </div>

          {paginatedPopups.length === 0 ? (
            <div className="bg-white p-14 rounded-3xl border border-slate-200/80 text-center space-y-2">
              <Megaphone className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                ยังไม่มีรูปประชาสัมพันธ์สำหรับ Popup
              </p>
              <p className="text-xs text-slate-400">
                เพิ่มรูปภาพประชาสัมพันธ์ได้จากแบบฟอร์มด้านซ้าย
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedPopups.map((item) => {
                const isBeingEdited = editingId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`group p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                      isBeingEdited
                        ? "bg-white border-amber-400 ring-2 ring-amber-400/25 shadow-md"
                        : item.isActive
                          ? "bg-white border-slate-200/80 hover:border-emerald-300 shadow-2xs hover:shadow-md"
                          : "bg-slate-50/80 border-slate-200/50 opacity-65"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative w-24 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0">
                        <Image
                          src={withBasePath(item.imageUrl)}
                          alt={item.title}
                          fill
                          unoptimized
                          sizes="96px"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-[#4CAF4F] border border-emerald-200/70 tabular-nums">
                            ลำดับ #{item.sortOrder}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              item.isActive
                                ? "bg-emerald-100/80 text-[#4CAF4F]"
                                : "bg-slate-200 text-slate-500"
                            }`}
                          >
                            {item.isActive ? "กำลังแสดงบน Popup" : "ซ่อนอยู่"}
                          </span>
                        </div>

                        <h3 className="font-bold text-slate-800 text-sm truncate group-hover:text-[#4CAF4F] transition-colors">
                          {item.title}
                        </h3>

                        {item.linkUrl && (
                          <p className="text-xs text-slate-400 truncate">
                            ลิงก์: {item.linkUrl}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(item)}
                        title={
                          item.isActive
                            ? "ซ่อนจาก Popup"
                            : "เปิดแสดงบน Popup หน้าแรก"
                        }
                        className={`p-2 rounded-xl transition cursor-pointer ${
                          item.isActive
                            ? "bg-emerald-50 text-[#4CAF4F] hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        {item.isActive ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        title="แก้ไขรายการและรูปภาพ"
                        className="p-2 rounded-xl text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        title="ลบรายการและไฟล์รูป"
                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <AdminPagination
                currentPage={safePage}
                totalItems={popups.length}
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
