"use client";

import { useEffect } from "react";
import { X, ExternalLink, Calendar, Eye } from "lucide-react";
import { getCategoryLabel, getYoutubeEmbedUrl } from "@/lib/constants";
import { getCategoryBadgeStyle } from "./NewsSection";
import type { Post } from "@/types/hospital";
import Image from "next/image";

interface PostDetailModalProps {
  post: Post | null;
  onClose: () => void;
}

export default function PostDetailModal({
  post,
  onClose,
}: PostDetailModalProps) {
  useEffect(() => {
    if (!post) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [post, onClose]);

  if (!post) return null;

  const embedUrl = getYoutubeEmbedUrl(post.videoUrl);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100"
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border ${getCategoryBadgeStyle(post.category)}`}
            >
              {getCategoryLabel(post.category)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(post.publishedAt).toLocaleDateString("th-TH", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Eye className="w-3.5 h-3.5" />
              {post.viewCount.toLocaleString("th-TH")} ครั้ง
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 leading-snug">
            {post.title}
          </h2>

          {embedUrl && (
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-900 shadow-md">
              <iframe
                src={embedUrl}
                title={post.title}
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          )}

          {post.coverImage && !post.videoUrl && (
            <div className="relative w-full h-72 sm:h-96 rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          )}

          <div className="text-slate-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
            {post.content}
          </div>

          {post.attachmentUrl && (
            <div className="pt-2">
              <a
                href={post.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium text-sm shadow-sm transition"
              >
                <ExternalLink className="w-4 h-4" />
                เปิดไฟล์เอกสารแนบ / ลิงก์ประกาศ
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
