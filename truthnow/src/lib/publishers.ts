import type {
  EvidenceItem,
  EvidenceSourceMode,
  PublisherTier,
} from "@/lib/types";

/**
 * Curated publisher allow-list.
 *
 * This list decides *ordering and labelling* only. Being on it is not proof
 * that a claim is true: a newsroom can still report a rumour, and a fact-check
 * article can be outdated. The UI always shows the raw rating, the date and the
 * publisher so a reader can check the original.
 *
 * `hosts` are matched against both the review URL hostname and the publisher
 * site, so subdomains (verify.thaipbs.or.th) and regional editions match.
 */
export interface TrustedPublisher {
  id: string;
  name: string;
  hosts: string[];
  tier: PublisherTier;
  note: string;
}

export const TRUSTED_PUBLISHERS: TrustedPublisher[] = [
  {
    id: "thaipbs-verify",
    name: "Thai PBS Verify",
    hosts: ["thaipbs.or.th", "verify.thaipbs.or.th"],
    tier: "thai-factcheck",
    note: "ทีมตรวจสอบข้อเท็จจริงของ Thai PBS",
  },
  {
    id: "thaipbs",
    name: "Thai PBS",
    hosts: ["thaipbs.or.th"],
    tier: "thai-media",
    note: "สื่อสาธารณะของไทย",
  },
  {
    id: "thairath-tv",
    name: "ไทยรัฐทีวี",
    hosts: ["thairath.co.th", "thairath.tv", "tv.thairath.co.th"],
    tier: "thai-media",
    note: "สถานีโทรทัศน์ไทยรัฐทีวี",
  },
  {
    id: "nbt",
    name: "สถานีโทรทัศน์ NBT",
    hosts: ["nbt.or.th", "thaitv.co.th"],
    tier: "thai-media",
    note: "สถานีวิทยุโทรทัศน์แห่งประเทศไทย กรมประชาสัมพันธ์",
  },
  {
    id: "prd",
    name: "กรมประชาสัมพันธ์",
    hosts: ["prd.go.th"],
    tier: "thai-official",
    note: "หน่วยงานรัฐด้านการประชาสัมพันธ์",
  },
  {
    id: "afnc",
    name: "ศูนย์ต่อต้านข่าวปลอม",
    hosts: ["antifakenewscenter.com"],
    tier: "thai-factcheck",
    note: "ศูนย์ต่อต้านข่าวปลอม ประเทศไทย",
  },
  {
    id: "afp-thailand",
    name: "AFP Fact Check",
    hosts: ["factcheck.afp.com", "afp.com"],
    tier: "intl-factcheck",
    note: "AFP Fact Check (มีฉบับภาษาไทย)",
  },
  {
    id: "matichon",
    name: "มติชน",
    hosts: ["matichon.co.th"],
    tier: "thai-media",
    note: "หนังสือพิมพ์มติชน",
  },
  {
    id: "prachatai",
    name: "ประชาไท",
    hosts: ["prachatai.com"],
    tier: "thai-media",
    note: "สำนักข่าวประชาไท",
  },
  {
    id: "isranews",
    name: "อิศรา",
    hosts: ["isranews.org"],
    tier: "thai-media",
    note: "ศูนย์ข่าวอิศรา (ข่าวสืบสวน)",
  },
  {
    id: "thestandard",
    name: "The Standard",
    hosts: ["thestandard.co"],
    tier: "thai-media",
    note: "สำนักข่าว The Standard",
  },
  {
    id: "bangkokpost",
    name: "Bangkok Post",
    hosts: ["bangkokpost.com"],
    tier: "thai-media",
    note: "หนังสือพิมพ์บางกอกโพสต์",
  },
  {
    id: "reuters",
    name: "Reuters",
    hosts: ["reuters.com"],
    tier: "intl-factcheck",
    note: "สำนักข่าวรอยเตอร์",
  },
  {
    id: "ap",
    name: "Associated Press",
    hosts: ["apnews.com"],
    tier: "intl-factcheck",
    note: "สำนักข่าว AP",
  },
  {
    id: "snopes",
    name: "Snopes",
    hosts: ["snopes.com"],
    tier: "intl-factcheck",
    note: "องค์กรตรวจสอบข้อเท็จจริงสหรัฐฯ",
  },
  {
    id: "politifact",
    name: "PolitiFact",
    hosts: ["politifact.com"],
    tier: "intl-factcheck",
    note: "องค์กรตรวจสอบข้อเท็จจริงสหรัฐฯ",
  },
];

const THAI_TIERS = new Set<PublisherTier>([
  "thai-factcheck",
  "thai-media",
  "thai-official",
]);

export const PUBLISHER_TIER_LABEL: Record<
  PublisherTier,
  { label: string; short: string; detail: string }
