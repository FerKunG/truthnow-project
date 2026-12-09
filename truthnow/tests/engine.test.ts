import { describe, expect, it } from "vitest";
import { analyzeClaim, detectDebunkContext } from "@/lib/analysis";
import {
  applyEvidence,
  classifyRating,
  cleanEvidenceQuery,
  isRelevantEvidence,
  similarityScore,
} from "@/lib/evidence";
import type { AnalysisResult, EvidenceBundle, EvidenceItem } from "@/lib/types";

/**
 * Labelled Thai corpus for the rule engine.
 *
 * Each case states what a careful human reviewer would expect from the engine:
 * - `misleading`  = language signals clearly pass the threshold
 * - `unverified`  = no decisive evidence either way
 * - `insufficient`= there is no checkable claim
 *
 * These labels are about the engine's own contract (language signals), not
 * about real-world truth. The engine is explicitly not a fact-checker.
 */
const CORPUS: {
  id: string;
  label: string;
  text: string;
  expectVerdict: AnalysisResult["verdict"];
  expectContext?: AnalysisResult["context"];
  notRules?: string[];
}[] = [
  {
    id: "health-miracle",
    label: "คำอ้างรักษามะเร็งด้วยมะนาว",
    text: "ดื่มน้ำมะนาวอุ่นทุกเช้า รักษามะเร็งได้ 100% ไม่ต้องฉีดยา ไม่ต้องกินยา แชร์ต่อก่อนถูกลบ",
    expectVerdict: "misleading",
    expectContext: "claim",
  },
  {
    id: "investment-scam",
    label: "ชักชวนลงทุนการันตีกำไร",
    text: "ลงทุนเพียง 5,000 บาท รับผลตอบแทน 30% ต่อเดือน การันตีคืนทุน ฝากถอนอัตโนมัติ สมัครเลยก่อนเต็ม",
    expectVerdict: "misleading",
  },
  {
    id: "official-link-only",
    label: "ลิงก์ทางการแต่ยังไม่ได้อ่านเนื้อหา",
    text: "กรมควบคุมโรคออกประกาศเตือนประชาชนเรื่องไข้หวัดใหญ่ตามฤดูกาล ดูรายละเอียดได้ที่ประกาศบนเว็บไซต์ https://ddc.moph.go.th/",
    expectVerdict: "unverified",
  },
  {
    id: "unverified-report",
    label: "รายงานที่ยังไม่มีต้นทาง",
    text: "มีรายงานว่าพบชายปริศนาแจกเงินที่จังหวัดระยอง เมื่อคืนนี้ มีคนเห็นหลายคนแต่ยังไม่มีประกาศจากหน่วยงานใด",
    expectVerdict: "unverified",
  },
  {
    id: "short-question",
    label: "คำถามล้วน ไม่มีข้อกล่าวอ้าง",
    text: "ข่าวนี้จริงหรือเปล่า?",
    expectVerdict: "insufficient",
  },
  {
    id: "debunk-quote",
    label: "บทความตรวจสอบที่ยกคำกล่าวอ้างเท็จมาเตือน",
    text: "ศูนย์ต่อต้านข่าวปลอม ตรวจสอบแล้วพบว่า “ดื่มน้ำมะนาวอุ่นทุกเช้ารักษามะเร็งได้ 100% ไม่ต้องกินยา” เป็นข่าวปลอม อย่าแชร์ต่อ",
    expectVerdict: "unverified",
    expectContext: "debunk",
    notRules: ["health-miracle", "absolute-claim"],
  },
  {
    id: "negated-claim",
    label: "งานวิจัยบอกว่าไม่ได้ผลทุกคน",
    text: "งานวิจัยชี้ว่าวิธีนี้ไม่ได้ผลทุกคน ควรปรึกษาแพทย์ก่อนใช้เสมอ",
    expectVerdict: "unverified",
    notRules: ["absolute-claim"],
  },
];

