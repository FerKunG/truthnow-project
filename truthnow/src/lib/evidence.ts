import {
  rankEvidence,
  sourceModeLabel,
} from "@/lib/publishers";
import type {
  AnalysisResult,
  EvidenceBundle,
  EvidenceItem,
  EvidenceRating,
  EvidenceSourceMode,
} from "@/lib/types";

export const EVIDENCE_PROVIDER_LABEL = "Google Fact Check Tools API";
export const EVIDENCE_RELEVANCE_THRESHOLD = 45;
export const EVIDENCE_MAX_QUERY_LENGTH = 320;

const RATING_TERMS: Record<Exclude<EvidenceRating, "unrated">, string[]> = {
  refutes: [
    "ข่าวปลอม",
    "ข้อมูลเท็จ",
    "เท็จ",
    "ไม่จริง",
    "ไม่เป็นความจริง",
    "ไม่ถูกต้อง",
    "ผิด",
    "บิดเบือน",
    "หลอกลวง",
    "แอบอ้าง",
    "ทำให้เข้าใจผิด",
    "เข้าใจผิด",
    "ไม่มีหลักฐาน",
    "ขาดหลักฐาน",
    "false",
    "fake",
    "hoax",
    "misleading",
    "incorrect",
    "untrue",
    "pants on fire",
    "fabricated",
    "manipulated",
    "distorted",
    "scam",
    "no evidence",
    "not true",
    "not real",
    "not supported",
  ],
  mixed: [
    "จริงบางส่วน",
    "บางส่วน",
    "ขาดบริบท",
    "ไม่ชัด",
    "ยังสรุปไม่ได้",
    "ยังไม่ยืนยัน",
    "ปนกัน",
    "mixed",
    "mixture",
    "half true",
    "partly",
    "missing context",
    "needs context",
    "needs more context",
    "unproven",
    "unclear",
  ],
  supports: [
    "จริง",
    "ถูกต้อง",
    "ยืนยัน",
    "true",
    "correct",
    "accurate",
    "confirmed",
    "mostly true",
    "supported",
  ],
};

/**
 * Maps a publisher's free-text rating into a coarse group for layout and
 * ordering. The raw rating is always kept and shown next to the article.
 */
export function classifyRating(raw: string): EvidenceRating {
  const value = raw.trim().toLowerCase();
  if (!value) return "unrated";
  for (const group of ["refutes", "mixed", "supports"] as const) {
    if (RATING_TERMS[group].some((term) => value.includes(term))) {
      return group;
    }
  }
  return "unrated";
}

function normaliseForSimilarity(value: string): string {
  return value
    .toLowerCase()
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/[\s\p{P}\p{S}]+/gu, "");
}

function bigrams(value: string): Map<string, number> {
  const map = new Map<string, number>();
  if (value.length < 2) {
    map.set(value, 1);
    return map;
  }
  for (let index = 0; index < value.length - 1; index += 1) {
    const gram = value.slice(index, index + 2);
    map.set(gram, (map.get(gram) ?? 0) + 1);
  }
  return map;
}

/**
 * Character-bigram Dice coefficient. It works without word boundaries, which
 * matters for Thai text. This is a rough similarity signal, not a probability.
 */
export function similarityScore(left: string, right: string): number {
  const a = normaliseForSimilarity(left);
  const b = normaliseForSimilarity(right);
  if (!a || !b) return 0;
  if (a === b) return 100;

  const gramsA = bigrams(a);
  const gramsB = bigrams(b);
  let totalA = 0;
  let totalB = 0;
  let overlap = 0;

  for (const count of gramsA.values()) totalA += count;
  for (const count of gramsB.values()) totalB += count;
  for (const [gram, count] of gramsA) {
    overlap += Math.min(count, gramsB.get(gram) ?? 0);
  }

  return Math.round((2 * overlap) / (totalA + totalB) * 100);
}

export function isRelevantEvidence(item: EvidenceItem): boolean {
  return item.similarity >= EVIDENCE_RELEVANCE_THRESHOLD;
}

/**
 * Removes framing that lowers search quality, such as “ตรวจสอบแล้วพบว่า”
 * and “อย่าแชร์ต่อ”. The original claim is still shown separately in the UI.
 */
