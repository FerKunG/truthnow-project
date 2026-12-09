import {
  CATEGORIES,
  ENGINE_VERSION,
  SENSITIVITY,
} from "@/lib/constants";
import type {
  AnalysisResult,
  Category,
  Sensitivity,
  Signal,
  SourceRef,
  SourceTier,
  Verdict,
} from "@/lib/types";

/**
 * TruthNOW rule-based explainable analyser.
 *
 * This engine inspects the text the user provides. It does not browse the web,
 * call an LLM, or verify facts against a database. Every output must be framed as
 * linguistic / provenance signals, never as a truth verdict.
 */

interface RuleContext {
  text: string;
  lower: string;
  urls: SourceRef[];
  hasStatistic: boolean;
  hasOfficialSource: boolean;
  hasFactcheckSource: boolean;
}

interface RuleDefinition {
  id: string;
  label: string;
  description: string;
  group: "language" | "provenance" | "context";
  direction: "risk" | "support";
  weight: number;
  test: (ctx: RuleContext) => string | false;
  detail: string;
}

const NEGATION_PATTERN =
  /(?:ไม่|ไม่ได้|ไม่ใช่|มิได้|ห้าม|อย่า|ปราศจาก|never|not|no|without)\s*$/i;

function isNegated(text: string, index: number): boolean {
  const before = text.slice(Math.max(0, index - 18), index);
  return NEGATION_PATTERN.test(before);
}

function findTerm(text: string, terms: string[]): string | false {
  const lower = text.toLowerCase();
  for (const term of terms) {
    const needle = term.toLowerCase();
    let from = 0;
    while (from <= lower.length) {
      const index = lower.indexOf(needle, from);
      if (index < 0) break;
      if (!isNegated(lower, index)) return term;
      from = index + needle.length;
    }
  }
  return false;
}

const STRONG_DEBUNK_MARKERS = [
  "ตรวจสอบแล้วพบว่า",
  "ผลการตรวจสอบ",
  "ผลตรวจสอบ",
  "ศูนย์ต่อต้านข่าวปลอม",
  "ศูนย์ตรวจสอบข้อเท็จจริง",
  "บทความตรวจสอบ",
  "ตรวจสอบข้อเท็จจริง",
  "fact check",
  "fact-check",
  "factcheck",
  "ถูกตรวจสอบว่า",
  "ข้อมูลนี้เป็นเท็จ",
  "ข้อมูลนี้ไม่เป็นความจริง",
  "ภาพนี้ถูกนำมาใช้ผิดบริบท",
  "ภาพนี้เป็นภาพเก่า",
  "ภาพเก่าถูกนำมาใช้",
  "ถูกตัดต่อ",
  "คลิปตัดต่อ",
  "ภาพตัดต่อ",
  "ไม่ใช่เหตุการณ์ล่าสุด",
];

const WEAK_DEBUNK_MARKERS = [
  "ข่าวปลอม",
  "ข่าวลวง",
  "ไม่จริง",
  "ไม่เป็นความจริง",
  "เท็จ",
  "บิดเบือน",
  "อย่าแชร์",
  "อย่าส่งต่อ",
  "เตือนภัย",
  "แจ้งเตือน",
  "เข้าใจผิด",
  "ไม่มีหลักฐาน",
  "ข้อมูลเท็จ",
];

export interface DebunkContext {
  isDebunk: boolean;
  strong: boolean;
  marker?: string;
}

/**
 * Detects text that is warning about or reviewing a claim, rather than making
 * the claim itself. Only strong verification language, or at least two weak
 * markers in a longer text, trigger this mode. The engine then suppresses
 * language-risk scoring for the quoted claim.
 */
export function detectDebunkContext(text: string): DebunkContext {
  const lower = text.toLowerCase();
  const strong = STRONG_DEBUNK_MARKERS.find((marker) =>
    lower.includes(marker.toLowerCase()),
  );
  if (strong) return { isDebunk: true, strong: true, marker: strong };

  const weak = WEAK_DEBUNK_MARKERS.filter((marker) =>
    lower.includes(marker.toLowerCase()),
  );
  if (weak.length >= 2 && text.length >= 60) {
    return { isDebunk: true, strong: false, marker: weak[0] };
  }
  return { isDebunk: false, strong: false };
}

