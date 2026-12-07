export interface PostItem {
  id: string;
  title: string;
  category: string;
  summary?: string;
  content: string;
  coverImage?: string;
  attachmentUrl?: string;
  videoUrl?: string;
  isFeatured?: boolean;
}

export interface SlideItem {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  linkUrl?: string;
  sortOrder: number;
  isActive?: boolean;
}

export interface AppItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  href: string;
  badge: string;
  iconName: string;
  iconUrl?: string | null;
  gradient: string;
  sortOrder: number;
}
