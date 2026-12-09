import type { Metadata } from "next";
import { HeatmapExplorer } from "@/components/heatmap/heatmap-explorer";

export const metadata: Metadata = {
  title: "แผนที่สัญญาณ",
  description:
    "สำรวจการกระจายของสัญญาณตัวอย่างตาม 77 จังหวัด พร้อมตัวกรองภูมิภาคและหมวดเนื้อหา",
};

export default function HeatmapPage() {
  return <HeatmapExplorer />;
}