function excerptAround(text: string, needle: string, radius = 36): string {
  const index = text.toLowerCase().indexOf(needle.toLowerCase());
  if (index < 0) return "";
  const start = Math.max(0, index - radius);
  const end = Math.min(text.length, index + needle.length + radius);
  return `${start > 0 ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
}

const OFFICIAL_HOSTS = [
  "go.th",
  "gov",
  "gov.uk",
  "europa.eu",
  "who.int",
  "un.org",
  "unicef.org",
  "undp.org",
  "unesco.org",
  "worldbank.org",
  "imf.org",
  "oecd.org",
  "wto.org",
  "ilo.org",
  "iom.int",
  "icrc.org",
];

const FACTCHECK_HOSTS = [
  "antifakenewscenter.com",
  "factcheck.afp.com",
  "snopes.com",
  "politifact.com",
  "factcheck.org",
  "fullfact.org",
  "afp.com",
];

const MEDIA_HOSTS = [
  "reuters.com",
  "apnews.com",
  "bbc.com",
  "bbc.co.uk",
  "thaipbs.or.th",
  "thairath.co.th",
  "thairath.tv",
  "nbt.or.th",
  "thaitv.co.th",
  "bangkokpost.com",
  "prachatai.com",
  "isranews.org",
  "matichon.co.th",
  "thestandard.co",
  "thethaiger.com",
];

const SOCIAL_HOSTS = [
  "facebook.com",
  "fb.com",
  "x.com",
  "twitter.com",
  "tiktok.com",
  "line.me",
  "youtube.com",
  "youtu.be",
  "instagram.com",
  "threads.net",
];

const SHORTENER_HOSTS = [
  "bit.ly",
  "t.co",
  "tinyurl.com",
  "goo.gl",
  "is.gd",
  "cutt.ly",
  "rebrand.ly",
  "shorturl.at",
];

const DOMAIN_LABELS: Record<string, string> = {
  "ddc.moph.go.th": "กรมควบคุมโรค",
  "moph.go.th": "กระทรวงสาธารณสุข",
  "tmd.go.th": "กรมอุตุนิยมวิทยา",
  "bot.or.th": "ธนาคารแห่งประเทศไทย",
  "sec.or.th": "สำนักงาน ก.ล.ต.",
  "nso.go.th": "สำนักงานสถิติแห่งชาติ",
  "thaigov.go.th": "ทำเนียบรัฐบาล",
  "who.int": "World Health Organization",
  "un.org": "United Nations",
  "antifakenewscenter.com": "ศูนย์ต่อต้านข่าวปลอม ประเทศไทย",
  "thaipbs.or.th": "Thai PBS",
};

function hostMatches(host: string, list: string[]): boolean {
  return list.some((item) => host === item || host.endsWith(`.${item}`));
}

export function classifySource(rawUrl: string): SourceRef | null {
  try {
    const normalized = /^https?:\/\//i.test(rawUrl.trim())
      ? rawUrl.trim()
      : `https://${rawUrl.trim()}`;
    const parsed = new URL(normalized);
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (!host.includes(".")) return null;

    let tier: SourceTier = "unknown";
    if (hostMatches(host, OFFICIAL_HOSTS)) tier = "official";
    else if (hostMatches(host, FACTCHECK_HOSTS)) tier = "factcheck";
    else if (hostMatches(host, SOCIAL_HOSTS)) tier = "social";
    else if (hostMatches(host, MEDIA_HOSTS)) tier = "media";

    const notes: Record<SourceTier, string> = {
      official:
        "ระบบตรวจเพียงว่าเป็นโดเมนทางการที่อยู่ในรายการ ไม่ได้อ่านหรือรับรองเนื้อหาปลายทาง",
      factcheck:
        "องค์กรตรวจสอบข้อเท็จจริง — ควรเปิดบทความต้นฉบับและตรวจวันที่เผยแพร่",
      media:
        "สื่อวิชาชีพ — ยังต้องตรวจวันที่ ต้นทาง และบริบทของรายงานแต่ละชิ้น",
      social:
        "แพลตฟอร์มโซเชียล — อาจเป็นต้นฉบับหรือการส่งต่อ ต้องย้อนหาผู้โพสต์แรก",
      unknown:
        "โดเมนทั่วไป — ระบบยังไม่รู้จักเจ้าของ ควรตรวจหน้าผู้จัดทำและวันที่เผยแพร่",
    };

    return {
      url: parsed.toString(),
      domain: host,
      tier,
      label: DOMAIN_LABELS[host] ?? host,
      note: notes[tier],
    };
  } catch {
    return null;
  }
}

