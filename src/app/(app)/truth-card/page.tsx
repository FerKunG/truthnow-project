import type { Metadata } from "next";
import { Suspense } from "react";
import { TruthCardPageClient } from "@/components/truth-card/truth-card-page-client";

export const metadata: Metadata = {
  title: "XAI Truth Card",
  description:
    "คำอธิบายผลการตรวจ สัญญาณที่พบ น้ำหนักของแต่ละกติกา และขั้นตอนตรวจต่อด้วย SIFT",
};

export default function TruthCardPage() {
  return (
    <Suspense fallback={<main className="p-6">กำลังโหลดผลตรวจ…</main>}>
      <TruthCardPageClient />
    </Suspense>
  );
}