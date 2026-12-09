import type { Metadata } from "next";
import { AdminView } from "@/components/admin/admin-view";

export const metadata: Metadata = {
  title: "จัดการระบบ",
  description:
    "ปรับความไวของเอนจิน กติกาการวิเคราะห์ และจัดการข้อมูลที่เก็บในเบราว์เซอร์นี้ — ไม่ใช่ระบบหลังบ้านหรือการยืนยันตัวตน",
};

export default function AdminPage() {
  return <AdminView />;
}