export function extractSources(text: string, extraLinks: string[] = []): SourceRef[] {
  const matches = text.match(/https?:\/\/[^\s<>"')\]]+/gi) ?? [];
  const seen = new Set<string>();
  const sources: SourceRef[] = [];

  for (const candidate of [...matches, ...extraLinks]) {
    const cleaned = candidate.replace(/[.,;:!?]+$/g, "");
    const source = classifySource(cleaned);
    if (!source) continue;
    const key = source.url.replace(/\/$/, "");
    if (seen.has(key)) continue;
    seen.add(key);
    sources.push(source);
  }
  return sources.slice(0, 6);
}

const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  health: [
    "สุขภาพ",
    "มะเร็ง",
    "ไวรัส",
    "วัคซีน",
    "ยา",
    "สมุนไพร",
    "หมอ",
    "แพทย์",
    "โรงพยาบาล",
    "โรค",
    "ภูมิคุ้มกัน",
    "เบาหวาน",
    "ความดัน",
    "น้ำมะนาว",
    "รักษา",
    "ติดเชื้อ",
    "ระบาด",
  ],
  disaster: [
    "น้ำท่วม",
    "พายุ",
    "แผ่นดินไหว",
    "สึนามิ",
    "เขื่อน",
    "ไฟไหม้",
    "ภัยพิบัติ",
    "อพยพ",
    "ฝนตกหนัก",
    "กรมอุตุนิยมวิทยา",
    "น้ำป่า",
    "ดินถล่ม",
    "คลื่นยักษ์",
  ],
  finance: [
    "ลงทุน",
    "หุ้น",
    "คริปโต",
    "ดอกเบี้ย",
    "เงินกู้",
    "ผลตอบแทน",
    "การันตี",
    "แชร์ลูกโซ่",
    "ดูไบ",
    "บัญชีธนาคาร",
    "ปันผล",
    "กำไร",
    "เทรด",
    "forex",
    "สินทรัพย์ดิจิทัล",
    "โอนเงิน",
  ],
  politics: [
    "รัฐบาล",
    "นายก",
    "เลือกตั้ง",
    "รัฐสภา",
    "กฎหมาย",
    "นโยบาย",
    "ประท้วง",
    "รัฐประหาร",
    "พรรคการเมือง",
    "ส.ส.",
    "ส.ว.",
    "ประกาศราชการ",
  ],
  social: [
    "ตำรวจ",
    "จับกุม",
    "แจกเงิน",
    "ชายปริศนา",
    "เด็ก",
    "โรงเรียน",
    "ชุมชน",
    "อาชญากรรม",
    "อุบัติเหตุ",
    "ฆาตกรรม",
    "ของหาย",
    "ประกาศหา",
  ],
  technology: [
    "ai",
    "ปัญญาประดิษฐ์",
    "แอป",
    "ลิงก์",
    "qr",
    "แฮก",
    "ข้อมูลส่วนตัว",
    "ไวรัสคอมพิวเตอร์",
    "ฟิชชิ่ง",
    "บัญชีถูกแฮก",
    "ดูดข้อมูล",
    "deepfake",
  ],
  other: [],
};

const CATEGORY_WEIGHTED: Partial<Record<Category, Record<string, number>>> = {
  health: { มะเร็ง: 2, วัคซีน: 2, สมุนไพร: 2, รักษา: 1 },
  disaster: { น้ำท่วม: 2, เขื่อน: 2, แผ่นดินไหว: 2, พายุ: 2 },
  finance: { ลงทุน: 2, ผลตอบแทน: 2, คริปโต: 2, การันตี: 1 },
  politics: { รัฐบาล: 2, เลือกตั้ง: 2, กฎหมาย: 2 },
};

export function detectCategory(text: string): Category {
  const lower = text.toLowerCase();
  let best: Category = "other";
  let bestScore = 0;
  (Object.keys(CATEGORY_KEYWORDS) as Category[]).forEach((category) => {
    if (category === "other") return;
    let score = 0;
    for (const keyword of CATEGORY_KEYWORDS[category]) {
      if (!lower.includes(keyword.toLowerCase())) continue;
      score += CATEGORY_WEIGHTED[category]?.[keyword] ?? 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = category;
    }
  });
  return bestScore > 0 ? best : "other";
}

const RISK_RULES: RuleDefinition[] = [
  {
    id: "engagement-bait",
    label: "เรียกร้องให้ส่งต่อ",
    description: "พบถ้อยคำชักชวนให้แชร์หรือส่งต่อก่อนมีการตรวจสอบ",
    group: "language",
    direction: "risk",
    weight: 20,
    detail:
      "การเร่งให้ส่งต่อเป็นกลไกที่ทำให้ข้อความแพร่ก่อนข้อเท็จจริง — เป็นบริบท ไม่ใช่หลักฐานว่าข้อความนั้นเท็จ",
    test: (ctx) =>
      findTerm(ctx.text, [
        "แชร์ต่อ",
        "ส่งต่อ",
        "บอกต่อ",
        "กดแชร์",
        "แชร์ให้ไว",
        "แชร์เลย",
        "แท็กเพื่อน",
        "ส่งให้คนที่รัก",
        "อย่าเก็บไว้คนเดียว",
        "forward",
        "share this",
      ]),
  },
  {
    id: "urgency",
    label: "สร้างความเร่งด่วน",
    description: "ใช้ถ้อยคำกดดันเวลา เช่น ‘ด่วน’ หรือ ‘ก่อนถูกลบ’",
    group: "language",
    direction: "risk",
    weight: 15,
    detail:
      "ความเร่งด่วนลดโอกาสที่ผู้อ่านจะตรวจแหล่งที่มา ระบบจึงนับเป็นสัญญาณชี้นำ",
    test: (ctx) =>
      findTerm(ctx.text, [
        "ด่วนมาก",
        "ด่วน!",
        "ด่วน",
        "ก่อนถูกลบ",
        "จะถูกลบ",
        "ก่อนสายเกินไป",
        "วันนี้เท่านั้น",
        "ภายใน 24 ชั่วโมง",
        "ตอนนี้เลย",
        "รีบแชร์",
        "urgent",
        "breaking",
      ]),
  },
  {
    id: "vague-authority",
    label: "อ้างผู้เชี่ยวชาญแบบไม่ระบุชื่อ",
    description: "อ้าง ‘ผู้เชี่ยวชาญ’ หรือ ‘คนใน’ โดยไม่มีชื่อหรือหน่วยงานที่ตรวจสอบได้",
    group: "provenance",
    direction: "risk",
    weight: 14,
    detail:
      "ผู้รับข้อมูลไม่สามารถตรวจสอบได้ว่าใครเป็นผู้กล่าวอ้าง ระบบจึงไม่นับเป็นการอ้างอิง",
    test: (ctx) =>
      findTerm(ctx.text, [
        "ผู้เชี่ยวชาญ",
        "นักวิจัย",
        "มหาวิทยาลัยดัง",
        "องค์กรระดับโลก",
        "แหล่งข่าววงใน",
        "เจ้าหน้าที่ระดับสูง",
        "มีคนใน",
        "คนใกล้ชิด",
        "anonymous",
        "sources say",
      ]),
  },
  {
    id: "vague-reporting",
    label: "อ้าง ‘มีรายงานว่า’ โดยไม่มีที่มา",
    description: "ใช้ถ้อยคำนำเสนอข้อมูลโดยไม่ชี้แหล่งข่าวหรือเอกสารต้นทาง",
    group: "provenance",
    direction: "risk",
    weight: 9,
    detail:
      "‘มีรายงานว่า’ เป็นการอ้างแบบลอย ๆ ระบบไม่สามารถเห็นรายงานต้นทางได้จากข้อความ",
    test: (ctx) =>
      findTerm(ctx.text, [
        "มีรายงานว่า",
        "มีกระแสข่าว",
        "เป็นที่กล่าวขาน",
        "มีคนบอกว่า",
        "heard that",
        "rumor",
        "rumour",
      ]),
  },
  {
    id: "conspiracy",
    label: "ภาษาสื่อถึงการปิดบัง",
    description: "พบถ้อยคำแบบ ‘ปิดข่าว’ หรือ ‘สื่อไม่รายงาน’",
    group: "language",
    direction: "risk",
    weight: 20,
    detail:
      "เรื่องเล่าแบบปิดบังมักตั้งสมมติฐานว่าไม่มีใครรายงาน แต่ไม่ได้ให้หลักฐานที่ตรวจสอบได้",
    test: (ctx) =>
      findTerm(ctx.text, [
        "ปิดข่าว",
        "ปิดกั้น",
        "รัฐบาลซ่อน",
        "สื่อไม่รายงาน",
        "ความจริงที่ถูกซ่อน",
        "ลับสุดยอด",
        "แบนข่าว",
        "ลบโพสต์",
        "conspiracy",
      ]),
  },
  {
    id: "health-miracle",
    label: "กล่าวอ้างการรักษาเกินจริง",
    description: "พบถ้อยคำอ้างรักษาโรคหรือทดแทนการรักษาโดยไม่มีหลักฐาน",
    group: "context",
    direction: "risk",
    weight: 23,
    detail:
      "ข้อกล่าวอ้างทางการแพทย์ที่กว้างและรุนแรงต้องมีงานวิจัยหรือประกาศจากหน่วยงานสาธารณสุขรองรับ",
    test: (ctx) =>
      findTerm(ctx.text, [
        "รักษามะเร็ง",
        "มะนาวรักษา",
        "สมุนไพรรักษา",
        "หายจากมะเร็ง",
        "ไม่ต้องฉีดยา",
        "ไม่ต้องกินยา",
        "ฆ่าไวรัส",
        "น้ำอุ่นรักษา",
        "ดื่มน้ำอุ่น",
        "ภูมิคุ้มกัน 100",
        "หยุดยา",
        "รักษาเบาหวาน",
        "รักษาความดัน",
        "detox",
      ]),
  },
  {
    id: "investment-guarantee",
    label: "การเงินผลตอบแทนสูง",
    description: "พบการรับประกันกำไรหรือผลตอบแทนผิดปกติ",
    group: "context",
    direction: "risk",
    weight: 22,
    detail:
      "ผลตอบแทนที่ ‘การันตี’ หรือสูงผิดปกติเป็นสัญญาณเสี่ยงสำคัญของการชักชวนลงทุน",
    test: (ctx) =>
      findTerm(ctx.text, [
        "การันตีผลตอบแทน",
        "การันตีคืนทุน",
        "รับประกันผลตอบแทน",
        "การันตีกำไร",
        "กำไร 30%",
        "ผลตอบแทน 30%",
        "รายได้วันละ",
        "ปันผลรายวัน",
        "ลงทุนขั้นต่ำ",
        "กำไรแน่นอน",
        "เทิร์นโปร",
        "ฝากถอนอัตโนมัติ",
      ]),
  },
  {
    id: "absolute-claim",
    label: "ใช้ถ้อยคำสัมบูรณ์",
    description: "พบคำอย่าง ‘100%’ ‘หายขาด’ หรือ ‘ทุกคน’ ที่ยากต่อการพิสูจน์",
    group: "language",
    direction: "risk",
    weight: 14,
    detail:
      "ข้อกล่าวอ้างที่ครอบคลุมทุกกรณีมักตัดความซับซ้อนและต้องการหลักฐานที่หนักแน่นกว่าเดิม",
    test: (ctx) =>
      findTerm(ctx.text, [
        "100%",
        "ร้อยเปอร์เซ็นต์",
        "100 เปอร์เซ็นต์",
        "หายขาด",
        "รักษาหาย",
        "ได้ผลทุกคน",
        "ทุกคนต้อง",
        "ไม่มีทาง",
        "แน่นอน 100",
        "ตลอดชีพ",
        "ทุกโรค",
        "ไม่เคยผิดพลาด",
      ]),
  },
  {
    id: "emotional-amplifier",
    label: "ภาษากระตุ้นอารมณ์",
    description: "ใช้ถ้อยคำสร้างความกลัวหรือความตื่นตระหนก",
    group: "language",
    direction: "risk",
    weight: 10,
    detail:
      "อารมณ์ที่รุนแรงทำให้ผู้อ่านแชร์เร็วขึ้น ระบบจึงแสดงเป็นบริบทให้ตรวจเพิ่ม",
    test: (ctx) =>
      findTerm(ctx.text, [
        "น่ากลัว",
        "สุดสะพรึง",
        "อย่าเชื่อ",
        "ช็อก",
        "ตื่นตระหนก",
        "หายนะ",
        "อันตรายถึงชีวิต",
        "horrifying",
        "shocking",
      ]),
  },
  {
    id: "forwarded-provenance",
    label: "ระบุว่าเป็นข้อความที่ถูกส่งต่อ",
    description: "พบถ้อยคำบอกว่าข้อความนี้มาจากการส่งต่อในกลุ่มหรือแชท",
    group: "provenance",
    direction: "risk",
    weight: 8,
    detail:
      "ข้อความที่ถูกส่งต่อหลายทอดมักขาดผู้เขียนและวันที่ต้นฉบับ ควรย้อนหาโพสต์แรก",
    test: (ctx) =>
      findTerm(ctx.text, [
        "ต่อจากกลุ่ม",
        "มีคนส่งมา",
        "แชร์มาจาก",
        "ได้รับต่อ",
        "forwarded",
        "บอกต่อจาก",
      ]),
  },
  {
    id: "shortened-link",
    label: "ลิงก์ถูกย่อ",
    description: "พบลิงก์ย่อที่ซ่อนปลายทางจริง",
    group: "provenance",
    direction: "risk",
    weight: 8,
    detail:
      "ลิงก์ย่อไม่แสดงโดเมนปลายทาง ผู้อ่านจึงตรวจสอบเจ้าของเว็บได้ยากขึ้น",
    test: (ctx) => {
      const short = ctx.urls.find((source) =>
        hostMatches(source.domain, SHORTENER_HOSTS),
      );
      return short ? short.url : false;
    },
  },
  {
    id: "social-source",
    label: "แหล่งอ้างอิงเป็นโซเชียล",
    description: "ลิงก์ที่แนบเป็นแพลตฟอร์มโซเชียลและไม่มีโดเมนทางการร่วม",
    group: "provenance",
    direction: "risk",
    weight: 8,
    detail:
      "โพสต์โซเชียลอาจเป็นต้นฉบับหรือการส่งต่อ ระบบจึงไม่ถือว่าเป็นแหล่งยืนยัน",
    test: (ctx) => {
      if (ctx.hasOfficialSource || ctx.hasFactcheckSource) return false;
      const social = ctx.urls.find((source) => source.tier === "social");
      return social ? social.domain : false;
    },
  },
  {
    id: "unsourced-statistic",
    label: "ตัวเลขไม่มีแหล่งที่มา",
    description: "พบเปอร์เซ็นต์หรือสถิติโดยไม่มีลิงก์อ้างอิง",
    group: "context",
    direction: "risk",
    weight: 10,
    detail:
      "ตัวเลขทำให้ข้อความดูน่าเชื่อถือ แต่ต้องตรวจว่ามาจากการสำรวจหรือหน่วยงานใด",
    test: (ctx) => {
      if (ctx.hasOfficialSource) return false;
      const match = ctx.text.match(/\d{1,3}(?:\.\d+)?\s*%|ร้อยละ\s*\d+/);
      return match ? match[0] : false;
    },
  },
  {
    id: "excess-punctuation",
    label: "เน้นย้ำด้วยเครื่องหมายซ้ำ",
    description: "ใช้เครื่องหมายอัศเจรีย์หรือคำถามซ้ำหลายครั้ง",
    group: "language",
    direction: "risk",
    weight: 6,
    detail:
      "การใช้เครื่องหมายซ้ำเป็นสัญญาณของน้ำเสียงเร่งเร้า ไม่ได้ชี้ว่าข้อมูลผิดด้วยตัวเอง",
    test: (ctx) => {
      const match = ctx.text.match(/[!?]{3,}/);
      return match ? match[0] : false;
    },
  },
];

const PROVENANCE_RULES: RuleDefinition[] = [
  {
    id: "missing-source",
    label: "ไม่พบแหล่งอ้างอิง",
    description: "ไม่มีลิงก์หรือเอกสารอ้างอิงที่ตรวจสอบได้ในข้อความ",
    group: "provenance",
    direction: "risk",
    weight: 12,
    detail:
      "ระบบไม่พบ URL ในข้อความ จึงไม่สามารถตรวจโดเมนหรือย้อนต้นทางได้จากข้อมูลที่มี",
    test: (ctx) => (ctx.urls.length === 0 ? "no-url" : false),
  },
  {
    id: "official-link",
    label: "พบลิงก์โดเมนทางการ",
    description: "ผู้ใช้แนบหรืออ้างอิงลิงก์จากโดเมนทางการที่อยู่ในรายการ",
    group: "provenance",
    direction: "support",
    weight: 8,
    detail:
      "ระบบตรวจเพียงว่าเป็นโดเมนทางการ จึงให้เครดิตเพียงเล็กน้อย ไม่เพียงพอให้ผลเป็น “พบแหล่งอ้างอิง” และไม่กลบสัญญาณเสี่ยงที่รุนแรง — ต้องมีหลักฐานจากฐานข้อมูล Fact Check หรือการเปิดอ่านต้นฉบับ",
    test: (ctx) => {
      const source = ctx.urls.find((item) => item.tier === "official");
      return source ? source.domain : false;
    },
  },
  {
    id: "factcheck-link",
    label: "พบลิงก์องค์กรตรวจสอบ",
    description: "พบลิงก์จากองค์กรที่เผยแพร่กระบวนการตรวจสอบข้อเท็จจริง",
    group: "provenance",
    direction: "support",
    weight: 6,
    detail:
      "ลิงก์องค์กรตรวจสอบมีประโยชน์ แต่ระบบยังไม่ได้อ่านคำตัดสินหรือวันที่ของบทความนั้น จึงให้เครดิตเพียงเล็กน้อยและยังไม่ใช้สถานะ “พบแหล่งอ้างอิง”",
    test: (ctx) => {
      const source = ctx.urls.find((item) => item.tier === "factcheck");
      return source ? source.domain : false;
    },
  },
  {
    id: "named-institution",
    label: "ระบุชื่อหน่วยงาน",
    description: "ข้อความระบุชื่อหน่วยงานหรือองค์กรที่ตรวจสอบได้",
    group: "provenance",
    direction: "support",
    weight: 4,
    detail:
      "การระบุชื่อหน่วยงานช่วยให้ค้นต่อได้ แต่ชื่อหน่วยงานเพียงอย่างเดียวไม่ได้ยืนยันว่าเป็นผู้ออกข้อความ",
    test: (ctx) =>
      findTerm(ctx.text, [
        "กรมควบคุมโรค",
        "กรมอุตุนิยมวิทยา",
        "กระทรวงสาธารณสุข",
        "ธนาคารแห่งประเทศไทย",
        "สำนักงาน ก.ล.ต.",
        "องค์การอนามัยโลก",
        "World Health Organization",
      ]),
  },
  {
    id: "attribution-language",
    label: "อ้างอิงเอกสารหรือประกาศ",
    description: "ข้อความอ้างถึงประกาศ แถลงการณ์ หรือเอกสารสาธารณะ",
    group: "provenance",
    direction: "support",
    weight: 3,
    detail:
      "การอ้างเอกสารช่วยให้ตรวจต่อได้ แต่ควรเปิดเอกสารต้นฉบับและตรวจเลขที่/วันที่ด้วย",
    test: (ctx) =>
      findTerm(ctx.text, [
        "ตามประกาศ",
        "แถลงการณ์",
        "เอกสารสาธารณะ",
        "ประกาศอย่างเป็นทางการ",
        "ตามรายงานฉบับเต็ม",
      ]),
  },
];

export const RULES: RuleDefinition[] = [...RISK_RULES, ...PROVENANCE_RULES];
export const RULE_META = RULES.map(
  ({ id, label, description, group, direction, weight }) => ({
    id,
    label,
    description,
    group,
    direction,
    weight,
  }),
);

function evaluateRules(
  ctx: RuleContext,
  disabledRules: string[],
): Signal[] {
  const disabled = new Set(disabledRules);
  const signals: Signal[] = [];

  for (const rule of RULES) {
    if (disabled.has(rule.id)) continue;
    const match = rule.test(ctx);
    if (!match) continue;
    signals.push({
      id: `${rule.id}-${signals.length}`,
      ruleId: rule.id,
      label: rule.label,
      detail: rule.detail,
      weight: rule.weight,
      direction: rule.direction,
      excerpt:
        match === "no-url"
          ? undefined
          : excerptAround(
              ctx.text,
              match.startsWith("http") ? new URL(match).hostname : match,
            ) || undefined,
      origin: "rule",
    });
  }

  return signals.sort((a, b) => {
    if (a.direction !== b.direction) return a.direction === "risk" ? -1 : 1;
    return b.weight - a.weight;
  });
}

function extractQuotedClaim(text: string): string | null {
  const patterns = [
    /[“"]([^”"]{16,320})[”"]/g,
    /「([^」]{16,320})」/g,
    /『([^』]{16,320})』/g,
  ];
  const candidates: string[] = [];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      const value = match[1].replace(/\s+/g, " ").trim();
      if (value.length >= 16) candidates.push(value);
    }
  }
  if (candidates.length === 0) return null;
  return candidates.sort((a, b) => b.length - a.length)[0];
}

