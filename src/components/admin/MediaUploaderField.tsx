"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import {
  Upload,
  Trash2,
  ExternalLink,
  FileText,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";
import { api, withBasePath } from "@/lib/axios";

interface UploadMeta {
  ext: string;
  sizeText: string;
  fileName: string;
}

interface MediaUploaderFieldProps {
  label: string;
  value: string;
  onChange: (newUrl: string, meta?: UploadMeta) => void;
  mode: "IMAGE" | "DOCUMENT";
  accept?: string;
  placeholder?: string;
  required?: boolean;
  onUnauthorized?: () => void;
}

const KNOWN_FILE_EXTS = ["PDF", "DOCX", "XLSX", "ZIP"];

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function MediaUploaderField({
  label,
  value,
  onChange,
  mode,
  accept,
  placeholder,
  required = false,
  onUnauthorized,
}: MediaUploaderFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  // เก็บรายการไฟล์ที่เพิ่งอัปโหลดใหม่ในรอบแก้ไขนี้ เพื่อลบทิ้งหากยังไม่ทันกด Save แล้วผู้ใช้เปลี่ยนไฟล์หรือกดลบ
  const [sessionTempFiles, setSessionTempFiles] = useState<string[]>([]);

  const defaultAccept =
    mode === "IMAGE" ? "image/*" : ".pdf,.doc,.docx,.xls,.xlsx,.zip,image/*";

  const handleFileSelect = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setPreviewError(false);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await api.post<{ url: string }>("/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (data?.url) {
        // หากก่อนหน้านี้เพิ่งอัปโหลดไฟล์ชั่วคราวไว้แล้วเปลี่ยนใจอัปใหม่ ให้ลบไฟล์ชั่วคราวอันเก่าทิ้ง
        if (value && sessionTempFiles.includes(value)) {
          api.delete("/upload", { params: { url: value } }).catch(() => {});
        }

        setSessionTempFiles((prev) => [...prev, data.url]);

        const rawExt = file.name.split(".").pop()?.toUpperCase() || "PDF";
        const normalizedExt = KNOWN_FILE_EXTS.includes(rawExt)
          ? rawExt
          : rawExt === "XLS" || rawExt === "CSV"
            ? "XLSX"
            : rawExt === "DOC"
              ? "DOCX"
              : "PDF";

        onChange(data.url, {
          ext: normalizedExt,
          sizeText: formatBytes(file.size),
          fileName: file.name,
        });
        toast.success(`อัปโหลด "${file.name}" สำเร็จ`);
      }
    } catch (err) {
      const axiosErr = err as {
        response?: { status?: number };
        friendlyMessage?: string;
      };
      if (axiosErr?.response?.status === 401) {
        onUnauthorized?.();
      } else {
        toast.error(axiosErr?.friendlyMessage || "อัปโหลดไฟล์ไม่สำเร็จ");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleClearMedia = async () => {
    if (!value) return;

    // ลบไฟล์ออกจากเซิร์ฟเวอร์ทันที (Backend จะป้องกันลบเฉพาะไฟล์ใน /uploads/)
    try {
      await api.delete("/upload", { params: { url: value } });
    } catch {
      // ดำเนินการล้างค่าในฟอร์มต่อ
    }

    setPreviewError(false);
    onChange("");
    toast.info("ลบไฟล์/รูปภาพออกจากรายการแล้ว");
  };

  const resolvedUrl = withBasePath(value);
  const fileNameFromUrl = value ? value.split("/").pop() || value : "";

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-600">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>

      {/* ช่องกรอก URL + ปุ่มอัปโหลด */}
      <div className="flex gap-2">
        <input
          type="text"
          required={required}
          placeholder={
            placeholder ||
            (mode === "IMAGE"
              ? "/uploads/... หรือ https://..."
              : "/uploads/... หรือ https://...")
          }
          value={value}
          onChange={(e) => {
            setPreviewError(false);
            onChange(e.target.value);
          }}
          className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-400 outline-none"
        />

        <label
          className={`px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition ${
            mode === "IMAGE"
              ? "bg-emerald-50 hover:bg-emerald-100 text-[#4CAF4F] border-emerald-200"
              : "bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200"
          } ${uploading ? "opacity-60 pointer-events-none" : ""}`}
        >
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Upload className="w-3.5 h-3.5" />
          )}
          <span>
            {uploading
              ? "กำลังอัปโหลด..."
              : mode === "IMAGE"
                ? "อัปโหลดรูป"
                : "อัปโหลดไฟล์"}
          </span>
          <input
            type="file"
            accept={accept || defaultAccept}
            className="hidden"
            onChange={(e) => {
              handleFileSelect(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      {/* กล่องแสดงตัวอย่าง (Live Preview) เมื่อมี URL หรือไฟล์ที่อัปโหลด */}
      {value && (
        <div className="relative rounded-2xl border border-slate-200 bg-[#F5F7FA] p-3">
          {mode === "IMAGE" && !previewError ? (
            <div className="space-y-2.5">
              <div className="relative w-full h-44 rounded-xl overflow-hidden bg-white border border-slate-200/70">
                <Image
                  src={resolvedUrl}
                  alt="ตัวอย่างรูปภาพ"
                  fill
                  unoptimized
                  sizes="420px"
                  onError={() => setPreviewError(true)}
                  className="object-contain"
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 truncate flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-[#4CAF4F] shrink-0" />
                  <span className="truncate">{fileNameFromUrl}</span>
                </span>

                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={resolvedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-medium transition"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>ดูรูปเต็ม</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleClearMedia}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-semibold transition cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>ลบรูป</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* แสดงตัวอย่างไฟล์เอกสาร (PDF / DOCX / XLSX / ZIP) หรือกรณีลิงก์รูปโหลดไม่ได้ */
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-[#4CAF4F] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-700 truncate">
                    {fileNameFromUrl}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    พร้อมใช้งาน • คลิกเปิดดูเพื่อตรวจสอบไฟล์
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={resolvedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-emerald-50 text-[#4CAF4F] border border-emerald-200 text-[11px] font-semibold transition"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>เปิดดูไฟล์</span>
                </a>
                <button
                  type="button"
                  onClick={handleClearMedia}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-semibold transition cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>ลบไฟล์</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
