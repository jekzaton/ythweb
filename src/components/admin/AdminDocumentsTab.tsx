"use client";

import { useState, useRef } from "react";
import { toast } from "react-toastify";
import {
  FolderDown,
  FileText,
  Download,
  Pencil,
  Trash2,
  Search,
  Plus,
  X,
  CheckCircle2,
  ExternalLink,
  Layers,
} from "lucide-react";
import { api, withBasePath } from "@/lib/axios";
import {
  DOCUMENT_CATEGORIES,
  getDocumentCategoryLabel,
  type HospitalDocumentItem,
} from "@/components/documents/HospitalDocumentsSection";
import MediaUploaderField from "./MediaUploaderField";
import AdminPagination from "./AdminPagination";

interface AdminDocumentsTabProps {
  documents: HospitalDocumentItem[];
  onRefresh: () => void;
  onError: (err: unknown, fallback: string) => void;
  onUnauthorized: () => void;
}

const FILE_TYPE_OPTIONS = ["PDF", "DOCX", "XLSX", "ZIP"];

const EMPTY_DOC = {
  title: "",
  category: "FORM",
  description: "",
  fileUrl: "",
  fileType: "PDF",
  fileSize: "",
  sortOrder: 1,
};

function getFileTypeBadgeStyle(fileType: string): {
  boxClass: string;
  labelClass: string;
} {
  switch (fileType.toUpperCase()) {
    case "DOCX":
      return {
        boxClass: "bg-sky-50 border-sky-200/80 text-sky-600",
        labelClass: "text-sky-700",
      };
    case "XLSX":
      return {
        boxClass: "bg-emerald-50 border-emerald-200/80 text-[#4CAF4F]",
        labelClass: "text-[#4CAF4F]",
      };
    case "ZIP":
      return {
        boxClass: "bg-amber-50 border-amber-200/80 text-amber-600",
        labelClass: "text-amber-700",
      };
    default:
      return {
        boxClass: "bg-rose-50 border-rose-200/80 text-rose-600",
        labelClass: "text-rose-700",
      };
  }
}

