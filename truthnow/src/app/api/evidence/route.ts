import {
  EVIDENCE_MAX_QUERY_LENGTH,
  EVIDENCE_PROVIDER_LABEL,
  classifyRating,
  similarityScore,
} from "@/lib/evidence";
import { publisherTierOf } from "@/lib/publishers";
import type { EvidenceBundle, EvidenceItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const GOOGLE_ENDPOINT =
  "https://factchecktools.googleapis.com/v1alpha1/claims:search";
const CACHE_TTL_MS = 10 * 60 * 1000;
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60 * 1000;

interface GoogleClaimReview {
  publisher?: { name?: string; site?: string };
  url?: string;
  title?: string;
  reviewDate?: string;
  textualRating?: string;
  languageCode?: string;
}

interface GoogleClaim {
  text?: string;
  claimant?: string;
  claimReview?: GoogleClaimReview[];
}

interface GoogleSearchResponse {
  claims?: GoogleClaim[];
}

interface CacheEntry {
  expiresAt: number;
  bundle: EvidenceBundle;
}

const globalState = globalThis as typeof globalThis & {
  __tnEvidenceCache?: Map<string, CacheEntry>;
  __tnEvidenceRate?: Map<string, { count: number; resetAt: number }>;
};

const cache = (globalState.__tnEvidenceCache ??= new Map());
const rateBuckets = (globalState.__tnEvidenceRate ??= new Map());

function getApiKey(): string | undefined {
  return (
    process.env.GOOGLE_FACTCHECK_API_KEY?.trim() ||
    process.env.GOOGLE_FACT_CHECK_API_KEY?.trim() ||
    undefined
  );
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function isRateLimited(request: Request): boolean {
  const now = Date.now();
  if (rateBuckets.size > 500) {
    for (const [key, value] of rateBuckets) {
      if (value.resetAt < now) rateBuckets.delete(key);
    }
  }
  const key = clientIp(request);
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (bucket.count >= RATE_LIMIT) return true;
  bucket.count += 1;
  return false;
}

function normalizeQuery(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const query = value.replace(/\s+/g, " ").trim();
  if (query.length < 8 || query.length > EVIDENCE_MAX_QUERY_LENGTH) return null;
  return query;
}

async function searchGoogle(
  query: string,
  apiKey: string,
  languageCode?: string,
): Promise<GoogleSearchResponse> {
  const url = new URL(GOOGLE_ENDPOINT);
  url.searchParams.set("query", query);
  url.searchParams.set("pageSize", "10");
  url.searchParams.set("key", apiKey);
  if (languageCode) url.searchParams.set("languageCode", languageCode);

  const response = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    const error = new Error(`upstream-${response.status}`);
    (error as Error & { status?: number }).status = response.status;
    throw error;
  }
  return (await response.json()) as GoogleSearchResponse;
}

function normalizeItems(
  payload: GoogleSearchResponse,
  query: string,
): EvidenceItem[] {
  const items: EvidenceItem[] = [];
  const seen = new Set<string>();

  for (const claim of payload.claims ?? []) {
    const claimReviewed =
      typeof claim.text === "string" ? claim.text.replace(/\s+/g, " ").trim() : "";
    const reviews = Array.isArray(claim.claimReview) ? claim.claimReview : [];

    for (const review of reviews) {
      if (
        typeof review.url !== "string" ||
        typeof review.title !== "string" ||
        !review.url ||
        !review.title
      ) {
        continue;
      }
      let parsed: URL;
      try {
        parsed = new URL(review.url);
      } catch {
        continue;
      }
      if (!["http:", "https:"].includes(parsed.protocol)) continue;
      if (seen.has(review.url)) continue;
      seen.add(review.url);

      const rating =
        typeof review.textualRating === "string" && review.textualRating.trim()
          ? review.textualRating.trim()
          : "ไม่ระบุคำตัดสิน";
      const compareText = claimReviewed || review.title;
      const publisher =
        typeof review.publisher?.name === "string" && review.publisher.name.trim()
          ? review.publisher.name.trim()
          : parsed.hostname.replace(/^www\./, "");
      const publisherSite =
        typeof review.publisher?.site === "string"
          ? review.publisher.site
          : parsed.hostname.replace(/^www\./, "");
      const publisherTier = publisherTierOf({
        url: review.url,
        publisherSite,
        publisher,
      });

      items.push({
        id: review.url,
        claimReviewed,
        claimant:
          typeof claim.claimant === "string" && claim.claimant.trim()
            ? claim.claimant.trim()
            : undefined,
        rating,
        ratingGroup: classifyRating(rating),
        publisher,
        publisherSite,
        url: review.url,
        title: review.title.trim(),
        reviewDate:
          typeof review.reviewDate === "string" ? review.reviewDate : undefined,
        languageCode:
          typeof review.languageCode === "string" ? review.languageCode : undefined,
        similarity: similarityScore(query, compareText),
        publisherTier,
        preferred: publisherTier !== "other",
      });
    }
  }

  // Keep the most similar articles first when trimming; the client re-ranks
  // them by publisher tier for display and for verdict merging.
  return items
    .sort((a, b) => {
      if (b.similarity !== a.similarity) return b.similarity - a.similarity;
      return (b.reviewDate ?? "").localeCompare(a.reviewDate ?? "");
    })
    .slice(0, 8);
}

function makeBundle(
  query: string,
  status: EvidenceBundle["status"],
  items: EvidenceItem[],
  note: string,
  error?: string,
): EvidenceBundle {
  return {
    status,
    provider: "google-factcheck",
    query,
    language: "th",
    items,
    fetchedAt: new Date().toISOString(),
    note,
    error,
  };
}

function cacheAndReturn(query: string, bundle: EvidenceBundle): EvidenceBundle {
  if (bundle.status === "found" || bundle.status === "none") {
    cache.set(query.toLowerCase(), {
      expiresAt: Date.now() + CACHE_TTL_MS,
      bundle,
    });
  }
  return bundle;
}

function errorMessage(status?: number): string {
  if (status === 403 || status === 400) {
    return "API key ไม่ถูกต้อง หรือยังไม่ได้เปิดใช้ Fact Check Tools API ในโปรเจกต์ Google Cloud";
  }
  if (status === 429) {
    return "ถึงขีดจำกัดการเรียก Fact Check API ชั่วคราว กรุณาลองใหม่ภายหลัง";
  }
  if (status && status >= 500) {
    return "บริการ Fact Check ตอบกลับผิดพลาด กรุณาลองใหม่ภายหลัง";
  }
  return "เชื่อมต่อ Fact Check API ไม่ได้ กรุณาตรวจการเชื่อมต่อแล้วลองใหม่";
}

export async function GET() {
  return Response.json(
    {
      configured: Boolean(getApiKey()),
      provider: "google-factcheck",
      providerLabel: EVIDENCE_PROVIDER_LABEL,
      language: "th",
      maxQueryLength: EVIDENCE_MAX_QUERY_LENGTH,
      note: getApiKey()
        ? "เซิร์ฟเวอร์นี้ตั้งค่า Google Fact Check Tools API แล้ว"
        : "ยังไม่ได้ตั้งค่า GOOGLE_FACTCHECK_API_KEY — ระบบจะใช้กติกาในเครื่องเท่านั้น",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  if (isRateLimited(request)) {
    return Response.json(
      {
        ...makeBundle(
          "",
          "error",
          [],
          "คำขอค้นหลักฐานถี่เกินไป กรุณารอสักครู่แล้วลองใหม่",
          "rate-limited",
        ),
      },
      { status: 429, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "รูปแบบคำขอไม่ถูกต้อง" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const query = normalizeQuery(
    body && typeof body === "object" && "claim" in body
      ? (body as { claim?: unknown }).claim
      : undefined,
  );
  if (!query) {
    return Response.json(
      {
        error: `ข้อกล่าวอ้างต้องยาว 8–${EVIDENCE_MAX_QUERY_LENGTH} ตัวอักษร`,
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const cached = cache.get(query.toLowerCase());
  if (cached && cached.expiresAt > Date.now()) {
    return Response.json(cached.bundle, {
      headers: { "Cache-Control": "no-store", "X-Evidence-Cache": "hit" },
    });
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    return Response.json(
      makeBundle(
        query,
        "unconfigured",
        [],
        "เซิร์ฟเวอร์นี้ยังไม่ได้ตั้งค่า GOOGLE_FACTCHECK_API_KEY จึงไม่มีการเรียกฐานข้อมูลภายนอก — ผลด้านบนมาจากกติกาในเครื่องเท่านั้น",
      ),
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    let payload = await searchGoogle(query, apiKey, "th");
    let items = normalizeItems(payload, query);

    // Thai ClaimReview coverage is still thin. If the Thai-only query returns
    // nothing, retry without the language filter and show the language code.
    if (items.length === 0) {
      try {
        payload = await searchGoogle(query, apiKey);
        items = normalizeItems(payload, query);
      } catch {
        // Keep the successful Thai search result (none) rather than failing.
      }
    }

    const bundle =
      items.length > 0
        ? makeBundle(
            query,
            "found",
            items,
            "ผลจากฐานข้อมูล Fact Check ของ Google — บทความและคำตัดสินเป็นของผู้เผยแพร่แต่ละราย ไม่ใช่คำตัดสินของ TruthNOW",
          )
        : makeBundle(
            query,
            "none",
            [],
            "ค้นแล้วไม่พบข้อกล่าวอ้างนี้ในฐานข้อมูล Fact Check ที่เชื่อมต่อ — ไม่ได้แปลว่าข้อความจริงหรือเท็จ",
          );

    return Response.json(cacheAndReturn(query, bundle), {
      headers: { "Cache-Control": "no-store", "X-Evidence-Cache": "miss" },
    });
  } catch (error) {
    const status = (error as Error & { status?: number }).status;
    return Response.json(
      makeBundle(
        query,
        "error",
        [],
        "ดึงหลักฐานภายนอกไม่สำเร็จ ผลด้านบนจึงมาจากกติกาในเครื่องเท่านั้น",
        errorMessage(status),
      ),
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
