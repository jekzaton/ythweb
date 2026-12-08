export interface Slide {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
}

export interface Post {
  id: string;
  title: string;
  category: string;
  summary?: string | null;
  content: string;
  coverImage?: string | null;
  attachmentUrl?: string | null;
  videoUrl?: string | null;
  viewCount: number;
  publishedAt: string;
}

export interface PostStats {
  total: number;
  procurement: number;
  recruitment: number;
}
