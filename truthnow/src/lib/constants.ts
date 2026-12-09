import type {
  AppSettings,
  Category,
  Sensitivity,
  SourceTier,
  Verdict,
} from "@/lib/types";

export const APP_NAME = "TruthNOW";
export const ENGINE_VERSION = "TN-LX 1.0.0";
export const HISTORY_KEY = "truthnow.phase2.history.v1";
export const SETTINGS_KEY = "truthnow.phase2.settings.v1";
export const AUDIT_KEY = "truthnow.phase2.audit.v1";
export const MAX_TEXT_LENGTH = 1600;

export const VERDICTS: Record<
  Verdict,
  {
    label: string;
    short: string;
    english: string;
    description: string;
    caution: string;
    hex: string;
    badge: string;
    surface: string;
    text: string;
    border: string;
    dot: string;
  }
> = {
  verified: {
    label: "พบแหล่งอ้างอิง",
    short: "มีหลักฐานอ้างอิง",
    english: "Supporting reference found",
    description:
      "พบบทความตรวจสอบที่เกี่ยวข้องและสนับสนุนข้อกล่าวอ้างจากฐานข้อมูล Fact Check ที่เชื่อมต่อ โดยไม่พบสัญญาณชี้นำเกินเกณฑ์",
    caution:
      "หมายถึงพบบทความให้เปิดอ่านและตรวจต่อ ไม่ใช่การยืนยันข้อเท็จจริงโดยอิสระของ TruthNOW — ต้องตรวจวันที่ ผู้เผยแพร่ และบริบทของบทความนั้น",
    hex: "#0E9F6E",
    badge: "bg-verified-bg text-verified-strong border-verified-border",
    surface: "bg-verified-bg",
    text: "text-verified-strong",
    border: "border-verified-border",
    dot: "bg-verified",
  },
  misleading: {
    label: "ชวนเข้าใจผิด",
    short: "เสี่ยงชี้นำ",
    english: "Misleading signals",
    description:
      "พบบทความตรวจสอบที่เกี่ยวข้องซึ่งจัดว่าข้อกล่าวอ้างไม่จริงหรือทำให้เข้าใจผิด หรือพบสัญญาณชี้นำเกินเกณฑ์ที่ตั้งไว้",
    caution:
      "หากผลมาจากบทความ Fact Check ระบบอ้างเฉพาะคำตัดสินของผู้เผยแพร่บทความนั้น ไม่ได้สร้างคำตัดสินขึ้นเอง",
    hex: "#D92D3A",
    badge: "bg-misleading-bg text-misleading-strong border-misleading-border",
    surface: "bg-misleading-bg",
    text: "text-misleading-strong",
    border: "border-misleading-border",
    dot: "bg-misleading",
  },
  unverified: {
    label: "ยังตรวจสอบไม่ได้",
    short: "รอตรวจสอบ",
    english: "Unverified",
    description:
      "ยังไม่พบหลักฐานที่ตรงพอจากฐานข้อมูล Fact Check และไม่มีสัญญาณชี้นำเกินเกณฑ์ — รวมถึงกรณีที่พบเพียงลิงก์โดเมนทางการแต่ยังไม่ได้อ่านเนื้อหาปลายทาง",
    caution:
      "“ยังตรวจสอบไม่ได้” ไม่ได้แปลว่าเป็นความจริง ควรหาแหล่งต้นทางก่อนแชร์",
    hex: "#B45309",
    badge: "bg-unverified-bg text-unverified-strong border-unverified-border",
    surface: "bg-unverified-bg",
    text: "text-unverified-strong",
    border: "border-unverified-border",
    dot: "bg-unverified",
  },
  insufficient: {
    label: "ข้อมูลไม่พอ",
    short: "ข้อมูลไม่พอ",
    english: "Insufficient evidence",
    description:
      "ข้อความสั้นเกินไป ไม่มีข้อกล่าวอ้างที่ตรวจได้ หรือขาดบริบทที่จำเป็น",
    caution:
      "ระบบไม่สรุปแทนคุณเมื่อข้อมูลไม่พอ — เพิ่มข้อความ บริบท หรือแหล่งอ้างอิงแล้วลองใหม่",
    hex: "#5B6B82",
    badge: "bg-insufficient-bg text-insufficient-strong border-insufficient-border",
    surface: "bg-insufficient-bg",
    text: "text-insufficient-strong",
    border: "border-insufficient-border",
    dot: "bg-insufficient",
  },
};