export default function AdminDocumentsTab({
  documents,
  onRefresh,
  onError,
  onUnauthorized,
}: AdminDocumentsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_DOC);
  const [submitting, setSubmitting] = useState(false);

  // ตัวกรอง ค้นหา จำนวนต่อหน้า และหน้าปัจจุบัน
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const listTopRef = useRef<HTMLDivElement | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_DOC);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/documents/${editingId}`, form);
        toast.success("บันทึกการแก้ไขเอกสารเรียบร้อยแล้ว");
      } else {
        await api.post("/documents", form);
        toast.success("เพิ่มเอกสารดาวน์โหลดเรียบร้อยแล้ว");
        setCurrentPage(1);
      }
      resetForm();
      onRefresh();
    } catch (err) {
      onError(err, "ไม่สามารถบันทึกเอกสารได้");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (doc: HospitalDocumentItem) => {
    setEditingId(doc.id);
    setForm({
      title: doc.title,
      category: doc.category,
      description: doc.description || "",
      fileUrl: doc.fileUrl,
      fileType: doc.fileType,
      fileSize: doc.fileSize || "",
      sortOrder: doc.sortOrder,
    });
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("ยืนยันการลบเอกสารนี้? (ไฟล์เอกสารจะถูกลบออกจากระบบด้วย)"))
      return;
    try {
      await api.delete(`/documents/${id}`);
      if (editingId === id) {
        resetForm();
      }
      toast.success("ลบเอกสารและไฟล์เรียบร้อยแล้ว");
      onRefresh();
    } catch (err) {
      onError(err, "ลบเอกสารไม่สำเร็จ");
    }
  };

  // คำนวณสถิติแต่ละหมวดหมู่
  const formCount = documents.filter((d) => d.category === "FORM").length;
  const manualCount = documents.filter((d) => d.category === "MANUAL").length;
  const clinicalCount = documents.filter(
    (d) => d.category === "CLINICAL",
  ).length;
  const regulationCount = documents.filter(
    (d) => d.category === "REGULATION",
  ).length;
  const totalDownloads = documents.reduce(
    (sum, d) => sum + (d.downloadCount ?? 0),
    0,
  );

  // กรองรายการเอกสาร + คำนวณ Pagination
  const filteredDocuments = documents.filter((doc) => {
    const matchCat =
      filterCategory === "ALL" || doc.category === filterCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      doc.title.toLowerCase().includes(q) ||
      (doc.description && doc.description.toLowerCase().includes(q)) ||
      doc.fileType.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDocuments.length / pageSize),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDocuments = filteredDocuments.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      {/* ==================== แถบสถิติภาพรวมเอกสาร (Quick Filter & Metrics) ==================== */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          {
            id: "ALL",
            label: "เอกสารทั้งหมด",
            count: documents.length,
            unit: "ไฟล์",
            accent: "from-[#4CAF4F] to-teal-500",
          },
          {
            id: "FORM",
            label: "แบบฟอร์มบริการ",
            count: formCount,
            unit: "ไฟล์",
            accent: "from-emerald-500 to-green-500",
          },
          {
            id: "MANUAL",
            label: "คู่มือประชาชน",
            count: manualCount,
            unit: "ไฟล์",
            accent: "from-teal-500 to-cyan-500",
          },
          {
            id: "CLINICAL",
            label: "แนวทางปฏิบัติ/HA",
            count: clinicalCount,
            unit: "ไฟล์",
            accent: "from-sky-500 to-blue-600",
          },
          {
            id: "REGULATION",
            label: "ระเบียบ/ประกาศ",
            count: regulationCount,
            unit: "ไฟล์",
            accent: "from-amber-500 to-orange-500",
          },
        ].map((stat) => {
          const isSelected = filterCategory === stat.id;
          return (
            <button
              key={stat.id}
              type="button"
              onClick={() => {
                setFilterCategory(stat.id);
                setCurrentPage(1);
              }}
              className={`group rounded-2xl p-3.5 text-left border transition-all cursor-pointer ${
                isSelected
                  ? "bg-white border-emerald-400 shadow-md shadow-emerald-500/10 ring-1 ring-emerald-400/40"
                  : "bg-white/85 hover:bg-white border-slate-200/80 shadow-2xs"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500 group-hover:text-slate-700 truncate">
                  {stat.label}
                </span>
                <span
                  className={`w-2 h-2 rounded-full bg-gradient-to-r shrink-0 ${stat.accent}`}
                />
              </div>
              <p className="mt-1.5 text-xl font-bold text-slate-800 tabular-nums">
                {stat.count}{" "}
                <span className="text-[11px] font-normal text-slate-400">
                  {stat.unit}
                </span>
              </p>
            </button>
          );
        })}

        {/* การ์ดยอดดาวน์โหลดรวม */}
        <div className="rounded-2xl p-3.5 bg-white/85 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 truncate">
              ยอดดาวน์โหลดรวม
            </span>
            <Download className="w-3.5 h-3.5 text-[#4CAF4F] shrink-0" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-800 tabular-nums">
            {totalDownloads.toLocaleString("th-TH")}{" "}
            <span className="text-[11px] font-normal text-slate-400">
              ครั้ง
            </span>
          </p>
        </div>
      </div>

      {/* ==================== พื้นที่ทำงานหลัก 2 คอลัมน์ (5 : 7) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* คอลัมน์ซ้าย: ฟอร์มสร้าง / แก้ไขเอกสาร */}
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
                  <Plus className="w-4 h-4" />
                )}
              </div>
              <div>
                <h2 className="font-bold text-slate-800 text-sm sm:text-base leading-tight">
                  {editingId
                    ? "แก้ไขเอกสารดาวน์โหลด"
                    : "เพิ่มเอกสาร / แบบฟอร์มใหม่"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {editingId
                    ? "กำลังแก้ไขข้อมูลเอกสาร กดบันทึกเพื่ออัปเดต"
                    : "อัปโหลดไฟล์ PDF, Word, Excel หรือ ZIP สำหรับประชาชน"}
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
            {/* กลุ่มที่ 1: รายละเอียดเอกสาร */}
            <div className="space-y-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <FolderDown className="w-3.5 h-3.5 text-[#4CAF4F]" />
                <span>ข้อมูลเอกสาร</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  หมวดหมู่เอกสาร <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-400 outline-none transition"
                >
                  {DOCUMENT_CATEGORIES.filter((c) => c.id !== "ALL").map(
                    (c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  ชื่อเอกสาร / แบบฟอร์ม <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น แบบฟอร์มคำร้องขอประวัติการรักษาพยาบาล"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  คำอธิบายสั้นๆ
                </label>
                <textarea
                  rows={2}
                  placeholder="รายละเอียดเอกสารหรือคำแนะนำในการกรอกแบบฟอร์ม..."
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-sm leading-relaxed focus:ring-2 focus:ring-emerald-400 outline-none transition"
                />
              </div>
            </div>

            {/* กลุ่มที่ 2: ไฟล์เอกสารและการตั้งค่า */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Layers className="w-3.5 h-3.5 text-teal-500" />
                <span>ไฟล์แนบและข้อมูลเมตา</span>
              </div>

              <MediaUploaderField
                label="ไฟล์เอกสาร"
                mode="DOCUMENT"
                required
                accept=".pdf,.doc,.docx,.xls,.xlsx,.zip"
                value={form.fileUrl}
                onChange={(url, meta) =>
                  setForm((prev) => ({
                    ...prev,
                    fileUrl: url,
                    fileType: meta?.ext || prev.fileType,
                    fileSize: meta?.sizeText || prev.fileSize,
                  }))
                }
                onUnauthorized={onUnauthorized}
              />

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ประเภทไฟล์
                  </label>
                  <select
                    value={form.fileType}
                    onChange={(e) =>
                      setForm({ ...form, fileType: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  >
                    {FILE_TYPE_OPTIONS.map((ft) => (
                      <option key={ft} value={ft}>
                        {ft}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ขนาดไฟล์
                  </label>
                  <input
                    type="text"
                    placeholder="เช่น 1.2 MB"
                    value={form.fileSize}
                    onChange={(e) =>
                      setForm({ ...form, fileSize: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ลำดับแสดงผล
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        sortOrder: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F7FA]/70 focus:bg-white border border-slate-200 text-xs tabular-nums focus:ring-2 focus:ring-emerald-400 outline-none transition"
                  />
                </div>
              </div>
            </div>

            {/* ปุ่มบันทึก */}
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
                      : "เพิ่มเอกสารดาวน์โหลด"}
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

        {/* คอลัมน์ขวา: รายการเอกสารทั้งหมดพร้อมตัวกรองและ Pagination */}
        <div ref={listTopRef} className="lg:col-span-7 space-y-4 scroll-mt-22">
          {/* แถบค้นหาและตัวกรองหมวดหมู่ */}
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-800 text-base">
                  รายการเอกสารดาวน์โหลด ({filteredDocuments.length})
                </h2>
                <p className="text-xs text-slate-400">
                  คลิกเปิดดูไฟล์เพื่อตรวจสอบความถูกต้อง หรือกดดินสอเพื่อแก้ไข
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
                  placeholder="ค้นหาชื่อเอกสาร ประเภทไฟล์..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {DOCUMENT_CATEGORIES.map((cat) => {
                const active = filterCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setFilterCategory(cat.id);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                      active
                        ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-2xs"
                        : "bg-[#F5F7FA] text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* รายการการ์ดเอกสาร */}
          {paginatedDocuments.length === 0 ? (
            <div className="bg-white p-14 rounded-3xl border border-slate-200/80 text-center space-y-2">
              <FolderDown className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                ไม่พบรายการเอกสารที่ค้นหา
              </p>
              <p className="text-xs text-slate-400">
                สามารถอัปโหลดแบบฟอร์มหรือคู่มือใหม่ได้จากแบบฟอร์มด้านซ้าย
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedDocuments.map((doc) => {
                const isBeingEdited = editingId === doc.id;
                const typeStyle = getFileTypeBadgeStyle(doc.fileType);
                const resolvedFileUrl = withBasePath(doc.fileUrl);

                return (
                  <div
                    key={doc.id}
                    className={`group bg-white p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                      isBeingEdited
                        ? "border-amber-400 ring-2 ring-amber-400/25 shadow-md"
                        : "border-slate-200/80 hover:border-emerald-300 shadow-2xs hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      {/* ไอคอนประเภทไฟล์ */}
                      <div
                        className={`w-12 h-12 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${typeStyle.boxClass}`}
                      >
                        <FileText className="w-4 h-4" />
                        <span
                          className={`text-[9px] font-extrabold tracking-tight mt-0.5 ${typeStyle.labelClass}`}
                        >
                          {doc.fileType}
                        </span>
                      </div>

                      {/* ข้อมูลเอกสาร */}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 text-[#4CAF4F] border border-emerald-200/70">
                            #{doc.sortOrder} •{" "}
                            {getDocumentCategoryLabel(doc.category)}
                          </span>

                          {doc.fileSize && (
                            <span className="text-[11px] text-slate-400 tabular-nums">
                              {doc.fileSize}
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 tabular-nums">
                            <Download className="w-3 h-3" />
                            {(doc.downloadCount ?? 0).toLocaleString("th-TH")}
                          </span>
                        </div>

                        <h3 className="font-bold text-slate-800 text-sm line-clamp-1 group-hover:text-[#4CAF4F] transition-colors">
                          {doc.title}
                        </h3>

                        {doc.description && (
                          <p className="text-xs text-slate-500 line-clamp-1">
                            {doc.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* ปุ่มจัดการ */}
                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={resolvedFileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="เปิดดูไฟล์เอกสาร"
                        className="p-2 rounded-xl text-[#4CAF4F] hover:bg-emerald-50 transition"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(doc)}
                        className="p-2 rounded-xl text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                        title="แก้ไขเอกสาร"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(doc.id)}
                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="ลบเอกสาร"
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
                totalItems={filteredDocuments.length}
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
