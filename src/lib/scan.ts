import { truncate } from "@/lib/constants";
import type { AnalysisResult, ImageReport, ScanRecord, ScanType } from "@/lib/types";

export function makeId(prefix = "scan"): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createScanRecord({
  type,
  input,
  result,
  image,
}: {
  type: ScanType;
  input: string;
  result: AnalysisResult;
  image?: ImageReport;
}): ScanRecord {
  const previewSource = input.trim() || image?.fileName || "ภาพที่อัปโหลด";
  return {
    ...result,
    id: makeId(),
    createdAt: new Date().toISOString(),
    type,
    input,
    inputPreview: truncate(previewSource, 180),
    image,
  };
}

export function shareTextForScan(scan: ScanRecord): string {
  const labels: Record<ScanRecord["verdict"], string> = {
    verified: "พบแหล่งอ้างอิง",
    misleading: "พบสัญญาณชวนเข้าใจผิด",
    unverified: "ยังตรวจสอบไม่ได้",
    insufficient: "ข้อมูลไม่พอ",
  };
  return [
    `TruthNOW · ${labels[scan.verdict]} · คะแนนสัญญาณภาษา ${scan.riskScore}/100`,
    "",
    `“${truncate(scan.claim, 220)}”`,
    "",
    scan.summary,
    "",
    scan.evidence?.status === "found" && scan.evidence.items[0]
      ? `บทความอ้างอิง: ${scan.evidence.items[0].title} — ${scan.evidence.items[0].publisher} (${scan.evidence.items[0].rating})\n${scan.evidence.items[0].url}`
      : "ไม่ได้ใช้หลักฐานจากฐานข้อมูล Fact Check ประกอบผลนี้",
    "",
    "คำตัดสินในบทความ Fact Check เป็นของผู้เผยแพร่แต่ละราย ไม่ใช่คำตัดสินของ TruthNOW",
  ].join("\n");
}
