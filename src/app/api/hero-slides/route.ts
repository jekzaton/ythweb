import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export interface UnifiedHeroSlide {
  id: string;
  sourceType: "BANNER" | "PR_NEWS" | "PROCUREMENT" | "RECRUITMENT" | "ACTIVITY";
  sourceId: string;
  badgeLabel: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  date?: string;
  isFeatured: boolean;
}

const MAX_HERO_SLIDES = 6;

const CATEGORY_META: Record<string, { label: string; fallbackImage: string }> =
  {
    PR_NEWS: {
      label: "ข่าวประชาสัมพันธ์",
      fallbackImage:
        "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1600&q=80",
    },
    PROCUREMENT: {
      label: "จัดซื้อจัดจ้าง",
      fallbackImage:
        "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1600&q=80",
    },
    RECRUITMENT: {
      label: "รับสมัครงาน",
      fallbackImage:
        "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1600&q=80",
    },
    ACTIVITY: {
      label: "ภาพกิจกรรม รพ.",
      fallbackImage:
        "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1600&q=80",
    },
  };

export async function GET() {
  const [activeBanners, featuredPosts, featuredActivities] = await Promise.all([
    prisma.slide.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: MAX_HERO_SLIDES,
    }),
    prisma.post.findMany({
      where: {
        isPublished: true,
        isFeatured: true,
        category: { in: ["PR_NEWS", "PROCUREMENT", "RECRUITMENT"] },
      },
      orderBy: [{ createdAt: "desc" }],
      take: MAX_HERO_SLIDES,
    }),
    prisma.activity.findMany({
      where: { isPublished: true, isFeatured: true },
      include: {
        images: {
          orderBy: [{ sortOrder: "asc" }],
          take: 1,
        },
      },
      orderBy: [{ activityDate: "desc" }],
      take: MAX_HERO_SLIDES,
    }),
  ]);

  let postsToUse = featuredPosts;
  let activitiesToUse = featuredActivities;

  // กรณีแอดมินยังไม่ได้กดเลือกรายการข่าว/กิจกรรมเลย ให้ดึงรายการล่าสุดอย่างละ 1-2 รายการมาโชว์ให้อัตโนมัติ
  if (postsToUse.length === 0 && activitiesToUse.length === 0) {
    const [latestPr, latestProc, latestRec, latestActs] = await Promise.all([
      prisma.post.findMany({
        where: { isPublished: true, category: "PR_NEWS" },
        orderBy: [{ createdAt: "desc" }],
        take: 2,
      }),
      prisma.post.findMany({
        where: { isPublished: true, category: "PROCUREMENT" },
        orderBy: [{ createdAt: "desc" }],
        take: 1,
      }),
      prisma.post.findMany({
        where: { isPublished: true, category: "RECRUITMENT" },
        orderBy: [{ createdAt: "desc" }],
        take: 1,
      }),
      prisma.activity.findMany({
        where: { isPublished: true },
        include: {
          images: {
            orderBy: [{ sortOrder: "asc" }],
            take: 1,
          },
        },
        orderBy: [{ activityDate: "desc" }],
        take: 2,
      }),
    ]);
    postsToUse = [...latestPr, ...latestProc, ...latestRec];
    activitiesToUse = latestActs;
  }

  const bannerSlides: UnifiedHeroSlide[] = activeBanners.map((s) => ({
    id: `banner-${s.id}`,
    sourceType: "BANNER",
    sourceId: s.id,
    badgeLabel: "ประชาสัมพันธ์ รพ.",
    title: s.title,
    subtitle: s.subtitle || "",
    imageUrl: s.imageUrl,
    linkUrl: s.linkUrl || "#three-column-board",
    date: s.createdAt.toISOString(),
    isFeatured: true,
  }));

  const postSlides: UnifiedHeroSlide[] = postsToUse.map((post) => {
    const meta = CATEGORY_META[post.category] || CATEGORY_META.PR_NEWS;
    return {
      id: `post-${post.id}`,
      sourceType: post.category as UnifiedHeroSlide["sourceType"],
      sourceId: post.id,
      badgeLabel: meta.label,
      title: post.title,
      subtitle: post.summary || post.content.slice(0, 160),
      imageUrl: post.coverImage || meta.fallbackImage,
      linkUrl: "#news-section",
      date: post.createdAt.toISOString(),
      isFeatured: post.isFeatured,
    };
  });

  const activitySlides: UnifiedHeroSlide[] = activitiesToUse.map((act) => {
    const meta = CATEGORY_META.ACTIVITY;
    return {
      id: `activity-${act.id}`,
      sourceType: "ACTIVITY",
      sourceId: act.id,
      badgeLabel: meta.label,
      title: act.title,
      subtitle: act.summary || act.content.slice(0, 160),
      imageUrl: act.coverImage || act.images[0]?.imageUrl || meta.fallbackImage,
      linkUrl: `/activities/${act.id}`,
      date: act.activityDate.toISOString(),
      isFeatured: act.isFeatured,
    };
  });

  // จัดเรียงสลับหมวดหมู่ระหว่าง แบนเนอร์, ข่าว และกิจกรรม สูงสุด 6 รายการ
  const combined: UnifiedHeroSlide[] = [];
  const buckets = [bannerSlides, postSlides, activitySlides];
  const maxLen = Math.max(...buckets.map((b) => b.length), 0);

  for (let i = 0; i < maxLen; i++) {
    for (const bucket of buckets) {
      if (bucket[i] && combined.length < MAX_HERO_SLIDES) {
        combined.push(bucket[i]);
      }
    }
    if (combined.length >= MAX_HERO_SLIDES) break;
  }

  return NextResponse.json(combined.slice(0, MAX_HERO_SLIDES), {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