export const CATEGORIES: Record<
  Category,
  { label: string; short: string; description: string; hex: string; soft: string }
> = {
  health: {
    label: "สุขภาพและการแพทย์",
    short: "สุขภาพ",
    description: "ข้อกล่าวอ้างเรื่องโรค การรักษา วัคซีน และผลิตภัณฑ์สุขภาพ",
    hex: "#0E9F6E",
    soft: "#E8F8F2",
  },
  disaster: {
    label: "ภัยพิบัติและสภาพอากาศ",
    short: "ภัยพิบัติ",
    description: "เหตุการณ์น้ำท่วม พายุ แผ่นดินไหว และประกาศเตือนภัย",
    hex: "#E5484D",
    soft: "#FDECEE",
  },
  finance: {
    label: "การเงินและการลงทุน",
    short: "การเงิน",
    description: "ผลตอบแทน ผลิตภัณฑ์การลงทุน เงินกู้ และการชักชวนทางการเงิน",
    hex: "#B45309",
    soft: "#FFF6E5",
  },
  politics: {
    label: "การเมืองและนโยบาย",
    short: "การเมือง",
    description: "นโยบายรัฐ ประกาศราชการ การเลือกตั้ง และคำกล่าวของบุคคลสาธารณะ",
    hex: "#7C5CFC",
    soft: "#F1EEFF",
  },
  social: {
    label: "สังคมและอาชญากรรม",
    short: "สังคม",
    description: "เหตุการณ์ในชุมชน อาชญากรรม ภัยคุกคาม และเรื่องเล่าที่แพร่กระจาย",
    hex: "#0E7490",
    soft: "#E7F6FA",
  },
  technology: {
    label: "เทคโนโลยีและความมั่นคงไซเบอร์",
    short: "เทคโนโลยี",
    description: "AI แอปพลิเคชัน ลิงก์อันตราย และการคุ้มครองข้อมูลส่วนบุคคล",
    hex: "#1677FF",
    soft: "#EAF2FF",
  },
  other: {
    label: "ทั่วไป",
    short: "ทั่วไป",
    description: "ข้อความที่ยังจัดกลุ่มไม่ได้ชัดเจน",
    hex: "#5B6B82",
    soft: "#EEF2F7",
  },
};

export const CATEGORY_ORDER: Category[] = [
  "health",
  "disaster",
  "finance",
  "politics",
  "social",
  "technology",
  "other",
];

export const REGIONS = [
  "ภาคเหนือ",
  "ภาคตะวันออกเฉียงเหนือ",
  "ภาคกลาง",
  "ภาคตะวันออก",
  "ภาคตะวันตก",
  "ภาคใต้",
] as const;

export const SOURCE_TIERS: Record<
  SourceTier,
  { label: string; short: string; description: string; badge: string }
