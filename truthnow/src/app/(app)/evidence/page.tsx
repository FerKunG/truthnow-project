import type { Metadata } from "next";
import { EvidenceExplorer } from "@/components/evidence/evidence-explorer";

export const metadata: Metadata = {
  title: "คลังแหล่งข้อมูล",
  description:
    "คลังองค์กรและเครื่องมือตรวจสอบข้อเท็จจริงจริง พร้อมเครื่องตรวจชั้นของโดเมนและนิยามสถานะที่ใช้ทั้งระบบ",
};

export default function EvidencePage() {
  return <EvidenceExplorer />;
}
