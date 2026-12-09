import type { Metadata } from "next";
import { HistoryView } from "@/components/history/history-view";

export const metadata: Metadata = {
  title: "ประวัติการตรวจ",
  description:
    "ดูผลการตรวจข้อความและภาพทั้งหมดที่เก็บไว้ในเบราว์เซอร์นี้ พร้อมตัวกรอง การส่งออก CSV/JSON และการลบข้อมูล",
};

export default function HistoryPage() {
  return <HistoryView />;
}
