import type { Metadata } from "next";
import { TruthCardView } from "@/components/truth-card/truth-card-view";

export const metadata: Metadata = {
  title: "XAI Truth Card",
  description:
    "คำอธิบายผลการตรวจ สัญญาณที่พบ น้ำหนักของแต่ละกติกา และขั้นตอนตรวจต่อด้วย SIFT",
};

export default async function TruthCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TruthCardView id={id} />;
}
