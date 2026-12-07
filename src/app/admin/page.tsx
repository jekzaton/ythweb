"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ExternalLink,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { api, withBasePath } from "@/lib/axios";
import {
  DEFAULT_HOSPITAL_SETTINGS,
  type HospitalSettingsData,
} from "@/lib/default-site-data";
import type { HospitalDocumentItem } from "@/components/documents/HospitalDocumentsSection";
import type { HospitalActivityItem } from "@/components/activities/HospitalActivitiesSection";
import type { PopupSlideItem } from "@/components/PopupAnnouncementModal";
import AdminSidebar, {
  type AdminTabKey,
} from "@/components/admin/AdminSidebar";
import AdminPostsTab from "@/components/admin/AdminPostsTab";
import AdminSlidesTab from "@/components/admin/AdminSlidesTab";
import AdminPopupsTab from "@/components/admin/AdminPopupsTab";
import AdminDocumentsTab from "@/components/admin/AdminDocumentsTab";
import AdminActivitiesTab from "@/components/admin/AdminActivitiesTab";
import AdminAppsTab from "@/components/admin/AdminAppsTab";
import AdminSettingsTab from "@/components/admin/AdminSettingsTab";
import type { PostItem, SlideItem, AppItem } from "@/components/admin/types";

const TAB_HEADERS: Record<AdminTabKey, { title: string; description: string }> =
  {
    POSTS: {
      title: "จัดการข่าวสาร ประกาศ และวิดีทัศน์",
      description:
        "เพิ่ม แก้ไข หรือปักหมุดข่าวประชาสัมพันธ์ ประกาศจัดซื้อจัดจ้าง และรับสมัครงาน",
    },
    SLIDES: {
      title: "จัดการสไลด์โชว์หน้าแรก (Hero Slideshow)",
      description:
        "สร้างแบนเนอร์ใหม่หรือเลือกข่าวและกิจกรรมขึ้นแสดงบนสไลด์หน้าแรก (สูงสุด 6 ช่อง)",
    },
    POPUPS: {
      title: "จัดการป๊อปอัปประชาสัมพันธ์ก่อนเข้าเว็บไซต์",
      description:
        "อัปโหลดรูปภาพประชาสัมพันธ์แบบสไลด์เด้งแจ้งเตือนหน้าแรก (แสดงสูงสุด 6 รูป)",
    },
    DOCUMENTS: {
      title: "จัดการศูนย์ดาวน์โหลดเอกสารโรงพยาบาล",
      description:
        "อัปโหลดแบบฟอร์มบริการ คู่มือประชาชน แนวทางปฏิบัติ และประกาศระเบียบต่างๆ",
    },
    ACTIVITIES: {
      title: "จัดการภาพกิจกรรมและโครงการชุมชน",
      description:
        "สร้างอัลบั้มภาพกิจกรรม อัปโหลดรูปภาพหลายไฟล์ และจัดการแกลเลอรีของโรงพยาบาล",
    },
    APPS: {
      title: "จัดการแอปพลิเคชันและบริการออนไลน์",
      description:
        "เพิ่มหรือปรับแต่งลิงก์ระบบบริการดิจิทัลสุขภาพสำหรับประชาชนและบุคลากร",
    },
    SETTINGS: {
      title: "ตั้งค่าข้อมูลโรงพยาบาล ผู้อำนวยการ และยุทธศาสตร์",
      description:
        "ปรับปรุงข้อมูลผู้อำนวยการ วิสัยทัศน์ พันธกิจ เข็มมุ่ง และค่านิยมองค์กร MOPH",
    },
  };

