import type {
  Category,
  DemoAlert,
  SourceLibraryItem,
  Verdict,
} from "@/lib/types";
import { THAILAND_PROVINCES } from "@/data/thailand-map";

/**
 * Demo-only dataset. Every surface that renders this data must keep the
 * “ข้อมูลตัวอย่างสำหรับสาธิต” label visible. The claims are fictional and generic;
 * they are not sourced from real people, organisations or events.
 */
export const DEMO_DISCLAIMER =
  "ชุดข้อมูลตัวอย่างสำหรับสาธิตการทำงานของแดชบอร์ด ไม่ใช่ข่าวจริงหรือผลตรวจสอบจริง";

export const DEMO_WINDOW_LABEL = "25 พ.ย. – 8 ธ.ค. 2569";

export const SAMPLE_CLAIMS: {
  id: string;
  label: string;
  text: string;
  note: string;
  category: Category;
}[] = [
  {
    id: "health-miracle",
    label: "สุขภาพ",
    text: "ดื่มน้ำมะนาวอุ่นทุกเช้า รักษามะเร็งได้ 100% ไม่ต้องฉีดยา ไม่ต้องกินยา แชร์ต่อก่อนถูกลบ",
    note: "มีสัญญาณชี้นำหลายรายการ เหมาะสำหรับดูตัวอย่าง Truth Card",
    category: "health",
  },
  {
    id: "flood-rumor",
    label: "ภัยพิบัติ",
    text: "ด่วน! เขื่อนใหญ่แตกแล้ว น้ำจะท่วมกรุงเทพฯ คืนนี้ มีคนในกรมอุตุฯ บอกมา รีบแชร์ต่อให้ทุกคน",
    note: "อ้างแหล่งข่าวแบบไม่ระบุชื่อ พร้อมความเร่งด่วน",
    category: "disaster",
  },
  {
    id: "official-notice",
    label: "ประกาศทางการ",
    text: "กรมควบคุมโรคออกประกาศเตือนประชาชนเรื่องไข้หวัดใหญ่ตามฤดูกาล ดูรายละเอียดได้ที่ประกาศบนเว็บไซต์ https://ddc.moph.go.th/",
    note: "ตัวอย่างที่มีลิงก์โดเมนทางการ — ลิงก์เพียงอย่างเดียวไม่ทำให้ผลเป็น “พบแหล่งอ้างอิง”",
    category: "health",
  },
  {
    id: "investment",
    label: "การเงิน",
    text: "ลงทุนเพียง 5,000 บาท รับผลตอบแทน 30% ต่อเดือน การันตีคืนทุน ฝากถอนอัตโนมัติ สมัครเลยก่อนเต็ม",
    note: "ผลตอบแทนสูงเกินปกติ พร้อมการรับประกันกำไร",
    category: "finance",
  },
  {
    id: "unverified-report",
    label: "ยังตรวจสอบไม่ได้",
    text: "มีรายงานว่าพบชายปริศนาแจกเงินที่จังหวัดระยอง เมื่อคืนนี้ มีคนเห็นหลายคนแต่ยังไม่มีประกาศจากหน่วยงานใด",
    note: "ไม่มีสัญญาณรุนแรง แต่ยังขาดต้นทางที่ตรวจสอบได้",
    category: "social",
  },
  {
    id: "short-question",
    label: "ข้อมูลไม่พอ",
    text: "ข่าวนี้จริงหรือเปล่า?",
    note: "คำถามสั้น ๆ ไม่มีข้อกล่าวอ้างให้ตรวจ",
    category: "other",
  },
];

