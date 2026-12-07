"use client";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

interface AdminPaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

export default function AdminPagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 50, 100],
}: AdminPaginationProps) {
  if (totalItems <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  // คำนวณเลขหน้าที่จะแสดง (สูงสุด 5 ปุ่มรอบหน้าปัจจุบัน)
  const getPageNumbers = (): (number | "...")[] => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | "...")[] = [1];
    const left = Math.max(2, safePage - 1);
    const right = Math.min(totalPages - 1, safePage + 1);

    if (left > 2) pages.push("...");
    for (let i = left; i <= right; i++) {
      pages.push(i);
    }
    if (right < totalPages - 1) pages.push("...");
    pages.push(totalPages);

    return pages;
  };

  return (
    <div className="bg-white px-4 py-3.5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
      {/* ฝั่งซ้าย: สรุปจำนวนรายการ + ตัวเลือกจำนวนต่อหน้า (5, 10, 50, 100) */}
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
        <p className="text-xs text-slate-500 tabular-nums">
          แสดง{" "}
          <span className="font-bold text-slate-700">
            {startItem}–{endItem}
          </span>{" "}
          จากทั้งหมด{" "}
          <span className="font-bold text-slate-700">
            {totalItems.toLocaleString("th-TH")}
          </span>{" "}
          รายการ
        </p>

        {onPageSizeChange && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="text-slate-300">|</span>
            <label htmlFor="admin-page-size" className="whitespace-nowrap">
              แสดงหน้าละ
            </label>
            <select
              id="admin-page-size"
              value={pageSize}
              onChange={(e) => {
                onPageSizeChange(Number(e.target.value));
                onPageChange(1);
              }}
              className="px-2.5 py-1 rounded-xl bg-[#F5F7FA] hover:bg-emerald-50 border border-slate-200/80 text-xs font-bold text-slate-700 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-400 transition cursor-pointer"
            >
              {pageSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <span>รายการ</span>
          </div>
        )}
      </div>

      {/* ฝั่งขวา: ปุ่มเปลี่ยนหน้า (แสดงเมื่อมีมากกว่า 1 หน้า) */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={safePage === 1}
            aria-label="หน้าแรก"
            className="p-2 rounded-xl border border-slate-200/80 bg-[#F5F7FA] hover:bg-emerald-50 text-slate-600 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage === 1}
            aria-label="ก่อนหน้า"
            className="p-2 rounded-xl border border-slate-200/80 bg-[#F5F7FA] hover:bg-emerald-50 text-slate-600 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {getPageNumbers().map((page, idx) =>
            page === "..." ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 text-xs text-slate-400 select-none"
              >
                ...
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                className={`min-w-8 h-8 px-2.5 rounded-xl text-xs font-bold tabular-nums transition cursor-pointer ${
                  page === safePage
                    ? "bg-gradient-to-r from-[#4CAF4F] to-teal-500 text-white shadow-2xs"
                    : "bg-[#F5F7FA] hover:bg-emerald-50 text-slate-600 hover:text-[#4CAF4F] border border-slate-200/70"
                }`}
              >
                {page}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage === totalPages}
            aria-label="ถัดไป"
            className="p-2 rounded-xl border border-slate-200/80 bg-[#F5F7FA] hover:bg-emerald-50 text-slate-600 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            disabled={safePage === totalPages}
            aria-label="หน้าสุดท้าย"
            className="p-2 rounded-xl border border-slate-200/80 bg-[#F5F7FA] hover:bg-emerald-50 text-slate-600 hover:text-[#4CAF4F] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