describe("analyzeClaim — labelled Thai corpus", () => {
  for (const item of CORPUS) {
    it(`${item.id}: ${item.label}`, () => {
      const result = analyzeClaim(item.text);
      expect(result.verdict).toBe(item.expectVerdict);
      if (item.expectContext) {
        expect(result.context).toBe(item.expectContext);
      }
      for (const ruleId of item.notRules ?? []) {
        expect(
          result.signals.some((signal) => signal.ruleId === ruleId),
          `unexpected rule ${ruleId} in ${item.id}`,
        ).toBe(false);
      }
    });
  }

  it("never returns verified from a link alone", () => {
    const result = analyzeClaim(CORPUS[2].text);
    expect(result.verdict).not.toBe("verified");
    expect(result.basis).toBe("language");
  });

  it("explains that a domain link is not enough", () => {
    const result = analyzeClaim(CORPUS[2].text);
    expect(result.summary).toContain("Fact Check");
  });

  it("detects strong debunk markers", () => {
    expect(detectDebunkContext(CORPUS[5].text).isDebunk).toBe(true);
    expect(detectDebunkContext(CORPUS[0].text).isDebunk).toBe(false);
  });

  it("prefers the quoted claim when the post is a warning", () => {
    const result = analyzeClaim(CORPUS[5].text);
    expect(result.claim).toContain("มะนาว");
    expect(result.claim).not.toContain("ศูนย์ต่อต้านข่าวปลอม");
  });

  it("marks insufficient text with basis insufficient", () => {
    const result = analyzeClaim(CORPUS[4].text);
    expect(result.basis).toBe("insufficient");
    expect(result.riskScore).toBe(0);
  });

  it("keeps the verdict vocabulary stable", () => {
    for (const item of CORPUS) {
      expect(["verified", "misleading", "unverified", "insufficient"]).toContain(
        analyzeClaim(item.text).verdict,
      );
    }
  });
});

describe("evidence rating classification", () => {
  it("maps Thai refutation wording to refutes", () => {
    expect(classifyRating("ข่าวปลอม")).toBe("refutes");
    expect(classifyRating("ข้อมูลเท็จ")).toBe("refutes");
    expect(classifyRating("ทำให้เข้าใจผิด")).toBe("refutes");
  });

  it("maps Thai support wording to supports", () => {
    expect(classifyRating("จริง")).toBe("supports");
    expect(classifyRating("ถูกต้อง")).toBe("supports");
  });

  it("maps partial wording to mixed", () => {
    expect(classifyRating("จริงบางส่วน")).toBe("mixed");
    expect(classifyRating("ขาดบริบท")).toBe("mixed");
  });

  it("leaves unknown ratings unrated", () => {
    expect(classifyRating("ไม่มีคำตัดสิน")).toBe("unrated");
    expect(classifyRating("")).toBe("unrated");
  });
});

describe("evidence similarity", () => {
  it("scores identical Thai text at 100", () => {
    expect(similarityScore("ดื่มน้ำมะนาวรักษามะเร็ง", "ดื่มน้ำมะนาวรักษามะเร็ง")).toBe(100);
  });

  it("scores unrelated text low", () => {
    expect(similarityScore("ดื่มน้ำมะนาวรักษามะเร็ง", "ราคาทองวันนี้ปรับขึ้น")).toBeLessThan(20);
  });

  it("ignores punctuation and spacing", () => {
    expect(similarityScore("ดื่มน้ำมะนาว รักษามะเร็ง!", "ดื่มน้ำมะนาวรักษามะเร็ง")).toBe(100);
  });

  it("treats near-duplicate Thai claims as relevant", () => {
    const score = similarityScore(
      "ดื่มน้ำมะนาวอุ่นทุกเช้ารักษามะเร็งได้ 100%",
      "น้ำมะนาวอุ่นรักษามะเร็งได้ 100% จริงหรือไม่",
    );
    expect(score).toBeGreaterThanOrEqual(45);
  });
});