export const DEMO_ALERTS: DemoAlert[] = [
  {
    id: "demo-01",
    province: "กรุงเทพมหานคร",
    provinceEn: "Bangkok Metropolis",
    region: "ภาคกลาง",
    category: "health",
    verdict: "misleading",
    riskScore: 84,
    hoursAgo: 1,
    title: "ข้อความสุขภาพชวนเชื่อเรื่องน้ำมะนาวรักษามะเร็ง",
    channel: "Facebook",
  },
  {
    id: "demo-02",
    province: "เชียงใหม่",
    provinceEn: "Chiang Mai",
    region: "ภาคเหนือ",
    category: "finance",
    verdict: "misleading",
    riskScore: 76,
    hoursAgo: 2,
    title: "โพสต์ชักชวนลงทุนอ้างผลตอบแทน 30% ต่อเดือน",
    channel: "TikTok",
  },
  {
    id: "demo-03",
    province: "สงขลา",
    provinceEn: "Songkhla",
    region: "ภาคใต้",
    category: "disaster",
    verdict: "unverified",
    riskScore: 46,
    hoursAgo: 3,
    title: "ภาพน้ำท่วมถูกส่งต่อโดยไม่ระบุวันที่หรือพื้นที่",
    channel: "LINE",
  },
  {
    id: "demo-04",
    province: "ขอนแก่น",
    provinceEn: "Khon Kaen",
    region: "ภาคตะวันออกเฉียงเหนือ",
    category: "social",
    verdict: "unverified",
    riskScore: 41,
    hoursAgo: 4,
    title: "ประกาศปิดโรงเรียนจากลิงก์ที่ไม่ทราบที่มา",
    channel: "Facebook",
  },
  {
    id: "demo-05",
    province: "กรุงเทพมหานคร",
    provinceEn: "Bangkok Metropolis",
    region: "ภาคกลาง",
    category: "health",
    verdict: "misleading",
    riskScore: 88,
    hoursAgo: 5,
    title: "ข้อความอ้างวัคซีนมีชิปติดตามในร่างกาย",
    channel: "X",
  },
  {
    id: "demo-06",
    province: "นนทบุรี",
    provinceEn: "Nonthaburi",
    region: "ภาคกลาง",
    category: "technology",
    verdict: "misleading",
    riskScore: 80,
    hoursAgo: 6,
    title: "ลิงก์ QR รับเงินช่วยเหลือจากบัญชีปลอม",
    channel: "SMS",
  },
  {
    id: "demo-07",
    province: "ภูเก็ต",
    provinceEn: "Phuket",
    region: "ภาคใต้",
    category: "disaster",
    verdict: "unverified",
    riskScore: 53,
    hoursAgo: 7,
    title: "คลิปพายุอ้างว่าเป็นเหตุการณ์วันนี้แต่ไม่ระบุเวลา",
    channel: "TikTok",
  },
  {
    id: "demo-08",
    province: "นครราชสีมา",
    provinceEn: "Nakhon Ratchasima",
    region: "ภาคตะวันออกเฉียงเหนือ",
    category: "social",
    verdict: "misleading",
    riskScore: 67,
    hoursAgo: 8,
    title: "โพสต์ห้ามใช้บัตรประชาชนซื้อสินค้าโดยไม่มีประกาศ",
    channel: "Facebook",
  },
  {
    id: "demo-09",
    province: "อุดรธานี",
    provinceEn: "Udon Thani",
    region: "ภาคตะวันออกเฉียงเหนือ",
    category: "health",
    verdict: "unverified",
    riskScore: 44,
    hoursAgo: 9,
    title: "ข้อความอ้างสรรพคุณสมุนไพรลดน้ำตาลในเลือด",
    channel: "LINE",
  },
  {
    id: "demo-10",
    province: "ชลบุรี",
    provinceEn: "Chon Buri",
    region: "ภาคตะวันออก",
    category: "finance",
    verdict: "misleading",
    riskScore: 73,
    hoursAgo: 10,
    title: "โพสต์ชวนแชร์เบอร์ติดต่อรับงานออนไลน์รายได้สูง",
    channel: "Facebook",
  },
  {
    id: "demo-11",
    province: "เชียงราย",
    provinceEn: "Chiang Rai",
    region: "ภาคเหนือ",
    category: "disaster",
    verdict: "unverified",
    riskScore: 39,
    hoursAgo: 11,
    title: "ภาพภัยพิบัติเก่าถูกนำมาใช้ซ้ำกับเหตุการณ์ใหม่",
    channel: "X",
  },
  {
    id: "demo-12",
    province: "สุราษฎร์ธานี",
    provinceEn: "Surat Thani",
    region: "ภาคใต้",
    category: "disaster",
    verdict: "misleading",
    riskScore: 62,
    hoursAgo: 12,
    title: "ประกาศกรมอุตุฯ ที่ถูกตัดต่อและขาดวันที่",
    channel: "LINE",
  },
  {
    id: "demo-13",
    province: "กรุงเทพมหานคร",
    provinceEn: "Bangkok Metropolis",
    region: "ภาคกลาง",
    category: "technology",
    verdict: "misleading",
    riskScore: 78,
    hoursAgo: 14,
    title: "ข้อความอ้าง AI ทำนายแผ่นดินไหวล่วงหน้า",
    channel: "TikTok",
  },
  {
    id: "demo-14",
    province: "ยะลา",
    provinceEn: "Yala",
    region: "ภาคใต้",
    category: "politics",
    verdict: "unverified",
    riskScore: 47,
    hoursAgo: 16,
    title: "โพสต์ข่าวลือเรื่องการแจกเงินโดยไม่มีประกาศ",
    channel: "Facebook",
  },
  {
    id: "demo-15",
    province: "ระยอง",
    provinceEn: "Rayong",
    region: "ภาคตะวันออก",
    category: "health",
    verdict: "misleading",
    riskScore: 82,
    hoursAgo: 18,
    title: "โพสต์ขายผลิตภัณฑ์อ้างรักษาเบาหวานโดยไม่ต้องกินยา",
    channel: "Facebook",
  },
  {
    id: "demo-16",
    province: "สงขลา",
    provinceEn: "Songkhla",
    region: "ภาคใต้",
    category: "technology",
    verdict: "misleading",
    riskScore: 85,
    hoursAgo: 20,
    title: "ลิงก์เว็บปลอมที่ออกแบบคล้ายหน่วยงานรัฐ",
    channel: "SMS",
  },
  {
    id: "demo-17",
    province: "แม่ฮ่องสอน",
    provinceEn: "Mae Hong Son",
    region: "ภาคเหนือ",
    category: "social",
    verdict: "unverified",
    riskScore: 36,
    hoursAgo: 22,
    title: "ข้อความขอความช่วยเหลือที่ยังไม่มีผู้ยืนยัน",
    channel: "LINE",
  },
  {
    id: "demo-18",
    province: "นครศรีธรรมราช",
    provinceEn: "Nakhon Si Thammarat",
    region: "ภาคใต้",
    category: "social",
    verdict: "unverified",
    riskScore: 43,
    hoursAgo: 25,
    title: "ภาพอุบัติเหตุที่ถูกอ้างว่าเกิดในอีกจังหวัด",
    channel: "Facebook",
  },
  {
    id: "demo-19",
    province: "กรุงเทพมหานคร",
    provinceEn: "Bangkok Metropolis",
    region: "ภาคกลาง",
    category: "politics",
    verdict: "unverified",
    riskScore: 45,
    hoursAgo: 28,
    title: "ข้อความการเมืองอ้างผลสำรวจโดยไม่มีแหล่งข้อมูล",
    channel: "X",
  },
  {
    id: "demo-20",
    province: "เชียงใหม่",
    provinceEn: "Chiang Mai",
    region: "ภาคเหนือ",
    category: "technology",
    verdict: "misleading",
    riskScore: 86,
    hoursAgo: 30,
    title: "คลิปเสียงบุคคลสาธารณะที่อาจสร้างด้วย AI",
    channel: "TikTok",
  },
  {
    id: "demo-21",
    province: "ขอนแก่น",
    provinceEn: "Khon Kaen",
    region: "ภาคตะวันออกเฉียงเหนือ",
    category: "politics",
    verdict: "insufficient",
    riskScore: 34,
    hoursAgo: 33,
    title: "โพสต์อ้างนโยบายใหม่ที่ยังไม่มีประกาศรองรับ",
    channel: "Facebook",
  },
  {
    id: "demo-22",
    province: "อุบลราชธานี",
    provinceEn: "Ubon Ratchathani",
    region: "ภาคตะวันออกเฉียงเหนือ",
    category: "technology",
    verdict: "misleading",
    riskScore: 77,
    hoursAgo: 36,
    title: "ลิงก์ทุนการศึกษาปลอมที่ขอข้อมูลส่วนตัว",
    channel: "LINE",
  },
  {
    id: "demo-23",
    province: "ราชบุรี",
    provinceEn: "Ratchaburi",
    region: "ภาคตะวันตก",
    category: "other",
    verdict: "unverified",
    riskScore: 35,
    hoursAgo: 40,
    title: "ข้อความอ้างเลขเด็ดจาก AI โดยไม่มีที่มา",
    channel: "Facebook",
  },
  {
    id: "demo-24",
    province: "ปัตตานี",
    provinceEn: "Pattani",
    region: "ภาคใต้",
    category: "finance",
    verdict: "misleading",
    riskScore: 66,
    hoursAgo: 45,
    title: "ภาพสลากออมสินปลอมที่แชร์ในกลุ่มซื้อขาย",
    channel: "Facebook",
  },
  {
    id: "demo-25",
    province: "พิษณุโลก",
    provinceEn: "Phitsanulok",
    region: "ภาคเหนือ",
    category: "health",
    verdict: "unverified",
    riskScore: 32,
    hoursAgo: 49,
    title: "โพสต์ชวนเชื่อเรื่องการนอนน้อยแต่สุขภาพดี",
    channel: "TikTok",
  },
  {
    id: "demo-26",
    province: "สมุทรปราการ",
    provinceEn: "Samut Prakan",
    region: "ภาคกลาง",
    category: "health",
    verdict: "misleading",
    riskScore: 71,
    hoursAgo: 54,
    title: "ข่าวลือเรื่องน้ำประปาปนเปื้อนโดยไม่มีประกาศ",
    channel: "LINE",
  },
  {
    id: "demo-27",
    province: "หนองคาย",
    provinceEn: "Nong Khai",
    region: "ภาคตะวันออกเฉียงเหนือ",
    category: "social",
    verdict: "unverified",
    riskScore: 42,
    hoursAgo: 58,
    title: "ข้อความแจกเงินจากมูลนิธิที่ยังตรวจสอบไม่ได้",
    channel: "Facebook",
  },
  {
    id: "demo-28",
    province: "ตรัง",
    provinceEn: "Trang",
    region: "ภาคใต้",
    category: "technology",
    verdict: "misleading",
    riskScore: 69,
    hoursAgo: 63,
    title: "ลิงก์แบบสอบถามที่ขอเลขบัตรประชาชน",
    channel: "LINE",
  },
  {
    id: "demo-29",
    province: "นครสวรรค์",
    provinceEn: "Nakhon Sawan",
    region: "ภาคกลาง",
    category: "other",
    verdict: "unverified",
    riskScore: 37,
    hoursAgo: 70,
    title: "โพสต์อ้างผลวิจัยล่าสุดโดยไม่ระบุสถาบัน",
    channel: "Facebook",
  },
  {
    id: "demo-30",
    province: "นครพนม",
    provinceEn: "Nakhon Phanom",
    region: "ภาคตะวันออกเฉียงเหนือ",
    category: "finance",
    verdict: "unverified",
    riskScore: 49,
    hoursAgo: 78,
    title: "โพสต์ชวนลงทุนสินทรัพย์ดิจิทัลอ้างผลตอบแทนสูง",
    channel: "TikTok",
  },
];