export default function AdminDynamicCMSPage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);

  const [tab, setTab] = useState<AdminTabKey>("POSTS");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [posts, setPosts] = useState<PostItem[]>([]);
  const [slides, setSlides] = useState<SlideItem[]>([]);
  const [popups, setPopups] = useState<PopupSlideItem[]>([]);
  const [documents, setDocuments] = useState<HospitalDocumentItem[]>([]);
  const [activities, setActivities] = useState<HospitalActivityItem[]>([]);
  const [apps, setApps] = useState<AppItem[]>([]);
  const [settings, setSettings] = useState<HospitalSettingsData>(
    DEFAULT_HOSPITAL_SETTINGS,
  );

  const refreshAllData = useCallback(async (showToast = false) => {
    setRefreshing(true);
    try {
      const [pRes, sRes, dRes, actRes, aRes, cfgRes, popRes] =
        await Promise.all([
          api.get<PostItem[]>("/posts"),
          api.get<SlideItem[]>("/slides?all=true"),
          api.get<HospitalDocumentItem[]>("/documents"),
          api.get<HospitalActivityItem[]>("/activities"),
          api.get<AppItem[]>("/apps"),
          api.get<HospitalSettingsData>("/settings"),
          api.get<PopupSlideItem[]>("/popups?all=true"),
        ]);
      setPosts(Array.isArray(pRes.data) ? pRes.data : []);
      setSlides(Array.isArray(sRes.data) ? sRes.data : []);
      setDocuments(Array.isArray(dRes.data) ? dRes.data : []);
      setActivities(Array.isArray(actRes.data) ? actRes.data : []);
      setApps(Array.isArray(aRes.data) ? aRes.data : []);
      setPopups(Array.isArray(popRes.data) ? popRes.data : []);
      if (cfgRes.data && typeof cfgRes.data === "object") {
        setSettings({ ...DEFAULT_HOSPITAL_SETTINGS, ...cfgRes.data });
      }
      if (showToast) {
        toast.success("อัปเดตข้อมูลล่าสุดเรียบร้อยแล้ว");
      }
    } catch (error) {
      console.error("Failed to load admin CMS data:", error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const verifyAndLoad = async () => {
      try {
        await api.get("/auth/me");
        if (!isMounted) return;

        setAuthChecked(true);
        await refreshAllData(false);
      } catch {
        if (!isMounted) return;
        router.replace("/admin/login");
      }
    };

    verifyAndLoad();
    return () => {
      isMounted = false;
    };
  }, [refreshAllData, router]);

  const handleUnauthorized = useCallback(() => {
    toast.error("เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่");
    window.location.assign(withBasePath("/admin/login"));
  }, []);

  const handleApiError = useCallback(
    (err: unknown, fallbackMsg: string) => {
      const axiosErr = err as {
        response?: { status?: number };
        friendlyMessage?: string;
      };
      if (axiosErr?.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      toast.error(axiosErr?.friendlyMessage || fallbackMsg);
    },
    [handleUnauthorized],
  );

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      toast.info("ออกจากระบบแล้ว");
      window.location.assign(withBasePath("/admin/login"));
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 text-[#4CAF4F] animate-spin" />
        <p className="text-xs font-medium">กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...</p>
      </div>
    );
  }

  const currentHeader = TAB_HEADERS[tab];

  return (
    <div className="min-h-dvh bg-[#F5F7FA] flex">
      {/* แถบเมนูด้านซ้าย (Collapsible Sidebar + Mobile Drawer) */}
      <AdminSidebar
        activeTab={tab}
        onSelectTab={setTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
        counts={{
          posts: posts.length,
          slides: slides.length,
          popups: popups.length,
          documents: documents.length,
          activities: activities.length,
          apps: apps.length,
        }}
      />

      {/* พื้นที่เนื้อหาหลักฝั่งขวา */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* แถบหัวข้อด้านบน (Sticky Topbar) */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {/* ปุ่มเปิดเมนูบนมือถือ */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="เปิดเมนู"
                className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-[#4CAF4F] transition cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* ปุ่มย่อ/ขยาย Sidebar บน Desktop */}
              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                title={sidebarCollapsed ? "ขยายแถบเมนู" : "ย่อแถบเมนู"}
                className="hidden lg:inline-flex p-2 rounded-xl bg-[#F5F7FA] hover:bg-emerald-50 text-slate-500 hover:text-[#4CAF4F] border border-slate-200/70 transition cursor-pointer"
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>

              <div className="min-w-0">
                <h1 className="font-bold text-slate-800 text-sm sm:text-base truncate leading-tight">
                  {currentHeader.title}
                </h1>
                <p className="hidden sm:block text-xs text-slate-400 truncate mt-0.5">
                  {currentHeader.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => refreshAllData(true)}
                disabled={refreshing}
                title="รีเฟรชข้อมูล"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F5F7FA] hover:bg-emerald-50 text-slate-600 hover:text-[#4CAF4F] border border-slate-200/80 text-xs font-semibold transition cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">รีเฟรช</span>
              </button>

              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#4CAF4F] to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-semibold shadow-2xs transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>หน้าเว็บไซต์</span>
              </Link>
            </div>
          </div>
        </header>

        {/* พื้นที่แสดงเนื้อหาตามเมนูที่เลือก */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
          {tab === "POSTS" && (
            <AdminPostsTab
              posts={posts}
              onRefresh={() => refreshAllData(false)}
              onError={handleApiError}
              onUnauthorized={handleUnauthorized}
            />
          )}

          {tab === "SLIDES" && (
            <AdminSlidesTab
              slides={slides}
              posts={posts}
              activities={activities}
              onRefresh={() => refreshAllData(false)}
              onError={handleApiError}
              onUnauthorized={handleUnauthorized}
            />
          )}

          {tab === "POPUPS" && (
            <AdminPopupsTab
              popups={popups}
              onRefresh={() => refreshAllData(false)}
              onError={handleApiError}
              onUnauthorized={handleUnauthorized}
            />
          )}

          {tab === "DOCUMENTS" && (
            <AdminDocumentsTab
              documents={documents}
              onRefresh={() => refreshAllData(false)}
              onError={handleApiError}
              onUnauthorized={handleUnauthorized}
            />
          )}

          {tab === "ACTIVITIES" && (
            <AdminActivitiesTab
              activities={activities}
              onRefresh={() => refreshAllData(false)}
              onError={handleApiError}
              onUnauthorized={handleUnauthorized}
            />
          )}

          {tab === "APPS" && (
            <AdminAppsTab
              apps={apps}
              onRefresh={() => refreshAllData(false)}
              onError={handleApiError}
              onUnauthorized={handleUnauthorized}
            />
          )}

          {tab === "SETTINGS" && (
            <AdminSettingsTab
              settings={settings}
              onChange={setSettings}
              onError={handleApiError}
              onUnauthorized={handleUnauthorized}
            />
          )}
        </main>
      </div>
    </div>
  );
}