> = {
  official: {
    label: "โดเมนทางการ",
    short: "ทางการ",
    description:
      "หน่วยงานรัฐหรือองค์กรระหว่างประเทศที่ตรวจสอบตัวตนได้ (เช่น .go.th, who.int)",
    badge: "bg-verified-bg text-verified-strong border-verified-border",
  },
  factcheck: {
    label: "องค์กรตรวจสอบข้อเท็จจริง",
    short: "fact-check",
    description:
      "องค์กรที่เผยแพร่กระบวนการตรวจสอบและแก้ไขข้อมูลเมื่อพบข้อผิดพลาด",
    badge: "bg-secondary text-secondary-foreground border-blue-200",
  },
  media: {
    label: "สื่อวิชาชีพ",
    short: "สื่อ",
    description:
      "สำนักข่าวที่มีกระบวนการบรรณาธิการ แต่ยังต้องตรวจต้นทางของแต่ละรายงาน",
    badge: "bg-insufficient-bg text-insufficient-strong border-insufficient-border",
  },
  social: {
    label: "แพลตฟอร์มโซเชียล",
    short: "โซเชียล",
    description:
      "เนื้อหาที่ผู้ใช้เป็นผู้เผยแพร่ อาจเป็นต้นทางหรือการส่งต่อก็ได้",
    badge: "bg-unverified-bg text-unverified-strong border-unverified-border",
  },
  unknown: {
    label: "โดเมนทั่วไป",
    short: "ไม่ทราบที่มา",
    description:
      "ยังไม่พบข้อมูลยืนยันเจ้าของโดเมนในรายการที่ระบบรู้จัก — ไม่ได้แปลว่าไม่น่าเชื่อถือ",
    badge: "bg-insufficient-bg text-insufficient-strong border-insufficient-border",
  },
};

export const SENSITIVITY: Record<
  Sensitivity,
  { label: string; description: string; threshold: number }
> = {
  relaxed: {
    label: "ผ่อนคลาย",
    description: "แสดงคำเตือนเฉพาะเมื่อพบสัญญาณหลายรายการ (เหมาะกับงานบรรณาธิการ)",
    threshold: 64,
  },
  balanced: {
    label: "สมดุล",
    description: "ค่าเริ่มต้น — สมดุลระหว่างการเตือนเกินและการมองข้ามสัญญาณ",
    threshold: 50,
  },
  strict: {
    label: "เข้มงวด",
    description: "เตือนเร็วขึ้นเมื่อพบสัญญาณแม้เพียงไม่กี่รายการ",
    threshold: 38,
  },
};

export const SIFT_STEPS = [
  {
    key: "stop",
    title: "หยุดก่อนแชร์",
    en: "Stop",
    description:
      "อ่านให้จบและสังเกตอารมณ์ของตัวเอง ถ้าข้อความเร่งให้แชร์ทันที นั่นคือสัญญาณให้หยุด",
  },
  {
    key: "investigate",
    title: "ตรวจที่มาของข้อมูล",
    en: "Investigate the source",
    description:
      "ดูว่าใครเผยแพร่ครั้งแรก มีชื่อผู้เขียนหรือหน่วยงานหรือไม่ และโดเมนนั้นเป็นของใคร",
  },
  {
    key: "find",
    title: "หาแหล่งข่าวอื่น",
    en: "Find better coverage",
    description:
      "ค้นหาข้อความเดียวกันจากสื่อหรือหน่วยงานหลายแห่ง ถ้ามีเพียงแหล่งเดียวให้ระวังเป็นพิเศษ",
  },
  {
    key: "trace",
    title: "ตามรอยต้นฉบับ",
    en: "Trace the original",
    description:
      "สำหรับภาพหรือคลิป ให้ย้อนหาภาพต้นฉบับ วันเวลา และบริบทเดิมก่อนถูกนำมาใช้ซ้ำ",
  },
] as const;

export const DEFAULT_SETTINGS: AppSettings = {
  sensitivity: "balanced",
  saveHistory: true,
  showDemoData: true,
  evidenceLookup: true,
  evidenceSourceMode: "thai-first",
  disabledRules: [],
  maxHistory: 100,
};

export const MAX_HISTORY_HARD_LIMIT = 200;

export function formatThaiDate(
  input: string | Date,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    ...options,
  }).format(date);
}

export function formatThaiTime(input: string | Date): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatRelativeThai(input: string | Date): string {
  const date = typeof input === "string" ? new Date(input) : input;
  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "เมื่อสักครู่";
  if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
  const days = Math.round(hours / 24);
  if (days < 8) return `${days} วันที่แล้ว`;
  return formatThaiDate(date);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("th-TH").format(value);
}

export function truncate(value: string, length = 140): string {
  const trimmed = value.trim().replace(/\s+/g, " ");
  return trimmed.length > length ? `${trimmed.slice(0, length - 1)}…` : trimmed;
}