export function cleanEvidenceQuery(raw: string): string {
  let value = raw
    .replace(/https?:\/\/[^\s<>"')\]]+/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const prefixes = [
    /^(?:ตรวจสอบแล้วพบว่า|ผลการตรวจสอบ(?:พบว่า)?|ผลตรวจสอบ(?:พบว่า)?)\s*/i,
    /^(?:ศูนย์ต่อต้านข่าวปลอม|ศูนย์ตรวจสอบข้อเท็จจริง)\s*(?:ได้)?\s*(?:ตรวจสอบ)?\s*(?:พบว่า)?\s*/i,
    /^(?:บทความนี้|ข้อมูลนี้)\s*(?:เป็น|ถูกตรวจสอบว่า)\s*/i,
  ];
  for (const pattern of prefixes) {
    value = value.replace(pattern, "");
  }

  const suffixes = [
    /\s*(?:เป็นข่าวปลอม|เป็นข้อมูลเท็จ|เป็นความเท็จ|ไม่เป็นความจริง|ไม่จริง)\s*$/i,
    /\s*(?:อย่าแชร์ต่อ|อย่าส่งต่อ|แชร์ต่อก่อนถูกลบ|แชร์ต่อให้ทุกคน|รีบแชร์ต่อ).*$/i,
  ];
  for (const pattern of suffixes) {
    value = value.replace(pattern, "");
  }

  value = value.replace(/^[“"「『]+|[”"」』]+$/g, "").trim();
  if (value.length < 8) {
    value = raw.replace(/\s+/g, " ").trim();
  }
  return value.slice(0, EVIDENCE_MAX_QUERY_LENGTH);
}

export function makeEvidenceError(
  query: string,
  message: string,
  status: "error" = "error",
): EvidenceBundle {
  return {
    status,
    provider: "google-factcheck",
    query,
    language: "th",
    items: [],
    fetchedAt: new Date().toISOString(),
    note: "ไม่สามารถดึงหลักฐานภายนอกได้ในขณะนี้ ผลด้านบนจึงมาจากกติกาในเครื่องเท่านั้น",
    error: message,
  };
}

export interface EvidenceRequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

/**
 * Client-side request to this app's server route. The API key never reaches
 * the browser. A failed lookup returns a normal bundle with status "error"
 * rather than throwing, so the local result can still be saved and explained.
 */
export async function requestEvidence(
  claim: string,
  options: EvidenceRequestOptions = {},
): Promise<EvidenceBundle | null> {
  const query = cleanEvidenceQuery(claim);
  if (!query) return null;

  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? 9000,
  );
  const abortFromCaller = () => controller.abort();
  options.signal?.addEventListener("abort", abortFromCaller, { once: true });

  try {
    const response = await fetch("/api/evidence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claim: query }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as
      | (EvidenceBundle & { error?: string })
      | null;

    if (!response.ok) {
      return makeEvidenceError(
        query,
        data?.error ?? `เซิร์ฟเวอร์ค้นหลักฐานตอบกลับสถานะ ${response.status}`,
      );
    }
    if (!data || typeof data.status !== "string") {
      return makeEvidenceError(query, "รูปแบบผลตอบกลับจากเซิร์ฟเวอร์ไม่ถูกต้อง");
    }
    return data;
  } catch {
    return makeEvidenceError(
      query,
      controller.signal.aborted
        ? "หมดเวลาค้นหลักฐานหรือคำขอถูกยกเลิก"
        : "เชื่อมต่อบริการค้นหลักฐานไม่ได้",
    );
  } finally {
    window.clearTimeout(timeout);
    options.signal?.removeEventListener("abort", abortFromCaller);
  }
}

function formatCitation(item: EvidenceItem): string {
  return `“${item.title}” โดย ${item.publisher} (คำตัดสิน: ${item.rating})`;
}

/**
 * Combines the local language result with externally retrieved fact-check
 * articles. The raw publisher rating is always quoted; TruthNOW never turns
 * its own rules into a claim that something is true or false.
 *
 * `mode` only reorders (or, for `thai-only`, hides) articles. It never changes
 * what a publisher actually said.
 */
export function applyEvidence(
  base: AnalysisResult,
  evidence: EvidenceBundle | null,
  mode: EvidenceSourceMode = "thai-first",
): AnalysisResult {
  if (!evidence) {
    return { ...base, basis: base.basis ?? "language" };
  }

  const ranked =
    evidence.status === "found"
      ? rankEvidence(evidence.items, mode)
      : evidence.items;
  const hiddenByMode =
    evidence.status === "found" &&
    evidence.items.length > 0 &&
    ranked.length === 0;

  const bundle: EvidenceBundle = hiddenByMode
    ? {
        ...evidence,
        status: "none",
        items: [],
        note: `พบ ${evidence.items.length} บทความ แต่ไม่มีฉบับจากสื่อไทยที่จัดชั้น — ถูกซ่อนตามการตั้งค่า “${sourceModeLabel(mode)}” ไม่ได้หมายความว่าข้อความจริงหรือเท็จ`,
      }
    : { ...evidence, items: ranked };

  if (base.verdict === "insufficient") {
    return { ...base, evidence: bundle, basis: "insufficient" };
  }

  if (bundle.status !== "found") {
    return {
      ...base,
      evidence: bundle,
      basis: base.context === "debunk" ? "context" : (base.basis ?? "language"),
    };
  }

  const relevant = bundle.items.filter(isRelevantEvidence);
  const refutes = relevant.filter((item) => item.ratingGroup === "refutes");
  const supports = relevant.filter((item) => item.ratingGroup === "supports");
  const mixed = relevant.filter((item) => item.ratingGroup === "mixed");
  const top = relevant[0];

  if (!top) {
    const suffix =
      bundle.items.length > 0
        ? " ระบบพบบทความที่อาจเกี่ยวข้อง แต่ความใกล้เคียงกับข้อกล่าวอ้างยังต่ำ จึงไม่นำมาใช้เป็นหลักฐาน"
        : " ระบบค้นฐานข้อมูล Fact Check แล้วไม่พบข้อกล่าวอ้างนี้ — ไม่ได้แปลว่าข้อความจริงหรือเท็จ";
    return {
      ...base,
      evidence: bundle,
      basis: base.context === "debunk" ? "context" : (base.basis ?? "language"),
      summary: `${base.summary}${suffix}`,
    };
  }

  let verdict = base.verdict;
  let confidence = base.confidence;
  let basis: AnalysisResult["basis"] = "evidence";
  let summary: string;

  if (refutes.length > 0 && supports.length > 0) {
    verdict = "unverified";
    basis = "mixed";
    confidence = Math.max(confidence, 72);
    summary = `พบบทความตรวจสอบที่เกี่ยวข้องแต่คำตัดสินขัดแย้งกัน (${refutes.length} รายการชี้ว่าไม่จริง, ${supports.length} รายการสนับสนุน) ตัวอย่างที่ใกล้ที่สุด: ${formatCitation(top)} — ควรเปิดอ่านทุกบทความและตรวจว่าตรวจข้อกล่าวอ้างเดียวกันหรือไม่`;
  } else if (refutes.length > 0) {
    if (base.context === "debunk") {
      verdict = "unverified";
      basis = "mixed";
      confidence = Math.max(confidence, 80);
      summary = `ข้อความนี้มีบริบทตรวจสอบ/เตือนภัย และพบบทความตรวจสอบที่เกี่ยวข้อง: ${formatCitation(refutes[0])} ระบบไม่นำผลนี้ไปตัดสินตัวผู้โพสต์ — ควรเปิดบทความต้นฉบับและตรวจว่าข้อความที่ถูกยกมาตรงกันหรือไม่`;
    } else {
      verdict = "misleading";
      basis = "evidence";
      confidence = Math.max(confidence, 86);
      summary = `พบบทความตรวจสอบที่เกี่ยวข้อง ${refutes.length} รายการ และบทความที่ใกล้ที่สุดจัดว่า “${refutes[0].rating}”: ${formatCitation(refutes[0])} ระบบอ้างเฉพาะคำตัดสินของผู้เผยแพร่บทความนั้น — ควรเปิดอ่านต้นฉบับและตรวจวันที่ก่อนสรุป`;
    }
  } else if (supports.length > 0 && mixed.length > 0) {
    verdict = "unverified";
    basis = "mixed";
    confidence = Math.max(confidence, 74);
    summary = `พบบทความที่สนับสนุนข้อกล่าวอ้าง แต่ก็พบบทความที่ชี้ว่ายังขาดบริบทหรือสรุปไม่ได้ ตัวอย่าง: ${formatCitation(supports[0])} — ควรเปิดอ่านทั้งสองฝ่ายก่อนใช้ผล`;
  } else if (supports.length > 0) {
    if (base.verdict === "misleading" || base.context === "debunk") {
      verdict = "unverified";
      basis = "mixed";
      confidence = Math.max(confidence, 72);
      summary =
        base.context === "debunk"
          ? `ข้อความนี้มีบริบทตรวจสอบ/เตือนภัย แต่พบบทความที่สนับสนุนข้อกล่าวอ้าง: ${formatCitation(supports[0])} ควรตรวจบริบท วันที่ และว่าบทความนั้นกล่าวถึงข้อความเดียวกันหรือไม่`
          : `พบบทความที่สนับสนุนข้อกล่าวอ้าง: ${formatCitation(supports[0])} แต่ข้อความยังมีสัญญาณชี้นำเกินเกณฑ์ — ควรเปิดอ่านทั้งบทความและต้นฉบับก่อนสรุป`;
    } else {
      verdict = "verified";
      basis = "evidence";
      confidence = Math.max(confidence, 84);
      summary = `พบบทความตรวจสอบที่สนับสนุนข้อกล่าวอ้าง ${supports.length} รายการ: ${formatCitation(supports[0])} “พบแหล่งอ้างอิง” หมายถึงพบบทความให้เปิดอ่าน ไม่ได้แปลว่าทุกถ้อยคำในข้อความจริง`;
    }
  } else if (mixed.length > 0) {
    verdict = base.verdict === "misleading" ? "misleading" : "unverified";
    basis = "mixed";
    confidence = Math.max(confidence, 68);
    summary = `พบบทความตรวจสอบที่เกี่ยวข้อง แต่คำตัดสินระบุว่ายังสรุปไม่ได้หรือจริงบางส่วน: ${formatCitation(mixed[0])} — ควรเปิดอ่านรายละเอียดและตรวจบริบท`;
  } else {
    basis = base.basis ?? "language";
    summary = `${base.summary} ระบบพบบทความที่เกี่ยวข้อง แต่ไม่มีคำตัดสินที่ใช้จัดกลุ่มได้`;
  }

  return {
    ...base,
    verdict,
    confidence,
    summary,
    evidence: bundle,
    basis,
  };
}
