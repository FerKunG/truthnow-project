import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export const metadata: Metadata = {
  title: "ภาพรวมศูนย์ตรวจสอบ",
  description:
    "ติดตามผลการตรวจในเบราว์เซอร์ เริ่มตรวจข้อกล่าวอ้างใหม่ และสำรวจชุดข้อมูลตัวอย่างสำหรับสาธิต",
};

export default function DashboardPage() {
  return <DashboardView />;
}
