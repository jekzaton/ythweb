export const CATEGORIES = [
  { id: "ALL", label: "ทั้งหมด" },
  { id: "PR_NEWS", label: "ข่าวประชาสัมพันธ์" },
  { id: "PROCUREMENT", label: "จัดซื้อจัดจ้าง" },
  { id: "RECRUITMENT", label: "รับสมัครงาน" },
  { id: "PHARMACY", label: "เภสัชสารสนเทศ" },
  { id: "VIDEO", label: "วิดีทัศน์ที่น่าสนใจ" },
] as const;

export function getCategoryLabel(category: string): string {
  return CATEGORIES.find((c) => c.id === category)?.label || category;
}

export function getYoutubeEmbedUrl(url?: string | null): string | null {
  if (!url) return null;
  const regExp =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regExp);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

// ==========================================
// ข้อมูลลิขสิทธิ์และเครดิตผู้พัฒนาระบบ (ห้ามแก้ไข)
// ==========================================
const EXPECTED_SIGNATURE = "QDIwMjYgQnkgVG9uVGhhbmF0bmluIHZlcnNpb24gMS4w";

export const APP_CREDITS = Object.freeze({
  year: "2026",
  author: "TonThanatnin",
  version: "1.0",
  label: "@2026 By TonThanatnin version 1.0",
});

export function verifyCreditIntegrity(text?: string): boolean {
  const target = (text ?? APP_CREDITS.label).trim();
  try {
    return (
      APP_CREDITS.label === "@2026 By TonThanatnin version 1.0" &&
      btoa(target) === EXPECTED_SIGNATURE
    );
  } catch {
    return false;
  }
}
