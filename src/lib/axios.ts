import axios from "axios";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "/ythweb";
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || `${BASE_PATH}/api`;

/**
 * แปลง Path ไฟล์ใน public/ (เช่น /images/logo/logo-icon.svg หรือ /uploads/xxx.jpg)
 * ให้มี prefix /ythweb อัตโนมัติ (ยกเว้นลิงก์ http/https ภายนอก)
 */
export function withBasePath(path?: string | null): string {
  if (!path) return "";
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:") ||
    path.startsWith("#")
  ) {
    return path;
  }
  if (BASE_PATH && path.startsWith(`${BASE_PATH}/`)) {
    return path;
  }
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH}${cleanPath}`;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
  },
});

// Response Interceptor สำหรับจัดการ Error กลาง
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }
    const message =
      error?.response?.data?.error ||
      error?.message ||
      "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์";
    return Promise.reject(Object.assign(error, { friendlyMessage: message }));
  },
);