> = {
  "thai-factcheck": {
    label: "องค์กรตรวจสอบไทย",
    short: "Fact Check ไทย",
    detail:
      "องค์กรไทยที่เผยแพร่บทความตรวจสอบ — คำตัดสินเป็นขององค์กรนั้น ไม่ใช่ของ TruthNOW",
  },
  "thai-media": {
    label: "สื่อไทยที่จัดชั้น",
    short: "สื่อไทย",
    detail:
      "สำนักข่าวไทยที่มีกระบวนการบรรณาธิการ — การเป็นสื่อชื่อดังไม่ได้รับประกันว่าข้อความนั้นจริง",
  },
  "thai-official": {
    label: "หน่วยงานรัฐไทย",
    short: "รัฐ",
    detail:
      "หน่วยงานรัฐที่ตรวจสอบตัวตนได้ — ต้องอ่านประกาศต้นฉบับและวันที่เสมอ",
  },
  "intl-factcheck": {
    label: "องค์กรตรวจสอบต่างประเทศ",
    short: "Fact Check นานาชาติ",
    detail:
      "องค์กรตรวจสอบข้อเท็จจริงต่างประเทศ — อาจตรวจบริบทไทยไม่ครบทุกมิติ",
  },
  other: {
    label: "ผู้เผยแพร่อื่น",
    short: "อื่น ๆ",
    detail:
      "ยังไม่อยู่ในรายการที่ระบบจัดชั้น — ไม่ได้แปลว่าไม่น่าเชื่อถือ แต่ต้องตรวจต้นทางเอง",
  },
};

function normaliseHost(value: string): string {
  return value
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .trim();
}

function hostMatches(host: string, hosts: string[]): boolean {
  return hosts.some((item) => host === item || host.endsWith(`.${item}`));
}

/**
 * Finds the allow-list entry for a publisher, using the review URL first and
 * the publisher name as a fallback (Google sometimes returns only a name).
 */
export function matchPublisher(
  url?: string,
  publisherSite?: string,
  publisherName?: string,
): TrustedPublisher | null {
  const hosts: string[] = [];
  for (const value of [url, publisherSite]) {
    if (!value) continue;
    const host = normaliseHost(value);
    if (host.includes(".")) hosts.push(host);
  }

  for (const entry of TRUSTED_PUBLISHERS) {
    if (hosts.some((host) => hostMatches(host, entry.hosts))) return entry;
  }

  if (publisherName) {
    const name = publisherName.trim().toLowerCase();
    const byName = TRUSTED_PUBLISHERS.find(
      (entry) =>
        entry.name.toLowerCase() === name ||
        name.includes(entry.name.toLowerCase()),
    );
    if (byName) return byName;
  }

  return null;
}

export function publisherTierOf(item: {
  url?: string;
  publisherSite?: string;
  publisher?: string;
}): PublisherTier {
  return matchPublisher(item.url, item.publisherSite, item.publisher)?.tier ?? "other";
}

export function isThaiPublisher(tier: PublisherTier | undefined): boolean {
  return tier ? THAI_TIERS.has(tier) : false;
}

export function isPreferredPublisher(item: EvidenceItem): boolean {
  if (item.preferred !== undefined) return item.preferred;
  return Boolean(item.publisherTier && item.publisherTier !== "other");
}

/**
 * Orders retrieved articles for display and for verdict merging.
 *
 * `thai-first` keeps every article but lifts Thai fact-checkers and Thai
 * newsrooms above other publishers of similar relevance. `thai-only` hides
 * non-Thai publishers entirely (the caller must say so in the UI). `all` keeps
 * pure similarity order.
 */
export function rankEvidence(
  items: EvidenceItem[],
  mode: EvidenceSourceMode,
): EvidenceItem[] {
  const withTier = items.map((item) => ({
    ...item,
    publisherTier: item.publisherTier ?? publisherTierOf(item),
    preferred:
      item.preferred ??
      Boolean(
        (item.publisherTier ?? publisherTierOf(item)) !== "other",
      ),
  }));

  const filtered =
    mode === "thai-only"
      ? withTier.filter((item) => isThaiPublisher(item.publisherTier))
      : withTier;

  const tierWeight = (tier: PublisherTier | undefined): number => {
    switch (tier) {
      case "thai-factcheck":
        return 12;
      case "thai-official":
        return 8;
      case "thai-media":
        return 6;
      case "intl-factcheck":
        return 3;
      default:
        return 0;
    }
  };

  return [...filtered].sort((a, b) => {
    if (mode === "all") {
      if (b.similarity !== a.similarity) return b.similarity - a.similarity;
      return (b.reviewDate ?? "").localeCompare(a.reviewDate ?? "");
    }
    const scoreA = a.similarity + tierWeight(a.publisherTier);
    const scoreB = b.similarity + tierWeight(b.publisherTier);
    if (scoreB !== scoreA) return scoreB - scoreA;
    if (b.similarity !== a.similarity) return b.similarity - a.similarity;
    return (b.reviewDate ?? "").localeCompare(a.reviewDate ?? "");
  });
}

export function sourceModeLabel(mode: EvidenceSourceMode): string {
  switch (mode) {
    case "thai-only":
      return "เฉพาะสื่อไทยที่จัดชั้น";
    case "all":
      return "ทุกแหล่งตามความใกล้เคียง";
    default:
      return "สื่อไทยก่อน";
  }
}
