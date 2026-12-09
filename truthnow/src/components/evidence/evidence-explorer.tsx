"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpenCheck,
  CircleAlert,
  CircleHelp,
  Database,
  ExternalLink,
  FileSearch,
  Fingerprint,
  FlaskConical,
  Globe2,
  Image as ImageIcon,
  Info,
  Landmark,
  Link2,
  LockKeyhole,
  Radar,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { PageContainer, PageHeader, SectionHeading } from "@/components/page";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";
import {
  SourceTierBadge,
  StatusLegend,
  StepBadge,
} from "@/components/shared";
import { VerdictIcon } from "@/components/verdict";
import { classifySource } from "@/lib/analysis";
import { SIFT_STEPS, SOURCE_TIERS, VERDICTS } from "@/lib/constants";
import { SOURCE_LIBRARY } from "@/data/demo";
import type { SourceLibraryItem, SourceRef, Verdict } from "@/lib/types";
import { cn } from "@/lib/utils";

type LibraryFilter = "all" | SourceLibraryItem["category"];
type LanguageFilter = "all" | "th" | "en" | "multi";

const LIBRARY_FILTERS: { value: LibraryFilter; label: string }[] = [
  { value: "all", label: "ทั้งหมด" },
  { value: "factcheck", label: "ตรวจสอบข้อเท็จจริง" },
  { value: "official", label: "หน่วยงานทางการ" },
  { value: "data", label: "ข้อมูลและสถิติ" },
  { value: "literacy", label: "เครื่องมือและทักษะ" },
];

const IMAGE_TOOLS = [
  {
    name: "Google Lens",
    url: "https://lens.google/",
    note: "ค้นภาพย้อนกลับ ตรวจว่าภาพเดียวกันเคยปรากฏที่ใด",
  },
  {
    name: "TinEye",
    url: "https://tineye.com/",
    note: "เรียงผลตามวันที่ earliest match เพื่อหาต้นฉบับ",
  },
  {
    name: "InVID / WeVerify",
    url: "https://www.invid-project.eu/tools-and-services/invid-verification-plugin/",
    note: "ตรวจ metadata และแบ่งเฟรมวิดีโอสำหรับตรวจภาพเคลื่อนไหว",
  },
  {
    name: "Google Fact Check Explorer",
    url: "https://toolbox.google.com/factcheck/explorer",
    note: "ค้นบทความตรวจสอบข้อเท็จจริงที่มีอยู่แล้ว",
  },
];

const REPORT_LINKS = [
  {
    name: "ศูนย์ต่อต้านข่าวปลอม",
    url: "https://www.antifakenewscenter.com/",
    detail: "แจ้งเบาะแสข่าวปลอมและติดตามผลตรวจของหน่วยงานไทย",
  },
  {
    name: "Thai PBS Verify",
    url: "https://www.thaipbs.or.th/verify",
    detail: "ส่งข้อมูลให้ทีมตรวจสอบข้อเท็จจริงของสื่อสาธารณะ",
  },
  {
    name: "ThaiCERT",
    url: "https://www.thaicert.or.th/",
    detail: "แจ้งลิงก์ฟิชชิ่งหรือภัยไซเบอร์ที่พบในข้อความ",
  },
];