export const DEMO_TREND = [
  { label: "25 พ.ย.", scanned: 214, risky: 58, sourced: 29 },
  { label: "26 พ.ย.", scanned: 236, risky: 64, sourced: 31 },
  { label: "27 พ.ย.", scanned: 228, risky: 61, sourced: 28 },
  { label: "28 พ.ย.", scanned: 251, risky: 72, sourced: 35 },
  { label: "29 พ.ย.", scanned: 274, risky: 78, sourced: 40 },
  { label: "30 พ.ย.", scanned: 302, risky: 88, sourced: 46 },
  { label: "1 ธ.ค.", scanned: 268, risky: 73, sourced: 37 },
  { label: "2 ธ.ค.", scanned: 285, risky: 81, sourced: 41 },
  { label: "3 ธ.ค.", scanned: 310, risky: 90, sourced: 48 },
  { label: "4 ธ.ค.", scanned: 296, risky: 84, sourced: 44 },
  { label: "5 ธ.ค.", scanned: 324, risky: 95, sourced: 51 },
  { label: "6 ธ.ค.", scanned: 341, risky: 102, sourced: 56 },
  { label: "7 ธ.ค.", scanned: 318, risky: 91, sourced: 49 },
  { label: "8 ธ.ค.", scanned: 354, risky: 108, sourced: 58 },
];