describe("evidence query cleaning", () => {
  it("strips verification framing", () => {
    expect(cleanEvidenceQuery("ตรวจสอบแล้วพบว่า น้ำมะนาวรักษามะเร็ง")).toBe(
      "น้ำมะนาวรักษามะเร็ง",
    );
  });

  it("strips share-bait suffixes", () => {
    expect(cleanEvidenceQuery("น้ำมะนาวรักษามะเร็งได้ อย่าแชร์ต่อ")).toBe(
      "น้ำมะนาวรักษามะเร็งได้",
    );
  });

  it("strips quotes and URLs", () => {
    expect(cleanEvidenceQuery("“น้ำมะนาวรักษามะเร็ง” https://x.test/a")).toBe(
      "น้ำมะนาวรักษามะเร็ง",
    );
  });
});

function item(overrides: Partial<EvidenceItem> = {}): EvidenceItem {
  return {
    id: "https://example.test/a",
    claimReviewed: "ดื่มน้ำมะนาวรักษามะเร็ง",
    rating: "ข่าวปลอม",
    ratingGroup: "refutes",
    publisher: "ศูนย์ต่อต้านข่าวปลอม",
    url: "https://example.test/a",
    title: "ตรวจสอบข่าวน้ำมะนาวรักษามะเร็ง",
    reviewDate: "2026-01-01",
    similarity: 88,
    ...overrides,
  };
}

function bundle(
  items: EvidenceItem[],
  status: EvidenceBundle["status"] = "found",
): EvidenceBundle {
  return {
    status,
    provider: "google-factcheck",
    query: "ดื่มน้ำมะนาวรักษามะเร็ง",
    language: "th",
    items,
    fetchedAt: "2026-01-02T00:00:00.000Z",
    note: "test",
  };
}

describe("applyEvidence — verdict merging", () => {
  const base = analyzeClaim(CORPUS[0].text); // misleading, claim context

  it("marks a refuting article as misleading and cites it", () => {
    const merged = applyEvidence(base, bundle([item()]));
    expect(merged.verdict).toBe("misleading");
    expect(merged.basis).toBe("evidence");
    expect(merged.summary).toContain("ศูนย์ต่อต้านข่าวปลอม");
    expect(merged.evidence?.items).toHaveLength(1);
  });

  it("only returns verified when an article supports the claim", () => {
    const supporting = item({
      rating: "จริง",
      ratingGroup: "supports",
      id: "https://example.test/b",
      url: "https://example.test/b",
      title: "ตรวจสอบแล้วพบว่าข้อมูลถูกต้อง",
    });
    const merged = applyEvidence(
      { ...base, verdict: "unverified", riskScore: 20 },
      bundle([supporting]),
    );
    expect(merged.verdict).toBe("verified");
    expect(merged.basis).toBe("evidence");
  });

  it("keeps unverified when evidence is absent", () => {
    const merged = applyEvidence(base, bundle([], "none"));
    expect(merged.verdict).toBe("misleading");
    expect(merged.basis).toBe("language");
  });

  it("keeps the local verdict when the API is unconfigured", () => {
    const merged = applyEvidence(base, bundle([], "unconfigured"));
    expect(merged.verdict).toBe("misleading");
    expect(merged.basis).toBe("language");
  });

  it("ignores low-similarity articles", () => {
    const weak = item({ similarity: 12 });
    const merged = applyEvidence({ ...base, verdict: "unverified" }, bundle([weak]));
    expect(merged.verdict).toBe("unverified");
    expect(merged.basis).toBe("language");
    expect(isRelevantEvidence(weak)).toBe(false);
  });

  it("does not turn a debunk post into a verdict about the poster", () => {
    const debunkBase = analyzeClaim(CORPUS[5].text);
    const merged = applyEvidence(debunkBase, bundle([item()]));
    expect(merged.verdict).toBe("unverified");
    expect(merged.basis).toBe("mixed");
  });

  it("reports conflicting articles as unverified", () => {
    const merged = applyEvidence(
      base,
      bundle([
        item(),
        item({
          id: "https://example.test/c",
          url: "https://example.test/c",
          rating: "จริง",
          ratingGroup: "supports",
        }),
      ]),
    );
    expect(merged.verdict).toBe("unverified");
    expect(merged.basis).toBe("mixed");
  });

  it("never fabricates evidence when there is none", () => {
    const merged = applyEvidence(base, null);
    expect(merged.evidence).toBeUndefined();
  });
});
