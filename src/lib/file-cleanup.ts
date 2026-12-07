import { unlink } from "fs/promises";
import path from "path";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "/ythweb";

/**
 * แปลง URL ที่เก็บในฐานข้อมูล (เช่น /uploads/xxx.jpg หรือ /ythweb/uploads/xxx.jpg)
 * ให้เป็น Path จริงในโฟลเดอร์ public/uploads/ และสั่งลบออกจากดิสก์
 */
export async function deleteUploadedFile(
  fileUrl?: string | null,
): Promise<void> {
  if (!fileUrl) return;

  // ข้ามลิงก์ภายนอกหรือ Data URI
  if (
    fileUrl.startsWith("http://") ||
    fileUrl.startsWith("https://") ||
    fileUrl.startsWith("data:")
  ) {
    return;
  }

  let normalized = fileUrl.trim();
  if (BASE_PATH && normalized.startsWith(`${BASE_PATH}/`)) {
    normalized = normalized.slice(BASE_PATH.length);
  }

  // อนุญาตให้ลบเฉพาะไฟล์ในโฟลเดอร์ /uploads/ เท่านั้นเพื่อความปลอดภัย
  if (!normalized.startsWith("/uploads/")) {
    return;
  }

  const fileName = path.basename(normalized);
  if (!fileName || fileName === "." || fileName === "..") {
    return;
  }

  const fullPath = path.join(process.cwd(), "public", "uploads", fileName);
  try {
    await unlink(fullPath);
  } catch {
    // ข้ามหากไฟล์ถูกลบไปแล้วหรือไม่มีอยู่จริง
  }
}