export const DEMO_TOTALS = DEMO_TREND.reduce(
  (totals, day) => ({
    scanned: totals.scanned + day.scanned,
    risky: totals.risky + day.risky,
    sourced: totals.sourced + day.sourced,
  }),
  { scanned: 0, risky: 0, sourced: 0 },
);

export const DEMO_STATUS_COUNTS: Record<Verdict, number> = {
  verified: 593,
  misleading: 1145,
  unverified: 1898,
  insufficient: 365,
};

export const DEMO_CATEGORY_COUNTS: { category: Category; value: number }[] = [
  { category: "health", value: 355 },
  { category: "disaster", value: 241 },
  { category: "finance", value: 183 },
  { category: "technology", value: 149 },
  { category: "social", value: 115 },
  { category: "politics", value: 69 },
  { category: "other", value: 34 },
];

const PROVINCE_WEIGHT: Record<string, number> = {
  "Bangkok Metropolis": 26,
  "Chiang Mai": 17,
  "Chon Buri": 14,
  "Khon Kaen": 13,
  Songkhla: 12,
  "Nakhon Ratchasima": 12,
  Phuket: 11,
  "Surat Thani": 10,
  "Udon Thani": 10,
  "Nakhon Si Thammarat": 9,
  "Chiang Rai": 9,
  Rayong: 9,
  Nonthaburi: 8,
  "Samut Prakan": 8,
  "Ubon Ratchathani": 8,
  "Nakhon Sawan": 7,
  "Pathum Thani": 7,
  "Prachuap Khiri Khan": 6,
  Yala: 6,
  Pattani: 6,
  Trang: 5,
  "Nong Khai": 5,
  "Mae Hong Son": 4,
  "Nakhon Phanom": 5,
  Ratchaburi: 5,
  "Phitsanulok": 5,
};

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 997;
  }
  return hash;
}

