import { describe, expect, it } from "vitest";
import {
  PUBLISHER_TIER_LABEL,
  TRUSTED_PUBLISHERS,
  matchPublisher,
  publisherTierOf,
  rankEvidence,
  sourceModeLabel,
} from "@/lib/publishers";
import { applyEvidence } from "@/lib/evidence";
import type { AnalysisResult, EvidenceBundle, EvidenceItem } from "@/lib/types";

function item(overrides: Partial<EvidenceItem>): EvidenceItem {
  return {
    id: overrides.url ?? "https://example.test/x",
    claimReviewed: "ข้อกล่าวอ้างตัวอย่าง",
    rating: "ไม่ระบุ",
    ratingGroup: "unrated",
    publisher: "ตัวอย่าง",
    url: "https://example.test/x",
    title: "บทความตัวอย่าง",
    similarity: 80,
    ...overrides,
  };
}

function baseResult(overrides: Partial<AnalysisResult> = {}): AnalysisResult {
  return {
    category: "health",
    verdict: "unverified",
    riskScore: 10,
    confidence: 60,
    claim: "ข้อกล่าวอ้างตัวอย่างที่ยาวพอ",
    summary: "สรุปจากกติกาในเครื่อง",
    signals: [],
    sources: [],
    engineVersion: "TN-LX 1.0.0",
    sensitivity: "balanced",
    context: "claim",
    basis: "language",
    ...overrides,
  };
}

function bundle(items: EvidenceItem[]): EvidenceBundle {
  return {
    status: "found",
    provider: "google-factcheck",
    query: "ข้อกล่าวอ้างตัวอย่างที่ยาวพอ",
    language: "th",
    items,
    fetchedAt: new Date().toISOString(),
    note: "ทดสอบ",
  };
}

describe("publisher allow-list", () => {
  it("matches Thai PBS Verify by review URL", () => {
    const entry = matchPublisher("https://www.thaipbs.or.th/verify/news/123");
    expect(entry?.id).toBe("thaipbs-verify");
    expect(entry?.tier).toBe("thai-factcheck");
  });

  it("matches NBT and Thai Rath TV as Thai media", () => {
    expect(publisherTierOf({ url: "https://www.nbt.or.th/news/1" })).toBe("thai-media");
    expect(publisherTierOf({ url: "https://tv.thairath.co.th/clip/1" })).toBe(
      "thai-media",
    );
  });

  it("matches by publisher name when the URL is missing", () => {
    expect(publisherTierOf({ publisher: "Thai PBS Verify" })).toBe("thai-factcheck");
  });

  it("falls back to `other` for unknown publishers", () => {
    expect(publisherTierOf({ url: "https://unknown-blog.example/post" })).toBe("other");
    expect(PUBLISHER_TIER_LABEL.other.label).toBe("ผู้เผยแพร่อื่น");
  });

  it("has unique ids and no duplicate hosts across entries", () => {
    const ids = TRUSTED_PUBLISHERS.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of TRUSTED_PUBLISHERS) {
      expect(entry.hosts.length).toBeGreaterThan(0);
      expect(entry.hosts.every((host) => host === host.toLowerCase())).toBe(true);
    }
  });
});

describe("rankEvidence", () => {
  const thai = item({
    id: "thai",
    url: "https://www.thaipbs.or.th/verify/a",
    publisher: "Thai PBS Verify",
    similarity: 60,
  });
  const intl = item({
    id: "intl",
    url: "https://www.snopes.com/fact-check/a",
    publisher: "Snopes",
    similarity: 62,
  });
  const unknown = item({
    id: "unknown",
    url: "https://unknown-blog.example/a",
    publisher: "บล็อกนิรนาม",
    similarity: 90,
  });

  it("lifts Thai fact-checkers above slightly closer foreign articles", () => {
    const ranked = rankEvidence([intl, thai], "thai-first");
    expect(ranked[0].id).toBe("thai");
  });

  it("keeps pure similarity order in `all` mode", () => {
    const ranked = rankEvidence([thai, intl, unknown], "all");
    expect(ranked.map((entry) => entry.id)).toEqual(["unknown", "intl", "thai"]);
  });

  it("hides non-Thai publishers in `thai-only` mode", () => {
    const ranked = rankEvidence([thai, intl, unknown], "thai-only");
    expect(ranked.map((entry) => entry.id)).toEqual(["thai"]);
  });

  it("labels each mode in Thai", () => {
    expect(sourceModeLabel("thai-first")).toBe("สื่อไทยก่อน");
    expect(sourceModeLabel("thai-only")).toBe("เฉพาะสื่อไทยที่จัดชั้น");
    expect(sourceModeLabel("all")).toBe("ทุกแหล่งตามความใกล้เคียง");
  });
});

describe("applyEvidence with source modes", () => {
  const thaiSupports = item({
    id: "thai",
    url: "https://www.thaipbs.or.th/verify/a",
    publisher: "Thai PBS Verify",
    rating: "จริง",
    ratingGroup: "supports",
    similarity: 70,
  });
  const foreignRefutes = item({
    id: "intl",
    url: "https://www.snopes.com/fact-check/a",
    publisher: "Snopes",
    rating: "False",
    ratingGroup: "refutes",
    similarity: 72,
  });

  it("uses the Thai supporting article first in `thai-first` mode", () => {
    const result = applyEvidence(baseResult(), bundle([foreignRefutes, thaiSupports]), "thai-first");
    // Conflicting groups still surface honestly as "unverified".
    expect(result.verdict).toBe("unverified");
    expect(result.basis).toBe("mixed");
    expect(result.evidence?.items[0].id).toBe("thai");
  });

  it("reports `none` when `thai-only` hides every article", () => {
    const result = applyEvidence(baseResult(), bundle([foreignRefutes]), "thai-only");
    expect(result.evidence?.status).toBe("none");
    expect(result.evidence?.items).toEqual([]);
    expect(result.evidence?.note).toContain("ถูกซ่อนตามการตั้งค่า");
    expect(result.basis).toBe("language");
  });

  it("never turns a hidden article into a misleading verdict", () => {
    const result = applyEvidence(baseResult(), bundle([foreignRefutes]), "thai-only");
    expect(result.verdict).toBe("unverified");
  });

  it("keeps the raw publisher rating untouched in every mode", () => {
    for (const mode of ["thai-first", "thai-only", "all"] as const) {
      const result = applyEvidence(baseResult(), bundle([foreignRefutes]), mode);
      const found = result.evidence?.items.find((entry) => entry.id === "intl");
      if (found) expect(found.rating).toBe("False");
    }
  });
});
