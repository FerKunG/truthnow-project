import type { Metadata } from "next";
import { TrendsView } from "@/components/trends/trends-view";

export const metadata: Metadata = {
  title: "แนวโน้มหัวข้อ",
  description:
    "อ่านการเปลี่ยนแปลงของปริมาณการตรวจ สัดส่วนสถานะ และหมวดเนื้อหาที่ต้องจับตา โดยแยกข้อมูลในเครื่องออกจากชุดตัวอย่าง",
};

export default function TrendsPage() {
  return <TrendsView />;
}
