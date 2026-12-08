import axios from "axios";

<<<<<<< HEAD
const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH || "/ythweb";
export const BASE_PATH =
  rawBasePath === "/" ? "" : rawBasePath.replace(/\/+$/, "");

const rawApiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || `${BASE_PATH}/api`;
export const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, "");
=======
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "/ythweb";
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || `${BASE_PATH}/api`;
>>>>>>> a889481a6ccb54a4a78ea284a3377bfd463eb21d

/**
 * แปลง Path ไฟล์ใน public/ (เช่น /images/logo/logo-icon.svg หรือ /uploads/xxx.jpg)
 * ให้มี prefix /ythweb อัตโนมัติ (ยกเว้นลิงก์ http/https ภายนอก)
 */
export function withBasePath(path?: string | null): string {
  if (!path) return "";
<<<<<<< HEAD
  const trimmed = path.trim();
  if (!trimmed) return "";

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("#")
  ) {
    return trimmed;
  }

  if (
    BASE_PATH &&
    (trimmed === BASE_PATH || trimmed.startsWith(`${BASE_PATH}/`))
  ) {
    return trimmed;
  }

  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
=======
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
>>>>>>> a889481a6ccb54a4a78ea284a3377bfd463eb21d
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

<<<<<<< HEAD
// Request Interceptor: จัดการ FormData อัตโนมัติเมื่ออัปโหลดรูปภาพ/เอกสาร
api.interceptors.request.use((config) => {
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    if (config.headers) {
      delete config.headers["Content-Type"];
    }
  }
  return config;
});

=======
>>>>>>> a889481a6ccb54a4a78ea284a3377bfd463eb21d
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