export function EvidenceExplorer() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const [language, setLanguage] = useState<LanguageFilter>("all");

  const [checkInput, setCheckInput] = useState("");
  const [checked, setChecked] = useState<SourceRef | null>(null);
  const [checkError, setCheckError] = useState("");
  const [history, setHistory] = useState<SourceRef[]>([]);

  const filteredSources = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return SOURCE_LIBRARY.filter((item) => {
      if (filter !== "all" && item.category !== filter) return false;
      if (language !== "all" && item.language !== language) return false;
      if (!needle) return true;
      return (
        item.name.toLowerCase().includes(needle) ||
        item.nameEn.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle) ||
        item.tags.some((tag) => tag.toLowerCase().includes(needle)) ||
        item.url.toLowerCase().includes(needle)
      );
    });
  }, [query, filter, language]);

  function inspect(event: React.FormEvent) {
    event.preventDefault();
    setCheckError("");
    setChecked(null);
    if (!checkInput.trim()) {
      setCheckError("ใส่ลิงก์หรือชื่อโดเมนก่อนตรวจ เช่น https://ddc.moph.go.th/");
      return;
    }
    const result = classifySource(checkInput);
    if (!result) {
      setCheckError("อ่านลิงก์นี้ไม่ได้ ลองใส่รูปแบบ https://ชื่อโดเมน");
      return;
    }
    setChecked(result);
    setHistory((current) =>
      [result, ...current.filter((item) => item.url !== result.url)].slice(0, 4),
    );
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Evidence explorer"
        title="คลังหลักฐานและแหล่งข้อมูล"
        description="รวมองค์กร เครื่องมือ และเอกสารอ้างอิงจริงที่ใช้ตรวจต่อ พร้อมเครื่องตรวจชั้นของโดเมนแบบไม่อ่านเนื้อหา — TruthNOW ไม่ได้สร้างหลักฐานขึ้นเองและไม่ได้เชื่อมต่อระบบของหน่วยงานเหล่านั้น"
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <a href="#verdicts">
                <BookOpenCheck aria-hidden="true" /> นิยามสถานะ
              </a>
            </Button>
            <Button size="sm" asChild>
              <Link href="/scanner">
                <Sparkles aria-hidden="true" /> กลับไปสแกน
              </Link>
            </Button>
          </>
        }
      />

      {/* Domain inspector */}
      <section aria-labelledby="domain-check-heading" id="domain-check">
        <Card className="overflow-hidden border-blue-200/70">
          <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-lg bg-secondary text-primary">
                  <Radar className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="domain-check-heading" className="text-[15px] font-bold text-ink">
                    ตรวจชั้นของโดเมน
                  </h2>
                  <p className="text-[10.5px] text-muted">
                    ระบบเทียบกับรายการที่รู้จักในเครื่อง — ไม่ได้เปิดเว็บหรือรับรองเนื้อหาปลายทาง
                  </p>
                </div>
              </div>

              <form onSubmit={inspect} className="mt-4">
                <Label htmlFor="domain-input" className="text-[11.5px]">
                  ลิงก์หรือโดเมน
                </Label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <div className="relative min-w-0 flex-1">
                    <Link2
                      className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-light"
                      aria-hidden="true"
                    />
                    <Input
                      id="domain-input"
                      value={checkInput}
                      onChange={(event) => setCheckInput(event.target.value.slice(0, 400))}
                      placeholder="https://ddc.moph.go.th/"
                      className="pl-9"
                      autoComplete="off"
                      spellCheck={false}
                      aria-describedby="domain-help"
                    />
                  </div>
                  <Button type="submit" className="shrink-0">
                    <Search aria-hidden="true" /> ตรวจโดเมน
                  </Button>
                </div>
                <p id="domain-help" className="mt-1.5 text-[9.5px] leading-relaxed text-muted">
                  การจัดชั้นอาศัยรายการโดเมนที่ระบบรู้จัก การไม่พบชื่อไม่ได้แปลว่าเว็บนั้นอันตราย
                  และการเป็นโดเมนทางการก็ไม่ได้ยืนยันว่าบทความนั้นถูกต้อง
                </p>
                {checkError && (
                  <p
                    role="alert"
                    className="mt-2 flex items-start gap-1.5 rounded-md border border-misleading-border bg-misleading-bg px-2.5 py-2 text-[10.5px] leading-relaxed text-misleading-strong"
                  >
                    <CircleAlert className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
                    {checkError}
                  </p>
                )}
              </form>

              {checked && (
                <div
                  className={cn(
                    "mt-3 rounded-lg border p-3.5",
                    checked.tier === "official"
                      ? "border-verified-border bg-verified-bg/60"
                      : checked.tier === "factcheck"
                        ? "border-blue-200 bg-secondary/60"
                        : checked.tier === "social"
                          ? "border-unverified-border bg-unverified-bg/60"
                          : "border-border bg-subtle/60",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Globe2 className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
                      <p className="truncate font-display text-[11.5px] font-semibold text-ink">
                        {checked.domain}
                      </p>
                    </div>
                    <SourceTierBadge tier={checked.tier} />
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold text-ink">{checked.label}</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-muted">{checked.note}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Button variant="outline" size="xs" asChild>
                      <a href={checked.url} target="_blank" rel="noreferrer noopener">
                        เปิดเว็บต้นทาง <ArrowUpRight aria-hidden="true" />
                      </a>
                    </Button>
                    <span className="text-[9px] text-muted-light">
                      เปิดในแท็บใหม่ · TruthNOW ไม่ควบคุมเว็บปลายทาง
                    </span>
                  </div>
                </div>
              )}

              {history.length > 1 && (
                <div className="mt-3 border-t border-border pt-2.5">
                  <p className="text-[9.5px] font-medium text-muted">ตรวจล่าสุดในแท็บนี้</p>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {history.map((item) => (
                      <li key={item.url}>
                        <button
                          type="button"
                          onClick={() => {
                            setChecked(item);
                            setCheckInput(item.url);
                            setCheckError("");
                          }}
                          className="rounded-full border border-border bg-white px-2.5 py-1 text-[10px] text-ink-soft transition-colors hover:border-blue-200 hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {item.domain}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-1.5 text-[9px] text-muted-light">
                    ไม่ถูกบันทึกในประวัติถาวร — เก็บเฉพาะสถานะของแท็บนี้
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-border bg-subtle/60 p-5 sm:p-6 lg:border-l lg:border-t-0">
              <h3 className="text-[12px] font-semibold text-ink">ชั้นของโดเมนที่ระบบรู้จัก</h3>
              <ul className="mt-3 space-y-2.5">
                {(Object.keys(SOURCE_TIERS) as (keyof typeof SOURCE_TIERS)[]).map((tier) => {
                  const meta = SOURCE_TIERS[tier];
                  return (
                    <li key={tier} className="flex items-start gap-2.5">
                      <span className="mt-0.5 shrink-0">
                        <SourceTierBadge tier={tier} />
                      </span>
                      <p className="text-[10px] leading-relaxed text-muted">
                        {meta.description}
                      </p>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-blue-200/70 bg-white/70 p-2.5">
                <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                <p className="text-[9.5px] leading-relaxed text-ink-soft">
                  การตรวจนี้ทำงานในเบราว์เซอร์ ไม่ส่งลิงก์ไปยังเซิร์ฟเวอร์ และไม่ดึงเนื้อหาหน้าเว็บ
                </p>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* Source library */}
      <section className="mt-8" aria-labelledby="library-heading">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            className="mb-0"
            eyebrow="Verified destinations"
            title="องค์กรและเครื่องมือที่ควรเปิดต่อ"
            description="ทั้งหมดเป็นลิงก์ภายนอกที่เปิดใช้งานจริง TruthNOW ไม่ได้คัดลอกเนื้อหามาแสดงและไม่รับรองคำตอบของเว็บปลายทาง"
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-light"
                aria-hidden="true"
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ค้นชื่อ องค์กร หรือแท็ก…"
                className="h-9 w-full pl-9 text-[12px] sm:w-[250px]"
                aria-label="ค้นในคลังแหล่งข้อมูล"
              />
            </div>
            <div className="flex rounded-md border border-border bg-white p-0.5" role="group" aria-label="กรองภาษา">
              {(
                [
                  { value: "all", label: "ทุกภาษา" },
                  { value: "th", label: "ไทย" },
                  { value: "en", label: "อังกฤษ" },
                ] as { value: LanguageFilter; label: string }[]
              ).map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setLanguage(item.value)}
                  aria-pressed={language === item.value}
                  className={cn(
                    "rounded px-2.5 py-1.5 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    language === item.value
                      ? "bg-secondary text-primary"
                      : "text-muted hover:text-ink",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <Segmented
            value={filter}
            onChange={setFilter}
            ariaLabel="กรองแหล่งข้อมูลตามประเภท"
            className="h-auto flex-wrap justify-start gap-y-1"
            itemClassName="h-8 text-[11px]"
            options={LIBRARY_FILTERS.map((item) => ({
              value: item.value,
              label: (
                <>
                  {item.label}
                  <span className="num ml-1 text-[9px] text-muted-light">
                    {item.value === "all"
                      ? SOURCE_LIBRARY.length
                      : SOURCE_LIBRARY.filter((source) => source.category === item.value).length}
                  </span>
                </>
              ),
            }))}
          />
        </div>

        {filteredSources.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-white px-6 py-10 text-center">
            <FileSearch className="mx-auto size-5 text-muted-light" aria-hidden="true" />
            <p className="mt-2 text-[12px] font-semibold text-ink">ไม่พบรายการที่ตรงกับคำค้น</p>
            <p className="mx-auto mt-1 max-w-sm text-[10.5px] leading-relaxed text-muted">
              ลองใช้คำที่กว้างขึ้น เช่น “สุขภาพ”, “การเงิน” หรือล้างตัวกรองภาษา
            </p>
            <Button
              variant="outline"
              size="xs"
              className="mt-3"
              onClick={() => {
                setQuery("");
                setFilter("all");
                setLanguage("all");
              }}
            >
              ล้างตัวกรอง
            </Button>
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredSources.map((source) => (
              <a
                key={source.id}
                href={source.url}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex min-h-[190px] flex-col rounded-xl border border-border bg-white p-4 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-start justify-between gap-2">
                  <SourceTierBadge tier={source.tier} />
                  <ArrowUpRight
                    className="size-3.5 shrink-0 text-muted-light transition-colors group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-3 text-[13px] font-bold leading-snug text-ink group-hover:text-primary">
                  {source.name}
                </h3>
                <p className="mt-0.5 font-display text-[9px] uppercase tracking-[0.08em] text-muted-light">
                  {source.nameEn}
                </p>
                <p className="mt-2 flex-1 text-[10.5px] leading-relaxed text-muted">
                  {source.description}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1">
                  {source.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-subtle px-1.5 py-0.5 text-[8.5px] font-medium text-muted"
                    >
                      {tag}
                    </span>
                  ))}
                  <span className="ml-auto truncate font-display text-[8.5px] text-muted-light">
                    {new URL(source.url).hostname}
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
        <p className="mt-3 flex items-start gap-1.5 text-[9.5px] leading-relaxed text-muted">
          <CircleHelp className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
          ลิงก์ภายนอกเปิดในแท็บใหม่ TruthNOW ไม่ได้ควบคุม รับรอง หรือเป็นเจ้าของเนื้อหา
          และไม่ได้ส่งข้อมูลส่วนตัวของคุณไปกับลิงก์
        </p>
      </section>

      {/* Verdict definitions */}
      <section id="verdicts" className="mt-10 scroll-mt-24" aria-labelledby="verdicts-heading">
        <SectionHeading
          eyebrow="Shared vocabulary"
          title="สี่สถานะที่ระบบใช้"
          description="ทุกหน้าใช้ถ้อยคำชุดเดียวกัน เพื่อไม่ให้สีหรือคำทำให้เข้าใจผิด — “พบแหล่งอ้างอิง” หมายถึงพบบทความตรวจสอบที่สนับสนุนให้เปิดอ่าน ไม่ใช่คำรับรองของ TruthNOW"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(VERDICTS) as Verdict[]).map((verdict) => {
            const meta = VERDICTS[verdict];
            return (
              <div
                key={verdict}
                className={cn("rounded-xl border p-4", meta.border, meta.surface)}
              >
                <div className={cn("flex items-center gap-2 text-[13.5px] font-bold", meta.text)}>
                  <VerdictIcon verdict={verdict} className="size-4" />
                  {meta.label}
                  <span className="font-display text-[8.5px] font-medium uppercase tracking-[0.1em] text-ink-soft">
                    {meta.english}
                  </span>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-ink-soft">
                  {meta.description}
                </p>
                <p className="mt-2 border-t border-black/[0.06] pt-2 text-[9.5px] leading-relaxed text-muted">
                  <span className="font-semibold text-ink-soft">ข้อควรระวัง:</span> {meta.caution}
                </p>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-white px-3.5 py-2.5">
          <StatusLegend />
          <Button variant="ghost" size="xs" asChild>
            <Link href="/scanner">
              ทดลองใช้กับข้อความของคุณ <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      {/* SIFT methodology */}
      <section id="methodology" className="mt-10 scroll-mt-24" aria-labelledby="method-heading">
        <SectionHeading
          eyebrow="Methodology"
          title="วิธีตรวจต่อด้วย SIFT"
          description="กรอบสี่ขั้นที่ใช้ได้กับทั้งข้อความและภาพ ระบบทำได้เพียงเตรียมสัญญาณ แต่การตัดสินใจยังเป็นของคุณ"
        />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {SIFT_STEPS.map((step, index) => (
            <div key={step.key} className="rounded-xl border border-border bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <StepBadge number={index + 1} />
                <span className="font-display text-[8.5px] uppercase tracking-[0.12em] text-muted-light">
                  {step.en}
                </span>
              </div>
              <h3 className="mt-3 text-[12.5px] font-bold text-ink">{step.title}</h3>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{step.description}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-unverified-border/80 bg-unverified-bg/60 p-3.5">
          <Info className="mt-0.5 size-3.5 shrink-0 text-unverified-strong" aria-hidden="true" />
          <p className="text-[10px] leading-relaxed text-unverified-strong">
            <span className="font-semibold">สิ่งที่ระบบไม่ได้ทำ:</span> ไม่ได้เปิดอ่านบทความปลายทาง
            ไม่ได้ยืนยันตัวผู้โพสต์ ไม่ได้ค้นฐานข้อมูล fact-check และไม่ได้ใช้ AI สร้างคำอธิบายหรือหลักฐาน
            ทุกข้อความอธิบายใน Truth Card มาจากกติกาที่เขียนไว้ล่วงหน้า
          </p>
        </div>
      </section>

      {/* Image tools */}
      <section id="images" className="mt-10 scroll-mt-24" aria-labelledby="images-heading">
        <SectionHeading
          eyebrow="Image verification"
          title="เครื่องมือสำหรับตรวจภาพ"
          description="TruthNOW ตรวจได้เฉพาะ metadata และแฮชของไฟล์ การหาต้นฉบับภาพต้องใช้เครื่องมือค้นภาพย้อนกลับเหล่านี้"
        />
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="grid gap-2 sm:grid-cols-2">
            {IMAGE_TOOLS.map((tool) => (
              <a
                key={tool.url}
                href={tool.url}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex items-start gap-2.5 rounded-lg border border-border bg-white p-3 transition-colors hover:border-blue-200 hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-secondary text-primary">
                  <ImageIcon className="size-3.5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-ink group-hover:text-primary">
                    {tool.name}
                    <ArrowUpRight className="size-2.5" aria-hidden="true" />
                  </span>
                  <span className="mt-0.5 block text-[9.5px] leading-relaxed text-muted">
                    {tool.note}
                  </span>
                </span>
              </a>
            ))}
          </div>
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <Fingerprint className="size-4 text-primary" aria-hidden="true" />
              <h3 className="text-[12.5px] font-bold text-ink">ลำดับที่แนะนำ</h3>
            </div>
            <ol className="mt-2.5 space-y-2 text-[10px] leading-relaxed text-muted">
              {[
                "เก็บภาพต้นฉบับหรือเปิดโพสต์แรกสุดที่พบ",
                "อ่าน metadata และคำนวณ SHA-256 ในหน้าตรวจภาพของ TruthNOW",
                "ค้นภาพย้อนกลับและดูวันที่ earliest match",
                "เทียบสภาพอากาศ เงา สถาปัตยกรรม และรายละเอียดในภาพกับเหตุการณ์ที่อ้าง",
                "ถ้ายืนยันไม่ได้ ให้ระบุ “ยังตรวจสอบไม่ได้” และอย่าแชร์ต่อ",
              ].map((item, index) => (
                <li key={item} className="flex gap-2">
                  <span className="num shrink-0 text-[9px] font-semibold text-muted-light">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
            <Button variant="outline" size="sm" className="mt-3 w-full" asChild>
              <Link href="/verify-image">
                <ImageIcon aria-hidden="true" /> เปิดหน้าตรวจภาพ
              </Link>
            </Button>
          </Card>
        </div>
      </section>

      {/* Report destinations */}
      <section className="mt-10" aria-labelledby="report-heading">
        <SectionHeading
          eyebrow="Report & escalate"
          title="เมื่อพบข้อมูลที่อาจเป็นอันตราย"
          description="TruthNOW ไม่รับเรื่องร้องเรียนและไม่ใช่หน่วยงานรัฐ — ส่งต่อให้ช่องทางที่มีหน้าที่ตรวจสอบจริง"
        />
        <div className="grid gap-3 md:grid-cols-3">
          {REPORT_LINKS.map((item) => (
            <a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noreferrer noopener"
              className="group rounded-xl border border-border bg-white p-4 transition-colors hover:border-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-center justify-between gap-2">
                <Landmark className="size-4 text-primary" aria-hidden="true" />
                <ExternalLink className="size-3.5 text-muted-light group-hover:text-primary" aria-hidden="true" />
              </div>
              <p className="mt-2.5 text-[12px] font-semibold text-ink group-hover:text-primary">
                {item.name}
              </p>
              <p className="mt-1 text-[10px] leading-relaxed text-muted">{item.detail}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Privacy & limits */}
      <section className="mt-8 rounded-xl border border-navy-900/10 bg-navy-950 p-5 text-white sm:p-6">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="eyebrow text-blue-300">Read before citing</p>
            <h2 className="mt-2 text-[20px] font-bold tracking-[-0.02em] text-white sm:text-[24px]">
              หลักฐานที่ดีต้องตรวจสอบที่มาได้
            </h2>
            <p className="mt-2 max-w-xl text-[11.5px] leading-relaxed text-white/55">
              การเปิดลิงก์จากหน้านี้ไม่ได้ยืนยันข้อกล่าวอ้างใด ๆ ควรอ่านวันที่ เจ้าของเว็บ
              และระเบียบวิธีของแต่ละแหล่งก่อนนำไปอ้างอิง และระวังการตีความว่า “มีลิงก์ = จริง”
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                size="sm"
                className="bg-white text-navy-900 hover:bg-blue-50"
                asChild
              >
                <Link href="/scanner">
                  <Sparkles aria-hidden="true" /> ตรวจข้อความใหม่
                </Link>
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-white/20 bg-transparent text-white hover:border-white/40 hover:bg-white/[0.08] hover:text-white"
                asChild
              >
                <Link href="/history">ดูประวัติในเครื่อง</Link>
              </Button>
            </div>
          </div>
          <div className="grid gap-2 self-start">
            {[
              { icon: LockKeyhole, text: "การตรวจโดเมนทำงานในเบราว์เซอร์" },
              { icon: ShieldCheck, text: "ไม่มีระบบล็อกอินหรือเซิร์ฟเวอร์เก็บประวัติ" },
              { icon: Users, text: "มนุษย์ยังต้องอ่านและตัดสินบริบทเอง" },
              { icon: FlaskConical, text: "ไม่มีการจำลองหลักฐานหรือผล fact-check" },
            ].map((item) => (
              <div
                key={item.text}
                className="flex items-start gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2"
              >
                <item.icon className="mt-0.5 size-3.5 shrink-0 text-blue-300" aria-hidden="true" />
                <p className="text-[10px] leading-relaxed text-white/60">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-border bg-white px-3.5 py-2.5 text-[9.5px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Database className="size-3 text-primary" aria-hidden="true" />
          คลังนี้เป็นรายการคงที่ ไม่ได้ดึงข้อมูลสด
        </span>
        <span className="inline-flex items-center gap-1.5">
          <BadgeCheck className="size-3 text-verified" aria-hidden="true" />
          ทุกโดเมนเปิดใช้งานได้จริง
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CircleAlert className="size-3 text-unverified-strong" aria-hidden="true" />
          ไม่ได้หมายความว่าเนื้อหาทุกหน้าถูกต้อง
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5">
          <Globe2 className="size-3 text-muted" aria-hidden="true" />
          ภาษาที่รองรับ: ไทย อังกฤษ หลายภาษา
        </span>
      </div>
    </PageContainer>
  );
}
