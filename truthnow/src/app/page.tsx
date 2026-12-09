import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  CircleHelp,
  FileSearch,
  Image as ImageIcon,
  Layers3,
  LockKeyhole,
  MapPin,
  Radar,
  ScanLine,
  ScanText,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { VerdictBadge, VerdictIcon } from "@/components/verdict";
import { RiskGauge } from "@/components/charts";
import { DemoBanner, SourceTierBadge } from "@/components/shared";
import { ThailandHeatmap } from "@/components/heatmap/thailand-heatmap";
import { analyzeClaim } from "@/lib/analysis";
import { CATEGORIES, VERDICTS } from "@/lib/constants";
import {
  DEMO_PROVINCE_STATS,
  SAMPLE_CLAIMS,
  SOURCE_LIBRARY,
} from "@/data/demo";
import { THAILAND_PROVINCES } from "@/data/thailand-map";
import type { Verdict } from "@/lib/types";

export const metadata: Metadata = {
  title: "TruthNOW — แยกข้อเท็จจริงจากเสียงรบกวน",
  description:
    "พื้นที่ทำงานตรวจสอบข้อกล่าวอ้างด้วยสัญญาณที่อธิบายได้ วิเคราะห์ข้อความและ metadata ของภาพในเบราว์เซอร์ พร้อมแผนที่สัญญาณและคลังแหล่งข้อมูลจริง",
};

const CAPABILITIES = [
  {
    href: "/scanner",
    icon: ScanText,
    tag: "Smart capture",
    title: "สแกนข้อความและลิงก์",
    description:
      "แยกข้อกล่าวอ้าง ตรวจสัญญาณชี้นำภาษา และจำแนกชั้นของโดเมนที่คุณแนบมา พร้อมคำอธิบายทุกกติกา",
    accent: "bg-secondary text-primary",
  },
  {
    href: "/verify-image",
    icon: ImageIcon,
    tag: "Image provenance",
    title: "ตรวจ metadata ของภาพ",
    description:
      "อ่าน EXIF ขนาดไฟล์ และคำนวณ SHA-256 ในเบราว์เซอร์ เพื่อดูร่องรอยที่ควรถามต่อก่อนแชร์ภาพ",
    accent: "bg-unverified-bg text-unverified-strong",
  },
  {
    href: "/heatmap",
    icon: MapPin,
    tag: "Geographic signals",
    title: "แผนที่สัญญาณ 77 จังหวัด",
    description:
      "สำรวจการกระจายของสัญญาณตามภูมิภาคและหมวดเนื้อหาด้วยแผนที่ SVG ที่ไม่เรียกบริการแผนที่ภายนอก",
    accent: "bg-misleading-bg text-misleading-strong",
  },
  {
    href: "/trends",
    icon: TrendingUp,
    tag: "Topic intelligence",
    title: "แนวโน้มและหัวข้อที่เร่งตัว",
    description:
      "ดูภาพรวมรายวัน สัดส่วนสถานะ และหมวดที่ต้องจับตา พร้อมแยกข้อมูลในเครื่องออกจากชุดตัวอย่างชัดเจน",
    accent: "bg-verified-bg text-verified-strong",
  },
  {
    href: "/scanner?sample=health-miracle",
    icon: Layers3,
    tag: "Explainable result",
    title: "XAI Truth Card",
    description:
      "เห็นที่มาของคะแนน ทุกสัญญาณที่มีน้ำหนัก และขั้นตอนตรวจต่อด้วย SIFT — ไม่มีหลักฐานที่ระบบแต่งขึ้น",
    accent: "bg-secondary text-primary",
  },
  {
    href: "/evidence",
    icon: FileSearch,
    tag: "Evidence explorer",
    title: "คลังแหล่งข้อมูลจริง",
    description:
      "เชื่อมต่อไปยังองค์กรตรวจสอบ หน่วยงานรัฐ และเครื่องมือย้อนภาพ พร้อมเครื่องตรวจชั้นของโดเมน",
    accent: "bg-insufficient-bg text-insufficient-strong",
  },
];

