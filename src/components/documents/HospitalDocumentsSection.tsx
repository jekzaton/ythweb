"use client";

import { useState, useMemo, useEffect } from "react";
import {
  FileText,
  FileSpreadsheet,
  FileArchive,
  Download,
  Search,
  Sparkles,
  Calendar,
  FolderOpen,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Maximize2,
} from "lucide-react";
import { api, withBasePath } from "@/lib/axios";

export interface HospitalDocumentItem {
  id: string;
  title: string;
  category: string;
  description?: string | null;
  fileUrl: string;
  fileType: string;
  fileSize?: string | null;
  downloadCount: number;
  sortOrder: number;
  createdAt: string;
}

export const DOCUMENT_CATEGORIES = [
  { id: "ALL", label: "เอกสารทั้งหมด" },
  { id: "FORM", label: "แบบฟอร์มบริการ" },
  { id: "MANUAL", label: "คู่มือประชาชน" },
  { id: "CLINICAL", label: "แนวทางปฏิบัติ / HA" },
  { id: "REGULATION", label: "ระเบียบและประกาศ" },
] as const;

const ITEMS_PER_PAGE = 6; // แสดงหน้าละ 6 รายการ (2 คอลัมน์ x 3 แถว)

export function getDocumentCategoryLabel(cat: string): string {
  return DOCUMENT_CATEGORIES.find((c) => c.id === cat)?.label || cat;
}

function getFileTypeBadge(type: string) {
  const upper = type.toUpperCase();
  if (upper === "XLSX" || upper === "XLS" || upper === "CSV") {
    return {
      icon: FileSpreadsheet,
      iconBox: "bg-emerald-100/85 text-emerald-700",
    };
  }
  if (upper === "DOCX" || upper === "DOC") {
    return {
      icon: FileText,
      iconBox: "bg-sky-100/85 text-sky-700",
    };
  }
  if (upper === "ZIP" || upper === "RAR") {
    return {
      icon: FileArchive,
      iconBox: "bg-amber-100/85 text-amber-700",
    };
  }
  return {
    icon: FileText,
    iconBox: "bg-rose-100/85 text-rose-700",
  };
}

function buildPageNumbers(
  currentPage: number,
  totalPages: number,
): (number | "...")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | "...")[] = [1];

  if (currentPage > 3) {
    pages.push("...");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push("...");
  }

  pages.push(totalPages);
  return pages;
}

