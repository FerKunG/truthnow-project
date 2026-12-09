import type { Metadata } from "next";
import { ImageVerifier } from "@/components/image/image-verifier";

export const metadata: Metadata = {
  title: "ตรวจสอบภาพ",
  description:
    "ตรวจ metadata, EXIF และ SHA-256 ของภาพในเบราว์เซอร์ พร้อมขอบเขตที่ชัดเจนว่าไม่ได้ค้นภาพย้อนกลับ",
};

export default function VerifyImagePage() {
  return <ImageVerifier />;
}