const CATEGORY_ROTATION: Category[] = [
  "health",
  "disaster",
  "finance",
  "technology",
  "social",
  "politics",
];

export interface DemoProvinceStat {
  signals: number;
  risk: number;
  category: Category;
}

export const DEMO_PROVINCE_STATS: Record<string, DemoProvinceStat> =
  Object.fromEntries(
    THAILAND_PROVINCES.map((province, index) => {
      const hash = hashString(province.name);
      const base = PROVINCE_WEIGHT[province.name] ?? (hash % 5) + 1;
      const signals = base + (hash % 4) * 2;
      const risk = Math.min(93, 28 + (hash % 55) + (province.region === "ภาคกลาง" ? 4 : 0));
      return [
        province.name,
        {
          signals,
          risk,
          category: CATEGORY_ROTATION[(hash + index) % CATEGORY_ROTATION.length],
        },
      ];
    }),
  );

export const SOURCE_LIBRARY: SourceLibraryItem[] = [
  {
    id: "afnc",
    name: "ศูนย์ต่อต้านข่าวปลอม ประเทศไทย",
    nameEn: "Anti-Fake News Center Thailand",
    url: "https://www.antifakenewscenter.com/",
    category: "factcheck",
    description:
      "ศูนย์ประสานงานรับแจ้งและตรวจสอบข่าวปลอมในประเทศไทย เปิดเผยช่องทางแจ้งเบาะแสและรายการข่าวที่ตรวจแล้ว",
    tags: ["ข่าวปลอม", "แจ้งเบาะแส", "หน่วยงานรัฐ"],
    tier: "factcheck",
    language: "th",
  },
  {
    id: "thaipbs-verify",
    name: "Thai PBS Verify",
    nameEn: "Thai PBS Verify",
    url: "https://www.thaipbs.or.th/verify",
    category: "factcheck",
    description:
      "พื้นที่ตรวจสอบข้อเท็จจริงของ Thai PBS พร้อมบทความอธิบายหลักฐานและบริบทของประเด็นที่แพร่กระจาย",
    tags: ["ตรวจสอบข้อเท็จจริง", "สื่อสาธารณะ"],
    tier: "factcheck",
    language: "th",
  },
  {
    id: "afp-factcheck",
    name: "AFP Fact Check",
    nameEn: "AFP Fact Check",
    url: "https://factcheck.afp.com/",
    category: "factcheck",
    description:
      "ทีมตรวจสอบข้อเท็จจริงระดับโลกของ AFP มีบทความทั้งภาษาอังกฤษและภาษาไทย ระบุวันที่และหลักฐานอ้างอิง",
    tags: ["นานาชาติ", "ภาพและวิดีโอ", "ภาษาไทย"],
    tier: "factcheck",
    language: "multi",
  },
  {
    id: "google-factcheck",
    name: "Google Fact Check Explorer",
    nameEn: "Google Fact Check Explorer",
    url: "https://toolbox.google.com/factcheck/explorer",
    category: "factcheck",
    description:
      "เครื่องมือค้นหาบทความตรวจสอบข้อเท็จจริงจากสำนักข่าวและองค์กรที่เข้าร่วม โปรดตรวจวันที่และบริบทของแต่ละรายการ",
    tags: ["เครื่องมือค้นหา", "หลายแหล่ง"],
    tier: "factcheck",
    language: "multi",
  },
  {
    id: "reuters-factcheck",
    name: "Reuters Fact Check",
    nameEn: "Reuters Fact Check",
    url: "https://www.reuters.com/fact-check/",
    category: "factcheck",
    description:
      "บทความตรวจสอบข้อเท็จจริงของ Reuters พร้อมระเบียบวิธีและลิงก์หลักฐานต้นทาง",
    tags: ["นานาชาติ", "ภาพและวิดีโอ"],
    tier: "media",
    language: "en",
  },
  {
    id: "ap-factcheck",
    name: "AP Fact Check",
    nameEn: "AP Fact Check",
    url: "https://apnews.com/hub/ap-fact-check",
    category: "factcheck",
    description:
      "การตรวจสอบข้อเท็จจริงของ Associated Press ครอบคลุมการเมือง สุขภาพ และภาพที่ถูกนำมาใช้ผิดบริบท",
    tags: ["นานาชาติ", "การเมือง", "สุขภาพ"],
    tier: "media",
    language: "en",
  },
  {
    id: "ddc",
    name: "กรมควบคุมโรค",
    nameEn: "Department of Disease Control",
    url: "https://ddc.moph.go.th/",
    category: "official",
    description:
      "ประกาศและข้อมูลโรคติดเชื้อจากหน่วยงานสาธารณสุขของไทย ใช้ตรวจสอบข้อความสุขภาพและมาตรการป้องกันโรค",
    tags: ["สุขภาพ", "ประกาศราชการ", ".go.th"],
    tier: "official",
    language: "th",
  },
  {
    id: "tmd",
    name: "กรมอุตุนิยมวิทยา",
    nameEn: "Thai Meteorological Department",
    url: "https://www.tmd.go.th/",
    category: "official",
    description:
      "พยากรณ์อากาศและประกาศเตือนภัยจากหน่วยงานราชการ ใช้เทียบกับข้อความเรื่องพายุ น้ำท่วม และสภาพอากาศ",
    tags: ["ภัยพิบัติ", "สภาพอากาศ", ".go.th"],
    tier: "official",
    language: "th",
  },
  {
    id: "nso",
    name: "สำนักงานสถิติแห่งชาติ",
    nameEn: "National Statistical Office",
    url: "https://www.nso.go.th/",
    category: "data",
    description:
      "ข้อมูลสถิติและผลสำรวจของประเทศ ใช้ตรวจที่มาของตัวเลขและเปอร์เซ็นต์ที่ถูกอ้างในข้อความ",
    tags: ["สถิติ", "ผลสำรวจ", ".go.th"],
    tier: "official",
    language: "th",
  },
  {
    id: "bot",
    name: "ธนาคารแห่งประเทศไทย",
    nameEn: "Bank of Thailand",
    url: "https://www.bot.or.th/",
    category: "official",
    description:
      "ประกาศและคำเตือนด้านการเงินจากธนาคารกลาง ใช้ตรวจข้อความลงทุน ผลิตภัณฑ์การเงิน และภัยฉ้อโกง",
    tags: ["การเงิน", "ประกาศราชการ", ".go.th"],
    tier: "official",
    language: "th",
  },
  {
    id: "sec",
    name: "สำนักงาน ก.ล.ต.",
    nameEn: "Securities and Exchange Commission Thailand",
    url: "https://www.sec.or.th/",
    category: "official",
    description:
      "ข้อมูลผู้ออกหลักทรัพย์และคำเตือนการลงทุน ใช้ตรวจว่าผลิตภัณฑ์หรือผู้ให้บริการรายนั้นได้รับอนุญาตหรือไม่",
    tags: ["การลงทุน", "ใบอนุญาต", ".go.th"],
    tier: "official",
    language: "th",
  },
  {
    id: "thaicert",
    name: "ThaiCERT",
    nameEn: "Thailand Computer Emergency Response Team",
    url: "https://www.thaicert.or.th/",
    category: "official",
    description:
      "คำเตือนภัยไซเบอร์และช่องทางแจ้งเหตุจากหน่วยงานความมั่นคงปลอดภัยสารสนเทศ",
    tags: ["ไซเบอร์", "ฟิชชิ่ง", ".go.th"],
    tier: "official",
    language: "th",
  },
  {
    id: "data-go-th",
    name: "data.go.th",
    nameEn: "Open Government Data",
    url: "https://data.go.th/",
    category: "data",
    description:
      "พอร์ทัลข้อมูลเปิดภาครัฐสำหรับค้นชุดข้อมูลต้นทางและตรวจตัวเลขที่ถูกอ้างถึง",
    tags: ["ข้อมูลเปิด", "สถิติ", ".go.th"],
    tier: "official",
    language: "th",
  },
  {
    id: "who",
    name: "องค์การอนามัยโลก",
    nameEn: "World Health Organization",
    url: "https://www.who.int/",
    category: "official",
    description:
      "ข้อมูลสุขภาพระดับโลกและหน้า Fact sheets ที่อ้างอิงงานวิจัย เหมาะสำหรับตรวจข้อความสุขภาพข้ามประเทศ",
    tags: ["สุขภาพ", "นานาชาติ"],
    tier: "official",
    language: "multi",
  },
  {
    id: "sift",
    name: "SIFT: Four Moves",
    nameEn: "SIFT method by Mike Caulfield",
    url: "https://hapgood.us/2019/06/19/sift-the-four-moves/",
    category: "literacy",
    description:
      "วิธีตรวจสอบข้อมูล 4 ขั้นที่ TruthNOW ใช้เป็นกรอบ: หยุด ตรวจที่มา หาแหล่งที่ดีกว่า และตามรอยต้นฉบับ",
    tags: ["ทักษะสื่อ", "ระเบียบวิธี"],
    tier: "unknown",
    language: "en",
  },
  {
    id: "invid",
    name: "InVID Verification Plugin",
    nameEn: "InVID-WeVerify",
    url: "https://www.invid-project.eu/tools-and-services/invid-verification-plugin/",
    category: "literacy",
    description:
      "ส่วนขยายสำหรับตรวจภาพและวิดีโอ: ค้นภาพย้อนกลับ ตรวจ metadata และแบ่งเฟรมวิดีโอ",
    tags: ["เครื่องมือ", "ภาพและวิดีโอ"],
    tier: "unknown",
    language: "multi",
  },
  {
    id: "tineye",
    name: "TinEye Reverse Image Search",
    nameEn: "TinEye",
    url: "https://tineye.com/",
    category: "literacy",
    description:
      "เครื่องมือค้นหาภาพย้อนกลับเพื่อดูว่าภาพเดียวกันปรากฏที่ใดและ earliest match คือเมื่อไร",
    tags: ["เครื่องมือ", "ภาพ"],
    tier: "unknown",
    language: "en",
  },
  {
    id: "fullfact",
    name: "Full Fact",
    nameEn: "Full Fact",
    url: "https://fullfact.org/",
    category: "factcheck",
    description:
      "องค์กรตรวจสอบข้อเท็จจริงอิสระจากสหราชอาณาจักร มีคำอธิบายวิธีอ่านหลักฐานที่เข้าใจง่าย",
    tags: ["นานาชาติ", "ระเบียบวิธี"],
    tier: "factcheck",
    language: "en",
  },
];

export const DEMO_RECENT_ALERTS = DEMO_ALERTS.slice(0, 8);

export function demoAgo(hours: number): string {
  if (hours < 1) return "เมื่อสักครู่";
  if (hours < 24) return `${hours} ชม.ที่แล้ว`;
  const days = Math.round(hours / 24);
  return `${days} วันที่แล้ว`;
}

export const HERO_DEMO_TEXT = SAMPLE_CLAIMS[0].text;
