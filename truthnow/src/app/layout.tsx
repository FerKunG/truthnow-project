import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai, Space_Grotesk } from "next/font/google";
import { AppProvider } from "@/lib/store";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const thai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-thai",
  display: "swap",
});

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TruthNOW — ตรวจสอบข้อกล่าวอ้างอย่างโปร่งใส",
    template: "%s · TruthNOW",
  },
  description:
    "พื้นที่ทำงานตรวจสอบข้อกล่าวอ้างด้วยสัญญาณที่อธิบายได้ วิเคราะห์ข้อความและ metadata ของภาพในเบราว์เซอร์ พร้อมแผนที่สัญญาณและคลังแหล่งข้อมูลที่ตรวจสอบได้",
  applicationName: "TruthNOW",
  authors: [{ name: "TruthNOW" }],
  keywords: [
    "ตรวจสอบข่าว",
    "ข่าวปลอม",
    "Fact check",
    "Explainable AI",
    "SIFT",
    "สื่อสารมวลชน",
  ],
  openGraph: {
    title: "TruthNOW — แยกข้อเท็จจริงจากเสียงรบกวน",
    description:
      "AI-assisted claim analysis with explainable signals. วิเคราะห์ในเครื่อง อธิบายทุกสัญญาณ และไม่สร้างหลักฐานขึ้นเอง",
    type: "website",
    locale: "th_TH",
    siteName: "TruthNOW",
  },
  twitter: {
    card: "summary_large_image",
    title: "TruthNOW — แยกข้อเท็จจริงจากเสียงรบกวน",
    description:
      "พื้นที่ทำงานตรวจสอบข้อกล่าวอ้างด้วยสัญญาณที่อธิบายได้ สำหรับพลเมืองและทีมข่าว",
  },
};

export const viewport: Viewport = {
  themeColor: "#F4F7FC",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th" className={`${thai.variable} ${display.variable}`}>
      <body>
        <a
          href="#main-content"
          className="fixed left-3 top-3 z-[100] -translate-y-[160%] rounded-md bg-navy-900 px-4 py-2 text-sm font-semibold text-white shadow-lg transition-transform focus:translate-y-0"
        >
          ข้ามไปยังเนื้อหาหลัก
        </a>
        <AppProvider>
          <TooltipProvider delayDuration={180}>{children}</TooltipProvider>
          <Toaster />
        </AppProvider>
      </body>
    </html>
  );
}