function extractClaim(text: string): string {
  const quoted = extractQuotedClaim(text);
  if (quoted) return quoted.slice(0, 240);

  const cleaned = text
    .replace(/https?:\/\/[^\s<>"')\]]+/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const candidates = cleaned
    .split(/(?<=[.!?])\s+|\n+|(?<=ค่ะ)\s+|(?<=ครับ)\s+/)
    .map((item) => item.trim())
    .filter((item) => item.length >= 12);
  if (candidates.length === 0) return cleaned.slice(0, 220);

  const scored = candidates
    .map((item) => {
      let score = Math.min(item.length, 120);
      if (/\d/.test(item)) score += 18;
      if (/(?:คือ|เป็น|พบ|ประกาศ|เตือน|รักษา|ได้ผล|ห้าม|ควร|จะ|ทำให้)/.test(item)) {
        score += 12;
      }
      if (/[?？]\s*$/.test(item)) score -= 35;
      if (/(?:ตรวจสอบแล้ว|ผลการตรวจสอบ|เป็นข่าวปลอม|อย่าแชร์|ไม่จริง)/.test(item)) {
        score -= 30;
      }
      return { item, score };
    })
    .sort((a, b) => b.score - a.score);

  return (scored[0]?.item ?? cleaned).slice(0, 240);
}

export interface AnalyzeOptions {
  sensitivity?: Sensitivity;
  disabledRules?: string[];
  links?: string[];
}

export function analyzeClaim(
  rawText: string,
  options: AnalyzeOptions = {},
): AnalysisResult {
  const text = rawText.trim().slice(0, 1600);
  const sensitivity = options.sensitivity ?? "balanced";
  const threshold = SENSITIVITY[sensitivity].threshold;
  const sources = extractSources(text, options.links ?? []);
  const hasOfficialSource = sources.some((source) => source.tier === "official");
  const hasFactcheckSource = sources.some((source) => source.tier === "factcheck");
  const category = detectCategory(text);
  const claim = extractClaim(text);
  const debunk = detectDebunkContext(text);
  const isQuestionOnly =
    /[?？]\s*$/.test(text) &&
    text.length < 90 &&
    !/\d/.test(text) &&
    !/https?:\/\//i.test(text);
  const tooShort = text.length < 24 || claim.replace(/\s/g, "").length < 16;
  const insufficient = tooShort || isQuestionOnly;

  const context: RuleContext = {
    text,
    lower: text.toLowerCase(),
    urls: sources,
    hasStatistic: /\d/.test(text),
    hasOfficialSource,
    hasFactcheckSource,
  };

  if (insufficient) {
    const signals = evaluateRules(context, options.disabledRules ?? []).filter(
      (signal) => signal.direction === "risk" && signal.ruleId !== "missing-source",
    );
    return {
      category,
      verdict: "insufficient",
      riskScore: 0,
      confidence: 38,
      claim: claim || "ยังไม่มีข้อกล่าวอ้างที่ตรวจได้",
      summary:
        "ข้อความสั้นเกินไป เป็นคำถามล้วน หรือยังไม่มีข้อกล่าวอ้างที่ตรวจสอบได้ ระบบจึงไม่สร้างผลลัพธ์แทนคุณ — เพิ่มข้อความเต็ม บริบท หรือแหล่งอ้างอิงแล้วลองใหม่",
      signals,
      sources,
      engineVersion: ENGINE_VERSION,
      sensitivity,
      context: debunk.isDebunk ? "debunk" : "claim",
      basis: "insufficient",
    };
  }

  const evaluated = evaluateRules(context, options.disabledRules ?? []);
  const contextSignals: Signal[] = debunk.isDebunk
    ? [
        {
          id: "context-debunk-0",
          ruleId: "debunk-context",
          label: "บริบทเป็นการตรวจสอบ/เตือนภัย",
          detail:
            "พบถ้อยคำที่บ่งชี้ว่าผู้เขียนกำลังเตือนหรือรายงานผลตรวจสอบ ไม่ใช่กำลังเสนอข้อกล่าวอ้างนั้นเอง ระบบจึงไม่นำถ้อยคำของข้อกล่าวอ้างที่ถูกยกมาให้คะแนนชี้นำ — แต่ยังต้องตรวจว่าผู้โพสต์เป็นผู้ตรวจสอบต้นฉบับหรือไม่",
          weight: 0,
          direction: "support",
          excerpt: debunk.marker
            ? excerptAround(text, debunk.marker) || undefined
            : undefined,
          origin: "context",
        },
      ]
    : [];
  const riskSignals = debunk.isDebunk
    ? []
    : evaluated.filter((signal) => signal.direction === "risk");
  const supportSignals = evaluated.filter(
    (signal) => signal.direction === "support",
  );
  const signals = [...contextSignals, ...riskSignals, ...supportSignals];
  const riskTotal = riskSignals.reduce((sum, signal) => sum + signal.weight, 0);
  const supportTotal = supportSignals.reduce((sum, signal) => sum + signal.weight, 0);
  const riskScore = Math.max(0, Math.min(100, Math.round(18 + riskTotal - supportTotal)));

  // A link alone never produces “พบแหล่งอ้างอิง”. That status requires a
  // supporting article from the external evidence layer (or a human review).
  const verdict: Verdict = debunk.isDebunk
    ? "unverified"
    : riskScore >= threshold
      ? "misleading"
      : "unverified";

  const confidenceBase =
    50 +
    Math.min(24, signals.length * 4) +
    Math.min(10, Math.round(text.length / 40));
  const confidence = debunk.isDebunk
    ? Math.min(90, 68 + (debunk.strong ? 10 : 4) + Math.min(8, signals.length * 2))
    : Math.max(45, Math.min(88, confidenceBase));
  const topRisks = riskSignals.slice(0, 3).map((signal) => signal.label);
  const sourceKind =
    hasOfficialSource && hasFactcheckSource
      ? "โดเมนทางการและองค์กรตรวจสอบ"
      : hasOfficialSource
        ? "โดเมนทางการ"
        : "องค์กรตรวจสอบข้อเท็จจริง";

  let summary: string;
  if (debunk.isDebunk) {
    summary = `ข้อความนี้ดูเป็นบริบทตรวจสอบ/เตือนภัย (“${debunk.marker ?? "พบถ้อยคำเตือน"}”) ระบบจึงไม่นำถ้อยคำของข้อกล่าวอ้างที่ถูกยกมาให้คะแนนชี้นำ — แต่ยังไม่ได้ยืนยันว่าผู้โพสต์เป็นผู้ตรวจสอบต้นฉบับ หรือบทความนี้ผ่านการตรวจโดยองค์กรใด`;
  } else if (verdict === "misleading") {
    summary = `พบสัญญาณชี้นำ ${riskSignals.length} รายการ เช่น ${topRisks.join(", ")}. คะแนนสัญญาณภาษา ${riskScore}/100 เกินเกณฑ์ “${SENSITIVITY[sensitivity].label}” — ควรตรวจต้นทางและบริบทก่อนแชร์ ผลนี้ไม่ใช่คำตัดสินว่าเป็นข่าวปลอม`;
  } else if (hasOfficialSource || hasFactcheckSource) {
    summary = `พบลิงก์จาก${sourceKind}ในข้อความ แต่ระบบยังไม่ได้อ่านเนื้อหาปลายทาง และยังไม่พบหลักฐานจากฐานข้อมูล Fact Check ที่ตรงกับข้อกล่าวอ้างนี้ — จึงยังใช้สถานะ “พบแหล่งอ้างอิง” ไม่ได้`;
  } else {
    summary = `ยังไม่พบสัญญาณชี้นำที่เกินเกณฑ์ แต่ไม่มีหลักฐานที่ตรวจสอบได้ในข้อความ ${topRisks.length > 0 ? `ระบบสังเกตเห็น ${topRisks.join(", ")} ซึ่งควรตรวจเพิ่ม` : "ควรค้นหาต้นทางหรือประกาศจากหน่วยงานที่เกี่ยวข้อง"}`;
  }

  return {
    category,
    verdict,
    riskScore,
    confidence,
    claim: claim || text.slice(0, 220),
    summary,
    signals,
    sources,
    engineVersion: ENGINE_VERSION,
    sensitivity,
    context: debunk.isDebunk ? "debunk" : "claim",
    basis: debunk.isDebunk ? "context" : "language",
  };
}

export function riskLabel(score: number): {
  label: string;
  tone: "low" | "medium" | "high";
} {
  if (score >= 70) return { label: "สูงมาก", tone: "high" };
  if (score >= 50) return { label: "สูง", tone: "high" };
  if (score >= 28) return { label: "ปานกลาง", tone: "medium" };
  return { label: "ต่ำ", tone: "low" };
}

export function categoryMeta(category: Category) {
  return CATEGORIES[category];
}

export const ANALYSIS_STAGES = [
  {
    id: "normalize",
    label: "ทำความสะอาดข้อความ",
    detail: "ตรวจโครงสร้างภาษาและลิงก์ที่ให้มา",
    duration: 380,
    local: true,
  },
  {
    id: "claim",
    label: "แยกข้อกล่าวอ้าง",
    detail: "ค้นหาประโยคที่สามารถตรวจสอบได้",
    duration: 420,
    local: true,
  },
  {
    id: "signals",
    label: "วิเคราะห์สัญญาณชี้นำ",
    detail: "เทียบกับกติกาที่เปิดใช้งาน",
    duration: 620,
    local: true,
  },
  {
    id: "provenance",
    label: "ตรวจชั้นของแหล่งอ้างอิง",
    detail: "จำแนกโดเมนทางการ สื่อ และโซเชียล",
    duration: 440,
    local: true,
  },
  {
    id: "explain",
    label: "สร้างคำอธิบาย",
    detail: "ประกอบ Truth Card และข้อควรระวัง",
    duration: 360,
    local: true,
  },
  {
    id: "evidence",
    label: "ค้นหลักฐานที่เกี่ยวข้อง",
    detail: "Fact Check API — เฉพาะเมื่อตั้งค่าและเปิดใช้",
    duration: 520,
    local: false,
  },
] as const;

export const TOTAL_STAGE_DURATION = ANALYSIS_STAGES.reduce(
  (sum, stage) => sum + stage.duration,
  0,
);

export function analysisTypeLabel(type: "text" | "url" | "image"): string {
  return type === "text" ? "ข้อความ" : type === "url" ? "ลิงก์" : "ภาพ";
}
