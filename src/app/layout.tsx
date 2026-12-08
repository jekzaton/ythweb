import type { Metadata } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "โรงพยาบาลยางตลาด",
  description:
    "ข่าวประชาสัมพันธ์ จัดซื้อจัดจ้าง รับสมัครงาน เภสัชสารสนเทศ และวิดีทัศน์สุขภาพ",
  icons: {
    icon: "/ythweb/images/logo/logo-icon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body
        className={`${prompt.className} bg-slate-50 text-slate-800 antialiased`}
      >
        {children}
        <ToastContainer
          position="top-right"
          autoClose={3000}
          newestOnTop
          closeOnClick
          pauseOnHover
          toastClassName="!bg-white/95 !backdrop-blur-md !text-slate-800 !border !border-slate-200 !rounded-xl !shadow-lg"
        />
      </body>
    </html>
  );
}