const TOP_PROVINCES = Object.entries(DEMO_PROVINCE_STATS)
  .map(([name, datum]) => {
    const shape = THAILAND_PROVINCES.find((province) => province.name === name);
    return shape ? { shape, datum } : null;
  })
  .filter((item): item is NonNullable<typeof item> => Boolean(item))
  .sort((a, b) => b.datum.risk - a.datum.risk)
  .slice(0, 4);

const EVIDENCE_IDS = ["afnc", "thaipbs-verify", "ddc", "google-factcheck"];
const EVIDENCE_ITEMS = EVIDENCE_IDS.map((id) =>
  SOURCE_LIBRARY.find((item) => item.id === id),
).filter((item): item is NonNullable<typeof item> => Boolean(item));

export default function LandingPage() {
  const preview = analyzeClaim(SAMPLE_CLAIMS[0].text, { sensitivity: "balanced" });
  const topSignals = preview.signals
    .filter((signal) => signal.direction === "risk")
    .slice(0, 3);
  const previewMeta = VERDICTS[preview.verdict];

  return (
    <MarketingShell>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="pointer-events-none absolute inset-0 page-grid opacity-[0.35]" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-32 -top-40 size-[620px] rounded-full bg-blue-600/25 blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-56 left-1/4 size-[520px] rounded-full bg-cyan-500/10 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            <div className="min-w-0 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.055] px-3 py-1.5 text-[10.5px] font-medium text-white/70 backdrop-blur">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-blue-400 opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-blue-300" />
                </span>
                Explainable verification workspace
                <span className="text-white/30">·</span>
                <span className="text-white/55">Local-first</span>
              </div>

              <h1 className="mt-6 text-[38px] font-bold leading-[1.12] tracking-[-0.045em] text-white sm:text-[52px] lg:text-[58px]">
                แยกข้อเท็จจริง
                <br />
                <span className="text-gradient-light">จากเสียงรบกวน</span>
              </h1>

              <p className="mt-5 max-w-xl text-[14px] leading-[1.8] text-white/60 sm:text-[15px]">
                พื้นที่ทำงานสำหรับพลเมืองและทีมข่าว ที่พาคุณจาก “ข้อความที่น่าสงสัย”
                ไปสู่สัญญาณที่ตรวจสอบได้ ทุกคะแนนมีคำอธิบาย ทุกแหล่งอ้างอิงมาจากคุณ
                และทุกข้อจำกัดถูกบอกตรง ๆ
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  size="lg"
                  className="h-12 bg-white px-5 text-[14px] text-navy-900 hover:bg-blue-50"
                  asChild
                >
                  <Link href="/scanner">
                    <ScanLine aria-hidden="true" />
                    เริ่มตรวจข้อกล่าวอ้าง
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 border-white/20 bg-white/[0.04] px-5 text-[14px] text-white hover:border-white/40 hover:bg-white/[0.09] hover:text-white"
                  asChild
                >
                  <Link href="/dashboard">
                    ดูศูนย์ปฏิบัติการ
                  </Link>
                </Button>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10.5px] text-white/55">
                <span className="inline-flex items-center gap-1.5">
                  <LockKeyhole className="size-3 text-emerald-300" aria-hidden="true" />
                  ข้อความและภาพไม่ถูกส่งออก
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-3 text-blue-300" aria-hidden="true" />
                  ไม่สร้างหลักฐานขึ้นเอง
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="size-3 text-blue-300" aria-hidden="true" />
                  อธิบายทุกผลด้วยกติกา
                </span>
              </div>
            </div>

            <div className="relative min-w-0 animate-fade-up [animation-delay:120ms]">
              <div
                className="absolute -inset-4 rounded-[28px] border border-white/[0.07] bg-white/[0.025]"
                aria-hidden="true"
              />
              <div className="relative rounded-2xl border border-white/12 bg-white/[0.055] p-2 shadow-dialog backdrop-blur-md">
                <div className="rounded-xl bg-white p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="grid size-7 place-items-center rounded-md bg-navy-900 text-white">
                        <Layers3 className="size-3.5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[11.5px] font-semibold leading-tight text-ink">
                          Truth Card · ผลตัวอย่างจากข้อความสาธิต
                        </p>
                        <p className="text-[9px] text-muted">
                          คำนวณจริงด้วยเอนจินในเครื่อง · ไม่ใช่ภาพประกอบ
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-unverified-border bg-unverified-bg px-2 py-0.5 text-[8.5px] font-semibold text-unverified-strong">
                      ข้อมูลตัวอย่าง
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-subtle/60 p-3.5">
                    <div className="min-w-0 flex-1">
                      <VerdictBadge verdict={preview.verdict} size="lg" />
                      <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-ink-soft">
                        “{SAMPLE_CLAIMS[0].text}”
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[9.5px] text-muted">
                        <span>
                          ความมั่นใจของตัวจำแนก{" "}
                          <span className="num font-semibold text-ink">{preview.confidence}%</span>
                        </span>
                        <span className="size-0.5 rounded-full bg-border-strong" aria-hidden="true" />
                        <span>หมวด {CATEGORIES[preview.category].short}</span>
                      </div>
                    </div>
                    <RiskGauge score={preview.riskScore} size={126} />
                  </div>

                  <div className="mt-3 space-y-1.5">
                    {topSignals.map((signal) => (
                      <div
                        key={signal.id}
                        className="flex items-center gap-2.5 rounded-lg border border-border bg-white px-2.5 py-2"
                      >
                        <span className="grid size-5 shrink-0 place-items-center rounded-md bg-misleading-bg text-[8.5px] font-bold text-misleading-strong">
                          +{signal.weight}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[10.5px] font-medium text-ink">
                          {signal.label}
                        </span>
                        <span className="shrink-0 rounded bg-misleading-bg px-1.5 py-px text-[8px] font-medium text-misleading-strong">
                          สัญญาณชี้นำ
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <div className="rounded-lg border border-border px-2.5 py-2">
                      <p className="text-[8.5px] text-muted">แหล่งอ้างอิง</p>
                      <p className="text-[10.5px] font-semibold text-ink">
                        {preview.sources.length === 0 ? "ไม่มีในข้อความ" : `${preview.sources.length} ลิงก์`}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border px-2.5 py-2">
                      <p className="text-[8.5px] text-muted">ขั้นตอนตรวจต่อ</p>
                      <p className="text-[10.5px] font-semibold text-ink">SIFT · 4 moves</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
                    <p className="text-[8.5px] leading-relaxed text-muted">
                      {previewMeta.caution}
                    </p>
                    <Link
                      href="/scanner?sample=health-miracle"
                      className="shrink-0 text-[10px] font-semibold text-primary hover:underline"
                    >
                      เปิดผลเต็ม
                    </Link>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-3.5 py-2.5 text-[9.5px] text-white/55 backdrop-blur">
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="size-3 text-emerald-300" aria-hidden="true" />
                  วิเคราะห์ในเบราว์เซอร์ + ค้นหลักฐานแบบเลือกได้
                </span>
                <span className="font-display uppercase tracking-[0.1em] text-white/50">
                  6 stages · TN-LX
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative border-t border-white/[0.07] bg-white/[0.02]">
          <div className="mx-auto grid w-full max-w-[1280px] grid-cols-2 divide-x divide-white/[0.07] px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              { value: "ในเบราว์เซอร์", label: "ไฟล์ภาพไม่ถูกอัปโหลด", icon: LockKeyhole },
              { value: "6 ขั้นตอน", label: "ทุกผลมีเส้นทางการวิเคราะห์", icon: Layers3 },
              { value: "77 จังหวัด", label: "แผนที่ SVG ไม่พึ่งบริการภายนอก", icon: MapPin },
              { value: "4 สถานะ", label: "นิยามเดียวทั้งระบบ ไม่กำกวม", icon: ShieldCheck },
            ].map((stat, index) => (
              <div
                key={stat.label}
                className={`flex items-start gap-2.5 px-3 py-4 sm:px-5 ${index >= 2 ? "border-t border-white/[0.07] lg:border-t-0" : ""}`}
              >
                <stat.icon className="mt-0.5 size-4 shrink-0 text-blue-300" aria-hidden="true" />
                <div>
                  <p className="text-[12px] font-semibold text-white/90">{stat.value}</p>
                  <p className="mt-0.5 text-[9.5px] leading-relaxed text-white/55">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="bg-white">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="eyebrow eyebrow-dot text-muted">One workspace, end to end</p>
            <h2 className="mt-3 text-[30px] font-bold leading-[1.2] tracking-[-0.035em] text-ink sm:text-[38px]">
              ตั้งแต่สัญญาณแรก
              <span className="text-gradient-blue"> ถึงหลักฐานชิ้นสุดท้าย</span>
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              ทุกหน้าเชื่อมกันด้วยโมเดลผลลัพธ์เดียว: สถานะ คะแนนสัญญาณ แหล่งอ้างอิง
              และขั้นตอนตรวจต่อ คุณไม่ต้องเริ่มใหม่เมื่อต้องย้ายจากข้อความหนึ่งไปยังอีกบริบท
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group relative flex min-h-[210px] flex-col rounded-xl border border-border bg-white p-5 shadow-card transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center justify-between">
                  <span className={`grid size-10 place-items-center rounded-lg ${item.accent}`}>
                    <item.icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  <span className="font-display text-[8.5px] uppercase tracking-[0.13em] text-muted-light">
                    {item.tag}
                  </span>
                </div>
                <h3 className="mt-4 text-[16px] font-bold tracking-[-0.015em] text-ink group-hover:text-primary">
                  {item.title}
                </h3>
                <p className="mt-2 flex-1 text-[11.5px] leading-relaxed text-muted">
                  {item.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary">
                  เปิดหน้านี้
                  <ArrowUpRight className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="relative overflow-hidden bg-navy-900 text-white">
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-30" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-blue-300">How it works</p>
              <h2 className="mt-3 text-[30px] font-bold leading-[1.2] tracking-[-0.035em] text-white sm:text-[38px]">
                ออกจากกับดัก “แชร์ก่อนคิด”
                <br className="hidden sm:block" />
                ด้วยขั้นตอนที่มองเห็นได้
              </h2>
            </div>
            <p className="max-w-sm text-[12px] leading-relaxed text-white/50">
              เราไม่บอกคุณว่าอะไร “จริง” หรือ “เท็จ” แบบกล่องดำ
              แต่แสดงว่าข้อความนี้มีสัญญาณอะไร มีที่มาอย่างไร และควรตรวจอะไรต่อ
            </p>
          </div>

          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "เก็บข้อกล่าวอ้าง",
                en: "Capture",
                text: "วางข้อความหรือลิงก์ที่ต้องการตรวจ ระบบไม่ดึงเนื้อหาเว็บและไม่ส่งข้อมูลออก",
                icon: ScanLine,
              },
              {
                step: "02",
                title: "อ่านสัญญาณ",
                en: "Analyse",
                text: "ตรวจความเร่งด่วน ภาษาเชิงอารมณ์ การอ้างแหล่งลอย ๆ และชั้นของโดเมนตามกติกาที่เปิด",
                icon: Radar,
              },
              {
                step: "03",
                title: "อธิบายผล",
                en: "Explain",
                text: "แสดงน้ำหนักของทุกสัญญาณที่พบ ฐานคะแนน และเกณฑ์ที่ใช้ตัดสินสถานะอย่างโปร่งใส",
                icon: Layers3,
              },
              {
                step: "04",
                title: "ตรวจต่อและตัดสินใจ",
                en: "Verify",
                text: "เปิดแหล่งข้อมูลจริง ใช้ SIFT 4 ขั้น และแชร์ผลพร้อมบริบท ไม่ใช่แชร์แค่ภาพหน้าจอ",
                icon: ShieldCheck,
              },
            ].map((item) => (
              <div key={item.step} className="bg-navy-900 p-5 lg:p-6">
                <div className="flex items-center justify-between">
                  <span className="num text-[11px] font-medium text-blue-300">{item.step}</span>
                  <item.icon className="size-4 text-white/50" aria-hidden="true" />
                </div>
                <h3 className="mt-6 text-[16px] font-bold text-white">{item.title}</h3>
                <p className="mt-1 font-display text-[8.5px] uppercase tracking-[0.14em] text-white/50">
                  {item.en}
                </p>
                <p className="mt-2.5 text-[11px] leading-relaxed text-white/55">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] leading-relaxed text-white/55">
              <span className="font-semibold text-white/85">ข้อจำกัดที่ต้องรู้:</span>{" "}
              ระบบไม่ได้เปิดอ่านบทความปลายทาง ไม่ได้ยืนยันตัวตนผู้โพสต์
              และค้นหลักฐานภายนอกได้เฉพาะเมื่อ deployment ตั้งค่าคีย์ไว้เท่านั้น
            </p>
            <div className="flex shrink-0 flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[9px] text-white/55">
                <CheckCircle2 className="size-3 text-emerald-300" aria-hidden="true" />
                Local-first analysis
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[9px] text-white/55">
                <CheckCircle2 className="size-3 text-emerald-300" aria-hidden="true" />
                No invented sources
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Map preview */}
      <section id="map" className="bg-background">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr]">
            <div className="min-w-0">
              <p className="eyebrow eyebrow-dot text-muted">Geographic signals</p>
              <h2 className="mt-3 text-[30px] font-bold leading-[1.2] tracking-[-0.035em] text-ink sm:text-[38px]">
                มองเห็นว่าเสียงรบกวน
                <span className="text-gradient-blue"> กระจุกตัวตรงไหน</span>
              </h2>
              <p className="mt-3 max-w-lg text-[13px] leading-relaxed text-muted">
                แผนที่ SVG ที่สร้างจากข้อมูลขอบเขต 77 จังหวัด ทำงานได้โดยไม่เรียกบริการแผนที่ภายนอก
                และไม่เก็บตำแหน่งผู้ใช้ — เราใช้ชุดตัวอย่างเพื่อสาธิตการอ่านสัญญาณตามพื้นที่
                ไม่ใช่เพื่อชี้ตัวบุคคลหรือตีตราจังหวัด
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {(Object.keys(CATEGORIES).slice(0, 5) as (keyof typeof CATEGORIES)[]).map(
                  (category) => (
                    <span
                      key={category}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1 text-[9.5px] font-medium text-muted"
                    >
                      <span
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: CATEGORIES[category].hex }}
                        aria-hidden="true"
                      />
                      {CATEGORIES[category].short}
                    </span>
                  ),
                )}
              </div>

              <div className="mt-5 space-y-2">
                {TOP_PROVINCES.map((item, index) => (
                  <div
                    key={item.shape.name}
                    className="flex items-center gap-3 rounded-lg border border-border bg-white px-3 py-2.5"
                  >
                    <span className="num text-[9.5px] text-muted-light">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11.5px] font-semibold text-ink">
                        {item.shape.th}
                      </span>
                      <span className="text-[9px] text-muted">{item.shape.region}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="hidden text-[8.5px] text-muted sm:inline">ความเสี่ยง</span>
                      <span className="num rounded-full bg-misleading-bg px-2 py-0.5 text-[10px] font-semibold text-misleading-strong">
                        {item.datum.risk}/100
                      </span>
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button asChild>
                  <Link href="/heatmap">
                    <MapPin aria-hidden="true" /> สำรวจแผนที่เต็ม
                  </Link>
                </Button>
                <span className="text-[9.5px] text-muted-light">ชุดข้อมูลตัวอย่าง · ไม่ใช่เหตุการณ์จริง</span>
              </div>
            </div>

            <div className="min-w-0">
              <Card className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                  <div>
                    <p className="text-[12px] font-semibold text-ink">สัญญาณตามจังหวัด</p>
                    <p className="text-[9.5px] text-muted">ระดับความเสี่ยงจากชุดตัวอย่าง 77 จังหวัด</p>
                  </div>
                  <Badge variant="unverified" className="gap-1 px-2 py-0.5 text-[9px]">
                    <Sparkles className="size-2.5" aria-hidden="true" />
                    ตัวอย่าง
                  </Badge>
                </div>
                <div className="mt-3 rounded-lg border border-border bg-gradient-to-b from-subtle to-white p-2 sm:p-3">
                  <ThailandHeatmap data={DEMO_PROVINCE_STATS} metric="risk" compact />
                </div>
                <p className="mt-2.5 text-[9px] leading-relaxed text-muted">
                  ค่าสูงหมายถึงควรตรวจบริบทเพิ่มขึ้น ไม่ได้หมายความว่าคนในพื้นที่นั้นแพร่ข้อมูลผิด
                  และไม่ควรใช้แผนที่เพื่อระบุตัวบุคคล
                </p>
              </Card>
              <DemoBanner compact className="mt-3" />
            </div>
          </div>
        </div>
      </section>

      {/* Verdict vocabulary */}
      <section className="border-y border-border bg-white">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow eyebrow-dot text-muted">A shared vocabulary</p>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[34px]">
                สี่สถานะ
                <br />
                ที่ไม่ทำให้คุณเข้าใจผิด
              </h2>
              <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
                เราเลือกคำที่บอก “ระดับของหลักฐาน” ไม่ใช่ตัดสินความจริงแบบเบ็ดเสร็จ
                โดยเฉพาะ “พบแหล่งอ้างอิง” ซึ่งหมายถึงพบบทความตรวจสอบที่สนับสนุนให้เปิดอ่าน
                ไม่ใช่คำรับรองของ TruthNOW
              </p>
              <Button variant="outline" size="sm" className="mt-4" asChild>
                <Link href="/evidence#verdicts">
                  อ่านนิยามฉบับเต็ม <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {(Object.keys(VERDICTS) as Verdict[]).map((verdict) => {
                const meta = VERDICTS[verdict];
                return (
                  <div
                    key={verdict}
                    className={`rounded-xl border p-4 ${meta.border} ${meta.surface}`}
                  >
                    <div className={`flex items-center gap-2 text-[13px] font-bold ${meta.text}`}>
                      <VerdictIcon verdict={verdict} />
                      {meta.label}
                    </div>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-soft">
                      {meta.description}
                    </p>
                    <p className="mt-2 border-t border-black/[0.06] pt-2 text-[9px] leading-relaxed text-muted">
                      {meta.caution}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Evidence */}
      <section className="bg-background">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow eyebrow-dot text-muted">Evidence, not decoration</p>
              <h2 className="mt-3 text-[30px] font-bold leading-[1.2] tracking-[-0.035em] text-ink sm:text-[36px]">
                เราไม่ได้สร้างหลักฐาน
                <br className="hidden sm:block" />
                เราพาคุณไปหาหลักฐาน
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">
                TruthNOW แนบเฉพาะลิงก์ที่คุณให้มา ไม่ได้แต่งบทความหรือคำตัดสินขึ้นเอง
                คลังแหล่งข้อมูลจึงรวมเฉพาะองค์กรและเครื่องมือที่เปิดใช้งานจริง
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/evidence">
                <FileSearch aria-hidden="true" /> เปิดคลังทั้งหมด
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {EVIDENCE_ITEMS.map((source) => (
              <a
                key={source.id}
                href={source.url}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex min-h-[170px] flex-col rounded-xl border border-border bg-white p-4 transition-[border-color,box-shadow] hover:border-blue-200 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-start justify-between gap-2">
                  <SourceTierBadge tier={source.tier} />
                  <ArrowUpRight className="size-3.5 text-muted-light transition-colors group-hover:text-primary" aria-hidden="true" />
                </div>
                <p className="mt-3 text-[12.5px] font-semibold leading-snug text-ink">
                  {source.name}
                </p>
                <p className="mt-1 flex-1 text-[10px] leading-relaxed text-muted">
                  {source.description}
                </p>
                <p className="mt-2 truncate font-display text-[9px] text-muted-light">
                  {new URL(source.url).hostname}
                </p>
              </a>
            ))}
          </div>

          <p className="mt-4 flex items-start gap-1.5 text-[9.5px] leading-relaxed text-muted">
            <CircleHelp className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
            ลิงก์ภายนอกเปิดในแท็บใหม่ TruthNOW ไม่ได้ควบคุมหรือรับรองเนื้อหาของเว็บปลายทาง
            และไม่ใช่บริการตรวจสอบข้อเท็จจริงอย่างเป็นทางการ
          </p>
        </div>
      </section>

      {/* Methodology */}
      <section id="methodology" className="border-t border-border bg-white">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="eyebrow eyebrow-dot text-muted">Methodology & limits</p>
              <h2 className="mt-3 text-[30px] font-bold leading-[1.2] tracking-[-0.035em] text-ink sm:text-[36px]">
                ความโปร่งใส
                <br />
                คือฟีเจอร์ ไม่ใช่หมายเหตุท้ายหน้า
              </h2>
              <p className="mt-3 max-w-md text-[13px] leading-relaxed text-muted">
                เราเชื่อว่าผลตรวจที่ดีต้องบอกทั้งสิ่งที่รู้และสิ่งที่ไม่รู้
                ระบบนี้จึงแสดงขอบเขตทุกครั้ง ไม่ใช้คำว่า “AI ยืนยัน” และไม่ใส่หลักฐานสมมติเพื่อให้ดูน่าเชื่อถือ
              </p>

              <ul className="mt-5 space-y-3">
                {[
                  {
                    title: "ไม่เรียก LLM และไม่แต่งหลักฐาน",
                    text: "เอนจินเป็นกติกาภาษาที่ทำงานในเบราว์เซอร์ ส่วนหลักฐานมาจาก Fact Check API ที่ผู้ดูแลระบบตั้งค่าไว้เท่านั้น",
                  },
                  {
                    title: "ไม่อ่านเนื้อหาเว็บปลายทาง",
                    text: "ลิงก์ถูกจำแนกชั้นของโดเมนเท่านั้น ระบบไม่ยืนยันว่าเนื้อหาตรงกับข้อความ",
                  },
                  {
                    title: "ไม่ค้นภาพย้อนกลับ",
                    text: "หน้าตรวจภาพอ่าน metadata และแฮชไฟล์เท่านั้น พร้อมลิงก์เครื่องมือภายนอกให้คุณตรวจเอง",
                  },
                  {
                    title: "ไม่ใช่คำตัดสินหรือคำแนะนำ",
                    text: "ผลนี้ไม่ใช่ข้อสรุปทางกฎหมาย การแพทย์ หรือการเมือง และควรใช้ร่วมกับมนุษย์ตรวจสอบ",
                  },
                ].map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-misleading-bg">
                      <span className="size-1.5 rounded-full bg-misleading" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold text-ink">{item.title}</p>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: LockKeyhole,
                  title: "Local-first โดยค่าเริ่มต้น",
                  text: "ประวัติและการตั้งค่าเก็บใน localStorage ของเบราว์เซอร์นี้ ล้างได้ทุกเมื่อจากหน้าจัดการระบบ",
                },
                {
                  icon: Layers3,
                  title: "ทุกคะแนนมีสมการ",
                  text: "ฐานคะแนน + น้ำหนักสัญญาณชี้นำ − น้ำหนักบริบทสนับสนุน ถูกจำกัดในช่วง 0–100",
                },
                {
                  icon: Users,
                  title: "มนุษย์ยังเป็นผู้ตัดสิน",
                  text: "ระบบเตรียมบริบทให้คุณตรวจต่อ ไม่ได้แทนที่บรรณาธิการ ครู หรือเจ้าหน้าที่",
                },
                {
                  icon: ShieldCheck,
                  title: "เข้าถึงได้และไม่ใช้สีอย่างเดียว",
                  text: "สถานะทุกจุดมีไอคอนและข้อความกำกับ คอนทราสต์ผ่านเกณฑ์ และรองรับการลดแอนิเมชัน",
                },
                {
                  icon: FileSearch,
                  title: "แหล่งอ้างอิงต้องมาจากคุณ",
                  text: "การไม่มีลิงก์ไม่ได้แปลว่าเท็จ และการมีลิงก์ทางการไม่ได้แปลว่าเนื้อหาจริง",
                },
                {
                  icon: BadgeCheck,
                  title: "ชุดตัวอย่างติดป้ายเสมอ",
                  text: "ข้อมูลสาธิตทุกจุดมีป้าย “ตัวอย่าง” และไม่ถูกนับรวมกับประวัติการตรวจของคุณ",
                },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-border bg-subtle/50 p-4">
                  <item.icon className="size-4 text-primary" aria-hidden="true" />
                  <p className="mt-3 text-[12px] font-semibold text-ink">{item.title}</p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-background px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="relative mx-auto w-full max-w-[1280px] overflow-hidden rounded-2xl bg-navy-950 px-6 py-12 text-white sm:px-10 lg:px-14 lg:py-16">
          <div className="pointer-events-none absolute inset-0 page-grid opacity-30" aria-hidden="true" />
          <div
            className="pointer-events-none absolute -right-20 -top-32 size-[380px] rounded-full bg-blue-600/25 blur-[90px]"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-blue-300">Start with a claim</p>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.2] tracking-[-0.035em] text-white sm:text-[36px]">
                ข้อความถัดไปที่คุณกำลังจะแชร์
                <br className="hidden sm:block" />
                ควรผ่านการอ่านก่อนหรือไม่?
              </h2>
              <p className="mt-3 text-[12.5px] leading-relaxed text-white/55">
                ใช้เวลาไม่ถึงนาทีเพื่อดูว่ามีสัญญาณอะไรซ่อนอยู่ในถ้อยคำ
                และมีบทความ Fact Check ให้ตรวจต่อหรือไม่ — ข้อความวิเคราะห์ในเครื่อง
                และส่งเฉพาะข้อกล่าวอ้างเมื่อคุณเปิดค้นหลักฐาน
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
              <Button
                size="lg"
                className="h-12 bg-white text-navy-900 hover:bg-blue-50"
                asChild
              >
                <Link href="/scanner">
                  <ScanLine aria-hidden="true" /> สแกนข้อกล่าวอ้าง
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 border-white/20 bg-transparent text-white hover:border-white/40 hover:bg-white/[0.08] hover:text-white"
                asChild
              >
                <Link href="/verify-image">
                  <ImageIcon aria-hidden="true" /> ตรวจภาพแทน
                </Link>
              </Button>
            </div>
          </div>
          <p className="relative mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/10 pt-4 text-[9.5px] text-white/35">
            <span>ไม่ต้องสมัคร · ไม่มีค่าใช้จ่าย</span>
            <span aria-hidden="true">·</span>
            <span>ประมวลผลในเบราว์เซอร์</span>
            <span aria-hidden="true">·</span>
            <span>ผลลัพธ์ไม่ใช่การตัดสินข้อเท็จจริง</span>
          </p>
        </div>
      </section>
    </MarketingShell>
  );
}
