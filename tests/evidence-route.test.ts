import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Route handler tests. The Google endpoint is stubbed with `global.fetch`, so
 * these tests never call the real API and never need a real key.
 */

const ORIGINAL_KEY = process.env.GOOGLE_FACTCHECK_API_KEY;

async function loadRoute() {
  vi.resetModules();
  return import("@/app/api/evidence/route");
}

function postRequest(body: unknown): Request {
  return new Request("http://localhost/api/evidence", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.unstubAllGlobals();
  delete process.env.GOOGLE_FACTCHECK_API_KEY;
  delete process.env.GOOGLE_FACT_CHECK_API_KEY;
  const state = globalThis as typeof globalThis & {
    __tnEvidenceCache?: Map<string, unknown>;
    __tnEvidenceRate?: Map<string, unknown>;
  };
  state.__tnEvidenceCache?.clear();
  state.__tnEvidenceRate?.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  if (ORIGINAL_KEY === undefined) {
    delete process.env.GOOGLE_FACTCHECK_API_KEY;
  } else {
    process.env.GOOGLE_FACTCHECK_API_KEY = ORIGINAL_KEY;
  }
});

describe("GET /api/evidence", () => {
  it("reports unconfigured when no key is present", async () => {
    const { GET } = await loadRoute();
    const response = await GET();
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.configured).toBe(false);
    expect(data.provider).toBe("google-factcheck");
  });

  it("reports configured when the key is present", async () => {
    process.env.GOOGLE_FACTCHECK_API_KEY = "test-key";
    const { GET } = await loadRoute();
    const data = await (await GET()).json();
    expect(data.configured).toBe(true);
  });
});

describe("POST /api/evidence", () => {
  it("returns an honest unconfigured bundle instead of inventing evidence", async () => {
    const { POST } = await loadRoute();
    const response = await POST(postRequest({ claim: "ดื่มน้ำมะนาวรักษามะเร็ง" }));
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.status).toBe("unconfigured");
    expect(data.items).toEqual([]);
    expect(data.note).toContain("GOOGLE_FACTCHECK_API_KEY");
  });

  it("rejects a query that is too short", async () => {
    process.env.GOOGLE_FACTCHECK_API_KEY = "test-key";
    const { POST } = await loadRoute();
    const response = await POST(postRequest({ claim: "สั้น" }));
    expect(response.status).toBe(400);
  });

  it("rejects a malformed body", async () => {
    process.env.GOOGLE_FACTCHECK_API_KEY = "test-key";
    const { POST } = await loadRoute();
    const response = await POST(
      new Request("http://localhost/api/evidence", {
        method: "POST",
        body: "not-json",
      }),
    );
    expect(response.status).toBe(400);
  });

  it("normalises a real-shaped Google response into citable items", async () => {
    process.env.GOOGLE_FACTCHECK_API_KEY = "test-key";
    const fetchMock = vi.fn(async () =>
      Response.json({
        claims: [
          {
            text: "ดื่มน้ำมะนาวอุ่นทุกเช้ารักษามะเร็งได้ 100%",
            claimant: "เพจตัวอย่าง",
            claimReview: [
              {
                publisher: { name: "ศูนย์ต่อต้านข่าวปลอม", site: "antifakenewscenter.com" },
                url: "https://example.test/fact-check/1",
                title: "ตรวจสอบ: น้ำมะนาวรักษามะเร็ง ไม่จริง",
                reviewDate: "2026-02-01",
                textualRating: "ข่าวปลอม",
                languageCode: "th",
              },
            ],
          },
        ],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await loadRoute();
    const response = await POST(
      postRequest({ claim: "ดื่มน้ำมะนาวอุ่นทุกเช้ารักษามะเร็งได้ 100%" }),
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.status).toBe("found");
    expect(data.items).toHaveLength(1);
    expect(data.items[0].publisher).toBe("ศูนย์ต่อต้านข่าวปลอม");
    expect(data.items[0].rating).toBe("ข่าวปลอม");
    expect(data.items[0].ratingGroup).toBe("refutes");
    expect(data.items[0].url).toBe("https://example.test/fact-check/1");
    expect(data.items[0].similarity).toBeGreaterThanOrEqual(45);
    // The key must be sent upstream, never echoed back to the client.
    expect(JSON.stringify(data)).not.toContain("test-key");
  });

  it("returns none when the provider has no matching claims", async () => {
    process.env.GOOGLE_FACTCHECK_API_KEY = "test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({})),
    );
    const { POST } = await loadRoute();
    const data = await (
      await POST(postRequest({ claim: "ข้อกล่าวอ้างที่ไม่มีในฐานข้อมูลเลย" }))
    ).json();
    expect(data.status).toBe("none");
    expect(data.items).toEqual([]);
  });

  it("surfaces an error status without throwing when upstream fails", async () => {
    process.env.GOOGLE_FACTCHECK_API_KEY = "test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("forbidden", { status: 403 })),
    );
    const { POST } = await loadRoute();
    const response = await POST(postRequest({ claim: "ดื่มน้ำมะนาวรักษามะเร็ง" }));
    const data = await response.json();
    expect(response.status).toBe(502);
    expect(data.status).toBe("error");
    expect(data.error).toContain("API key");
  });

  it("falls back to an unfiltered search when Thai returns nothing", async () => {
    process.env.GOOGLE_FACTCHECK_API_KEY = "test-key";
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        calls.push(url);
        if (url.includes("languageCode=th")) return Response.json({});
        return Response.json({
          claims: [
            {
              text: "lemon water cures cancer",
              claimReview: [
                {
                  publisher: { name: "Example Fact Check" },
                  url: "https://example.test/en/1",
                  title: "Lemon water does not cure cancer",
                  textualRating: "False",
                  languageCode: "en",
                },
              ],
            },
          ],
        });
      }),
    );
    const { POST } = await loadRoute();
    const data = await (
      await POST(postRequest({ claim: "lemon water cures cancer" }))
    ).json();
    expect(calls.length).toBe(2);
    expect(data.status).toBe("found");
    expect(data.items[0].languageCode).toBe("en");
  });

  it("rate-limits repeated requests from the same client", async () => {
    process.env.GOOGLE_FACTCHECK_API_KEY = "test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({})),
    );
    const { POST } = await loadRoute();
    let last: Response | null = null;
    for (let index = 0; index < 25; index += 1) {
      last = await POST(
        new Request("http://localhost/api/evidence", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.9" },
          body: JSON.stringify({ claim: `ข้อกล่าวอ้างทดสอบหมายเลข ${index} ยาวพอ` }),
        }),
      );
    }
    expect(last?.status).toBe(429);
  });
});
