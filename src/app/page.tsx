"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Navbar from "@/components/Navbar";
import PopupAnnouncementModal from "@/components/PopupAnnouncementModal";
import HeroSlideshow from "@/components/HeroSlideshow";
import ThreeColumnBoard from "@/components/news/ThreeColumnBoard";
import DirectorVisionSection from "@/components/about/DirectorVisionSection";
import HospitalDocumentsSection, {
  type HospitalDocumentItem,
} from "@/components/documents/HospitalDocumentsSection";
import HospitalActivitiesSection, {
  type HospitalActivityItem,
} from "@/components/activities/HospitalActivitiesSection";
import HospitalAppsSection, {
  type DynamicHospitalApp,
} from "@/components/apps/HospitalAppsSection";
import NewsSection from "@/components/news/NewsSection";
import PostDetailModal from "@/components/news/PostDetailModal";
import Footer from "@/components/Footer";
import { api } from "@/lib/axios";
import {
  DEFAULT_HOSPITAL_SETTINGS,
  type HospitalSettingsData,
} from "@/lib/default-site-data";
import type { UnifiedHeroSlide } from "@/app/api/hero-slides/route";
import type { Post } from "@/types/hospital";

export default function HospitalHomePage() {
  const [heroSlides, setHeroSlides] = useState<UnifiedHeroSlide[]>([]);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [documents, setDocuments] = useState<HospitalDocumentItem[]>([]);
  const [activities, setActivities] = useState<HospitalActivityItem[]>([]);
  const [apps, setApps] = useState<DynamicHospitalApp[]>([]);
  const [settings, setSettings] = useState<HospitalSettingsData>(
    DEFAULT_HOSPITAL_SETTINGS,
  );

  const [activeCategory, setActiveCategory] = useState("ALL");
  const [search, setSearch] = useState("");
  const [completedQueryKey, setCompletedQueryKey] = useState<string>("");

  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [totalVisits, setTotalVisits] = useState<number>(0);

  const currentQueryKey = `${activeCategory}::${search.trim()}`;
  const loading = completedQueryKey !== currentQueryKey;

  useEffect(() => {
    let isMounted = true;

    const fetchInitialData = async () => {
      try {
        const [
          slidesRes,
          visitsRes,
          postsRes,
          settingsRes,
          appsRes,
          docsRes,
          actsRes,
        ] = await Promise.all([
          api.get<UnifiedHeroSlide[]>("/hero-slides"),
          api.post<{ totalVisits: number }>("/visits"),
          api.get<Post[]>("/posts"),
          api.get<HospitalSettingsData>("/settings"),
          api.get<DynamicHospitalApp[]>("/apps"),
          api.get<HospitalDocumentItem[]>("/documents"),
          api.get<HospitalActivityItem[]>("/activities"),
        ]);

        if (!isMounted) return;

        setHeroSlides(Array.isArray(slidesRes.data) ? slidesRes.data : []);
        setTotalVisits(Number(visitsRes.data?.totalVisits) || 0);
        setAllPosts(Array.isArray(postsRes.data) ? postsRes.data : []);

        if (settingsRes.data && typeof settingsRes.data === "object") {
          setSettings({ ...DEFAULT_HOSPITAL_SETTINGS, ...settingsRes.data });
        }

        setApps(Array.isArray(appsRes.data) ? appsRes.data : []);
        setDocuments(Array.isArray(docsRes.data) ? docsRes.data : []);
        setActivities(Array.isArray(actsRes.data) ? actsRes.data : []);
      } catch (error) {
        console.error("Failed to fetch initial hospital portal data:", error);
      }
    };

    fetchInitialData();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    api
      .get<Post[]>("/posts", {
        signal: controller.signal,
        params: {
          ...(activeCategory !== "ALL" ? { category: activeCategory } : {}),
          ...(search.trim() ? { q: search.trim() } : {}),
        },
      })
      .then((res) => {
        setPosts(Array.isArray(res.data) ? res.data : []);
        setCompletedQueryKey(currentQueryKey);
      })
      .catch((err) => {
        if (!axios.isCancel(err)) {
          setPosts([]);
          setCompletedQueryKey(currentQueryKey);
        }
      });

    return () => controller.abort();
  }, [activeCategory, search, currentQueryKey]);

  const openPostDetail = useCallback(async (post: Post) => {
    setSelectedPost(post);
    try {
      const { data: updated } = await api.get<Post>(`/posts/${post.id}`);
      setSelectedPost(updated);
      setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setAllPosts((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p)),
      );
    } catch {
      // คงข้อมูลเดิม
    }
  }, []);

  const openPostById = useCallback(
    async (postId: string) => {
      const found = allPosts.find((p) => p.id === postId);
      if (found) {
        openPostDetail(found);
        return;
      }
      try {
        const { data } = await api.get<Post>(`/posts/${postId}`);
        setSelectedPost(data);
      } catch {
        // ข้ามหากไม่พบ
      }
    },
    [allPosts, openPostDetail],
  );

  const handleViewAllCategory = useCallback((category: string) => {
    setActiveCategory(category);
    setSearch("");
    document
      .getElementById("news-section")
      ?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-700">
      {/* หน้าต่างป๊อปอัปประชาสัมพันธ์แบบสไลด์ก่อนเข้าหน้าเว็บไซต์ */}
      <PopupAnnouncementModal />

      <Navbar />
      <HeroSlideshow slides={heroSlides} onSelectPostId={openPostById} />
      <ThreeColumnBoard
        posts={allPosts}
        onSelectPost={openPostDetail}
        onViewAllCategory={handleViewAllCategory}
      />
      <DirectorVisionSection settings={settings} />
      <HospitalDocumentsSection
        documents={documents}
        onDocumentDownloaded={(updated) =>
          setDocuments((prev) =>
            prev.map((d) => (d.id === updated.id ? updated : d)),
          )
        }
      />
      <HospitalActivitiesSection activities={activities} />
      <NewsSection
        posts={posts}
        loading={loading}
        activeCategory={activeCategory}
        search={search}
        onCategoryChange={setActiveCategory}
        onSearchChange={setSearch}
        onSelectPost={openPostDetail}
      />
      <PostDetailModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
      />
      <HospitalAppsSection apps={apps} />
      <Footer totalVisits={totalVisits} />
    </div>
  );
}