export default function HospitalDocumentsSection({
  documents = [],
  onDocumentDownloaded,
}: {
  documents: HospitalDocumentItem[];
  onDocumentDownloaded?: (updated: HospitalDocumentItem) => void;
}) {
  const [activeTab, setActiveTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"DEFAULT" | "POPULAR">("DEFAULT");
  const [currentPage, setCurrentPage] = useState(1);

  // State สำหรับ Modal เปิดดูเอกสารทั้งหมด
  const [showAllModal, setShowAllModal] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [modalCategory, setModalCategory] = useState("ALL");

  // กรองและเรียงลำดับเอกสาร
  const filteredDocs = useMemo(() => {
    const filtered = documents.filter((doc) => {
      const matchCategory = activeTab === "ALL" || doc.category === activeTab;
      const q = search.trim().toLowerCase();
      const matchQuery =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        (doc.description && doc.description.toLowerCase().includes(q));
      return matchCategory && matchQuery;
    });

    if (sortBy === "POPULAR") {
      return [...filtered].sort((a, b) => b.downloadCount - a.downloadCount);
    }
    return filtered;
  }, [documents, activeTab, search, sortBy]);

  // คำนวณหน้าและการตัดแบ่งหน้าละ 6 รายการ
  const totalItems = filteredDocs.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, totalItems);
  const paginatedDocs = filteredDocs.slice(startIndex, endIndex);
  const pageNumbers = buildPageNumbers(safePage, totalPages);

  // กรองรายการสำหรับ Modal ดูเอกสารทั้งหมด
  const modalDocs = useMemo(() => {
    return documents.filter((doc) => {
      const matchCat =
        modalCategory === "ALL" || doc.category === modalCategory;
      const q = modalSearch.trim().toLowerCase();
      const matchQ =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        (doc.description && doc.description.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }, [documents, modalCategory, modalSearch]);

  // ปิด Modal เมื่อกดปุ่ม Esc
  useEffect(() => {
    if (!showAllModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowAllModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showAllModal]);

  const handleDownload = async (doc: HospitalDocumentItem) => {
    try {
      const { data } = await api.patch<HospitalDocumentItem>(
        `/documents/${doc.id}`,
      );
      onDocumentDownloaded?.(data);
    } catch {
      // เปิดไฟล์ต่อได้แม้ไม่สามารถอัปเดตตัวนับ
    }
  };

  const handlePageChange = (page: number) => {
    const target = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(target);
    document
      .getElementById("hospital-documents")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleTabChange = (catId: string) => {
    setActiveTab(catId);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  return (
    <>
      <section
        id="hospital-documents"
        className="relative py-16 lg:py-22 bg-gradient-to-b from-white via-[#F5F7FA]/80 to-white border-y border-slate-100 scroll-mt-16 overflow-hidden"
      >
        {/* แสงไล่เฉดสีอ่อนด้านหลัง */}
        <div className="pointer-events-none absolute top-12 -right-24 w-96 h-96 rounded-full bg-emerald-100/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-12 -left-24 w-80 h-80 rounded-full bg-teal-100/40 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* ส่วนหัวข้อ */}
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-xs font-medium text-[#4CAF4F] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hospital Document & Form Center</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">
              ศูนย์ดาวน์โหลดเอกสารต่างๆ{" "}
              <span className="bg-gradient-to-r from-[#4CAF4F] to-teal-500 bg-clip-text text-transparent">
                โรงพยาบาลยางตลาด
              </span>
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              ดาวน์โหลดแบบฟอร์มขอรับบริการ คู่มือประชาชน แนวทางปฏิบัติ
              และเอกสารราชการของโรงพยาบาลได้สะดวก รวดเร็ว
            </p>
          </div>

          {/* แถบตัวกรองหมวดหมู่ + ช่องค้นหาเอกสาร */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap justify-center lg:justify-start gap-2">
              {DOCUMENT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleTabChange(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    activeTab === cat.id
                      ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-sm shadow-emerald-500/20"
                      : "bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200/75"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-76 mx-auto lg:mx-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="ค้นหาชื่อเอกสาร แบบฟอร์ม..."
                className="w-full pl-10 pr-9 py-2 rounded-full bg-white border border-slate-200/80 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="ล้างคำค้นหา"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* แถบควบคุมเสริม: แสดงช่วงรายการ + เรียงลำดับ + เปิดดูทั้งหมด */}
          {totalItems > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 mb-7 px-4 py-2.5 rounded-2xl bg-white/90 border border-slate-200/70 text-xs text-slate-500 shadow-2xs">
              <div>
                แสดงรายการที่{" "}
                <span className="font-semibold text-slate-700">
                  {startIndex + 1}–{endIndex}
                </span>{" "}
                จากทั้งหมด{" "}
                <span className="font-semibold text-[#4CAF4F]">
                  {totalItems.toLocaleString("th-TH")}
                </span>{" "}
                รายการ
              </div>

              <div className="flex items-center gap-2.5">
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as "DEFAULT" | "POPULAR");
                    setCurrentPage(1);
                  }}
                  aria-label="เรียงลำดับเอกสาร"
                  className="px-3 py-1.5 rounded-xl bg-[#F5F7FA] border border-slate-200/80 text-xs font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                >
                  <option value="DEFAULT">เรียงตาม: ล่าสุด</option>
                  <option value="POPULAR">เรียงตาม: ยอดดาวน์โหลดสูงสุด</option>
                </select>

                {documents.length > ITEMS_PER_PAGE && (
                  <button
                    type="button"
                    onClick={() => setShowAllModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#4CAF4F] border border-emerald-200/80 font-semibold transition cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>ดูเอกสารทั้งหมด ({documents.length})</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* รายการเอกสารดาวน์โหลด (แสดงสูงสุด 6 รายการต่อหน้า: 2 คอลัมน์ x 3 แถว) */}
          {totalItems === 0 ? (
            <div className="text-center py-14 rounded-3xl bg-white border border-slate-200/70">
              <FolderOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">
                ยังไม่มีรายการเอกสารในหมวดหมู่หรือคำค้นหานี้
              </p>
              {(activeTab !== "ALL" || search) && (
                <button
                  type="button"
                  onClick={() => {
                    handleTabChange("ALL");
                    handleSearchChange("");
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 text-xs font-semibold text-[#4CAF4F] hover:bg-emerald-100 transition"
                >
                  แสดงเอกสารทั้งหมด
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {paginatedDocs.map((doc) => {
                const badgeStyle = getFileTypeBadge(doc.fileType);
                const FileIcon = badgeStyle.icon;
                const resolvedHref = withBasePath(doc.fileUrl);

                return (
                  <div
                    key={doc.id}
                    className="group rounded-2xl bg-white p-5 border border-slate-200/80 hover:border-emerald-300 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    {/* ฝั่งซ้าย: ไอคอนประเภทไฟล์ + รายละเอียดเอกสาร */}
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <div
                        className={`w-12 h-12 rounded-2xl ${badgeStyle.iconBox} flex flex-col items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                      >
                        <FileIcon className="w-5 h-5" />
                        <span className="text-[9px] font-extrabold mt-0.5 tracking-wider">
                          {doc.fileType}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#4CAF4F] border border-emerald-200/60">
                            {getDocumentCategoryLabel(doc.category)}
                          </span>
                          {doc.fileSize && (
                            <span className="text-[11px] text-slate-400">
                              ขนาด {doc.fileSize}
                            </span>
                          )}
                        </div>

                        <h3 className="font-bold text-slate-800 text-sm sm:text-base group-hover:text-[#4CAF4F] transition-colors line-clamp-1">
                          {doc.title}
                        </h3>

                        {doc.description && (
                          <p className="text-xs text-slate-500 line-clamp-1">
                            {doc.description}
                          </p>
                        )}

                        <div className="flex items-center gap-4 pt-0.5 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(doc.createdAt).toLocaleDateString(
                              "th-TH",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Download className="w-3 h-3" />
                            ดาวน์โหลด{" "}
                            {doc.downloadCount.toLocaleString("th-TH")} ครั้ง
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ฝั่งขวา: ปุ่มดาวน์โหลด */}
                    <a
                      href={resolvedHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      onClick={() => handleDownload(doc)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-semibold shadow-sm shadow-emerald-500/15 transition-all shrink-0"
                    >
                      <Download className="w-4 h-4" />
                      <span>ดาวน์โหลด</span>
                    </a>
                  </div>
                );
              })}
            </div>
          )}

          {/* ================= แถบเปลี่ยนหน้า (Smart Pagination) ================= */}
          {totalPages > 1 && (
            <nav
              aria-label="การแบ่งหน้าเอกสารดาวน์โหลด"
              className="mt-10 pt-6 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <p className="text-xs text-slate-500">
                หน้า{" "}
                <span className="font-bold text-slate-800">{safePage}</span> จาก{" "}
                <span className="font-bold text-slate-800">{totalPages}</span>
              </p>

              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={() => handlePageChange(1)}
                  disabled={safePage === 1}
                  aria-label="หน้าแรก"
                  className="p-2 rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handlePageChange(safePage - 1)}
                  disabled={safePage === 1}
                  aria-label="หน้าก่อนหน้า"
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200/80 bg-white text-xs font-medium text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">ก่อนหน้า</span>
                </button>

                {pageNumbers.map((page, index) =>
                  page === "..." ? (
                    <span
                      key={`doc-ellipsis-${index}`}
                      className="px-2.5 py-1.5 text-xs text-slate-400 select-none"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={`doc-page-${page}`}
                      type="button"
                      onClick={() => handlePageChange(page)}
                      aria-current={safePage === page ? "page" : undefined}
                      className={`min-w-9 h-9 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        safePage === page
                          ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-md shadow-emerald-500/20"
                          : "bg-white border border-slate-200/80 text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F]"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  onClick={() => handlePageChange(safePage + 1)}
                  disabled={safePage === totalPages}
                  aria-label="หน้าถัดไป"
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200/80 bg-white text-xs font-medium text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition"
                >
                  <span className="hidden sm:inline">ถัดไป</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handlePageChange(totalPages)}
                  disabled={safePage === totalPages}
                  aria-label="หน้าสุดท้าย"
                  className="p-2 rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:bg-emerald-50 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            </nav>
          )}
        </div>
      </section>

      {/* ==================== MODAL: คลังเอกสารดาวน์โหลดทั้งหมด ==================== */}
      {showAllModal && (
        <div
          onClick={() => setShowAllModal(false)}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-5xl w-full max-h-[88vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden"
          >
            {/* Header ของ Modal */}
            <div className="px-6 py-4 bg-gradient-to-r from-[#F5F7FA] via-emerald-50/60 to-teal-50/60 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-gradient-to-br from-[#4CAF4F] to-teal-500 text-white">
                  <FolderOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base sm:text-lg">
                    คลังเอกสารดาวน์โหลดทั้งหมด ({documents.length} รายการ)
                  </h3>
                  <p className="text-xs text-slate-500">
                    ค้นหาและดาวน์โหลดเอกสารราชการ แบบฟอร์ม และคู่มือประชาชน
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={modalSearch}
                    onChange={(e) => setModalSearch(e.target.value)}
                    placeholder="ค้นหาในคลังเอกสาร..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllModal(false)}
                  aria-label="ปิดหน้าต่าง"
                  className="p-2 rounded-xl hover:bg-slate-200/70 text-slate-500 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* แถบเลือกหมวดหมู่ภายใน Modal */}
            <div className="px-6 py-3 bg-white border-b border-slate-100 flex flex-wrap gap-2">
              {DOCUMENT_CATEGORIES.map((cat) => (
                <button
                  key={`modal-cat-${cat.id}`}
                  type="button"
                  onClick={() => setModalCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                    modalCategory === cat.id
                      ? "bg-[#4CAF4F] text-white"
                      : "bg-[#F5F7FA] text-slate-600 hover:bg-emerald-50"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* รายการเอกสารทั้งหมดใน Modal */}
            <div className="p-6 overflow-y-auto flex-1 divide-y divide-slate-100">
              {modalDocs.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  ไม่พบเอกสารที่ตรงกับคำค้นหา
                </div>
              ) : (
                modalDocs.map((doc, idx) => {
                  const badgeStyle = getFileTypeBadge(doc.fileType);
                  const FileIcon = badgeStyle.icon;

                  return (
                    <div
                      key={`modal-doc-${doc.id}`}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <span className="mt-1 text-xs font-bold text-slate-400 w-6 shrink-0">
                          {idx + 1}.
                        </span>
                        <div
                          className={`w-10 h-10 rounded-xl ${badgeStyle.iconBox} flex flex-col items-center justify-center shrink-0`}
                        >
                          <FileIcon className="w-4 h-4" />
                          <span className="text-[8px] font-extrabold">
                            {doc.fileType}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-[#4CAF4F]">
                              {getDocumentCategoryLabel(doc.category)}
                            </span>
                            {doc.fileSize && (
                              <span className="text-[11px] text-slate-400">
                                {doc.fileSize}
                              </span>
                            )}
                            <span className="text-[11px] text-slate-400">
                              • ดาวน์โหลด{" "}
                              {doc.downloadCount.toLocaleString("th-TH")} ครั้ง
                            </span>
                          </div>
                          <h4 className="font-semibold text-slate-800 text-sm mt-0.5 line-clamp-1">
                            {doc.title}
                          </h4>
                          {doc.description && (
                            <p className="text-xs text-slate-500 line-clamp-1">
                              {doc.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <a
                        href={withBasePath(doc.fileUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        onClick={() => handleDownload(doc)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-semibold shadow-2xs shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>ดาวน์โหลด</span>
                      </a>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
