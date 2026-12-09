"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  ChevronRight,
  Clock3,
  Copy,
  FileJson,
  Fingerprint,
  ImageIcon,
  Info,
  Layers3,
  Link2,
  MapPin,
  Printer,
  ScanLine,
  Share2,
  ShieldCheck,
  Trash2,
  WandSparkles,
} from "lucide-react";
import { PageContainer } from "@/components/page";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AnalysisDisclaimer,
  CopyButton,
  EmptyState,
  InlineHint,
  LocalEngineNote,
  ResearchLinks,
  SignalItem,
  SourceCard,
  SourceCount,
  SourceTierBadge,
} from "@/components/shared";
import { VerdictBadge, VerdictIcon } from "@/components/verdict";
import { RiskGauge } from "@/components/charts";
import { SiftChecklist } from "@/components/truth-card/sift-checklist";
import { TimeAgo } from "@/components/time-ago";
import { useApp } from "@/lib/store";
import {
  CATEGORIES,
  ENGINE_VERSION,
  SENSITIVITY,
  VERDICTS,
  formatThaiDate,
  formatThaiTime,
} from "@/lib/constants";
import { RULE_META } from "@/lib/analysis";
import { applyEvidence, requestEvidence } from "@/lib/evidence";
import { EvidencePanel, resultBasisLabel } from "@/components/truth-card/evidence-panel";
import type { ImageReport } from "@/lib/types";
import { downloadJSON } from "@/lib/storage";
import { shareTextForScan } from "@/lib/scan";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const ADVICE: Record<
  string,
  { title: string; points: string[]; tone: string }
> = {
  misleading: {
    title: "ชะลอการแชร์",
    tone: "border-misleading-border bg-misleading-bg/60",
    points: [
      "อ่านแหล่งต้นทางและวันที่เผยแพร่ก่อนตัดสินใจ",
      "หลีกเลี่ยงการแชร์ข้อความพร้อมภาพที่ตัดบริบท",
      "หากยืนยันได้ว่าผิดจริง พิจารณาใช้ช่องทางรายงานของแพลตฟอร์ม",
    ],
  },
  verified: {
    title: "เปิดบทความต้นฉบับก่อนอ้างอิง",
    tone: "border-verified-border bg-verified-bg/60",
    points: [
      "บทความ Fact Check เป็นของหน่วยงานผู้เผยแพร่ ไม่ใช่คำตัดสินของ TruthNOW",
      "เปิดลิงก์และตรวจวันที่ คำตัดสินเต็ม และว่าตรวจข้อกล่าวอ้างเดียวกันหรือไม่",
      "อ้างอิงลิงก์ต้นฉบับ ไม่ใช่ภาพแคปหน้าจอ",
    ],
  },
  unverified: {
    title: "อย่าเพิ่งสรุป",
    tone: "border-unverified-border bg-unverified-bg/60",
    points: [
      "ค้นหาข้อความเดียวกันจากแหล่งข่าวหรือหน่วยงานที่เกี่ยวข้อง",
      "ตรวจว่ามีต้นฉบับ วันที่ และผู้เผยแพร่ที่ระบุตัวตนได้หรือไม่",
      "หากยังไม่มีหลักฐาน ให้ระบุว่า “ยังตรวจสอบไม่ได้”",
    ],
  },
  insufficient: {
    title: "ขอข้อมูลเพิ่ม",
    tone: "border-border-strong bg-insufficient-bg/60",
    points: [
      "เพิ่มข้อความเต็มหรือบริบทที่มากับโพสต์",
      "ระบุว่าข้อกล่าวอ้างคือประโยคใดและอ้างถึงใคร",
      "แนบแหล่งอ้างอิงหรือลิงก์ประกาศถ้ามี",
    ],
  },
};

export function TruthCardView({ id }: { id: string }) {
  const router = useRouter();
  const { getScan, scans, hydrated, deleteScan, updateScan, settings } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const scan = hydrated ? getScan(id) : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [id]);

  if (!hydrated) {
    return (
      <PageContainer className="max-w-[1400px]">
        <div className="h-5 w-40 animate-pulse rounded bg-surface-muted" />
        <Card className="mt-4 p-6">
          <div className="h-8 w-1/3 animate-pulse rounded bg-surface-muted" />
          <div className="mt-4 h-20 animate-pulse rounded bg-surface-muted" />
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <div className="h-36 animate-pulse rounded-lg bg-surface-muted" />
            <div className="h-36 animate-pulse rounded-lg bg-surface-muted" />
          </div>
        </Card>
        <p className="sr-only" role="status">
          กำลังโหลดผลการตรวจ
        </p>
      </PageContainer>
    );
  }

  if (!scan) {
    return (
      <PageContainer className="max-w-[1200px]">
        <EmptyState
          icon={ScanLine}
          title="ไม่พบผลการตรวจนี้"
          description="ผลนี้อาจถูกลบ ล้างประวัติ หรือเปิดในเบราว์เซอร์อื่น ประวัติของ TruthNOW ถูกเก็บแยกในแต่ละเบราว์เซอร์"
          action={
            <Button asChild>
              <Link href="/scanner">
                <ScanLine /> เริ่มสแกนใหม่
              </Link>
            </Button>
          }
          secondaryAction={
            <Button variant="outline" asChild>
              <Link href="/history">ดูประวัติในเครื่อง</Link>
            </Button>
          }
        />
      </PageContainer>
    );
  }

  const activeScan = scan;
  const meta = VERDICTS[activeScan.verdict];
  const category = CATEGORIES[activeScan.category];
  const riskSignals = scan.signals.filter((signal) => signal.direction === "risk");
  const supportSignals = scan.signals.filter((signal) => signal.direction === "support");
  const riskTotal = riskSignals.reduce((sum, signal) => sum + signal.weight, 0);
  const supportTotal = supportSignals.reduce((sum, signal) => sum + signal.weight, 0);
  const isSaved = scans.some((item) => item.id === scan.id);
  const advice = ADVICE[scan.verdict];
  const enabledRules = RULE_META.length - settings.disabledRules.length;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("คัดลอกที่อยู่หน้านี้แล้ว", {
        description: "ผลถูกเก็บใน localStorage — ลิงก์นี้เปิดได้เฉพาะเบราว์เซอร์นี้",
      });
    } catch {
      toast.error("คัดลอกลิงก์ไม่สำเร็จ");
    }
  }

  async function share() {
    const text = shareTextForScan(activeScan);
    if (navigator.share) {
      try {
        await navigator.share({
          title: "TruthNOW — ผลตรวจข้อกล่าวอ้าง",
          text,
        });
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.success("คัดลอกข้อความสรุปสำหรับแชร์แล้ว", {
        description: "ข้อความสรุปส่งต่อได้ แต่ลิงก์ผลการตรวจเปิดได้เฉพาะเบราว์เซอร์นี้",
      });
    } catch {
      toast.error("แชร์ไม่สำเร็จ — กรุณาคัดลอกข้อความด้วยตัวเอง");
    }
  }

  function exportReport() {
    downloadJSON(`truthnow-report-${activeScan.id.slice(0, 8)}.json`, {
      exportedAt: new Date().toISOString(),
      disclaimer:
        "ผลวิเคราะห์คือสัญญาณภาษาและข้อมูลไฟล์ ไม่ใช่การตัดสินข้อเท็จจริง",
      record: activeScan,
    });
    toast.success("ส่งออกรายงาน JSON แล้ว");
  }

  function handleDelete() {
    deleteScan(activeScan.id);
    setConfirmOpen(false);
    toast.success("ลบผลการตรวจออกจากประวัติแล้ว");
    router.push("/history");
  }

  async function retryEvidence() {
    if (retrying) return;
    setRetrying(true);
    try {
      const evidence = await requestEvidence(activeScan.claim);
      if (!evidence) {
        toast.error("ไม่มีข้อกล่าวอ้างที่พอจะใช้ค้นหลักฐาน");
        return;
      }
      const languageVerdict: typeof activeScan.verdict =
        activeScan.context === "debunk"
          ? "unverified"
          : activeScan.riskScore >= SENSITIVITY[activeScan.sensitivity].threshold
            ? "misleading"
            : "unverified";
      const withoutEvidence = {
        ...activeScan,
        verdict: languageVerdict,
        evidence: undefined,
        basis:
          activeScan.context === "debunk"
            ? ("context" as const)
            : ("language" as const),
      };
      const updated = {
        ...activeScan,
        ...applyEvidence(withoutEvidence, evidence, settings.evidenceSourceMode),
      };
      updateScan(updated);
      if (evidence.status === "found") {
        toast.success(`ค้นหลักฐานใหม่แล้ว พบ ${evidence.items.length} บทความ`);
      } else if (evidence.status === "none") {
        toast("ค้นใหม่แล้ว ไม่พบบทความที่ตรงกับข้อกล่าวอ้างนี้");
      } else if (evidence.status === "unconfigured") {
        toast.warning("ยังไม่ได้ตั้งค่าคีย์ Fact Check บนเซิร์ฟเวอร์");
      } else {
        toast.error("ค้นหลักฐานไม่สำเร็จ", { description: evidence.error });
      }
    } finally {
      setRetrying(false);
    }
  }

  return (
    <PageContainer className="max-w-[1400px]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/history"
          className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          กลับไปประวัติ
        </Link>
        <div className="flex items-center gap-2 text-[10.5px] text-muted">
          <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden="true" />
          Truth Card · {isSaved ? "บันทึกในเครื่อง" : "ผลชั่วคราวในแท็บนี้"}
          <span className="hidden font-display text-[9px] uppercase tracking-[0.1em] text-muted-light sm:inline">
            {scan.id.slice(0, 15)}
          </span>
          <CopyButton
            text={scan.id}
            label="คัดลอก ID"
            copiedLabel="คัดลอกแล้ว"
            variant="ghost"
            size="xs"
            iconOnly
            ariaLabel="คัดลอก ID ของผลการตรวจ"
          />
        </div>
      </div>

      <Card className={cn("relative overflow-hidden", meta.border)}>
        <div className={cn("h-1 w-full", meta.dot)} aria-hidden="true" />
        <div className="p-5 sm:p-6 lg:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-lg border",
                meta.surface,
                meta.text,
                meta.border,
              )}
            >
              <VerdictIcon verdict={scan.verdict} className="size-[18px]" />
            </span>
            <div className="min-w-0">
              <p className="eyebrow text-muted">Explainable result</p>
              <p className="text-[10.5px] text-muted">
                {formatThaiDate(scan.createdAt)} · {formatThaiTime(scan.createdAt)} น.
              </p>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              <Badge variant="outline" className="gap-1">
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: category.hex }}
                  aria-hidden="true"
                />
                {category.short}
              </Badge>
              <Badge variant="neutral" className="gap-1">
                {scan.type === "image" ? <ImageIcon className="size-3" /> : <Link2 className="size-3" />}
                {scan.type === "text" ? "ข้อความ" : scan.type === "url" ? "ลิงก์" : "ภาพ"}
              </Badge>
              {!isSaved && (
                <Badge variant="unverified" className="gap-1">
                  ไม่ได้บันทึกในประวัติ
                </Badge>
              )}
            </div>
          </div>

          <div className="mt-5 grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_210px]">
            <div className="min-w-0">
              <h1 className="text-[28px] font-bold leading-[1.25] tracking-[-0.03em] text-ink sm:text-[34px]">
                <span className="font-normal text-muted">ผลการตรวจ · </span>
                {meta.label}
              </h1>
              <blockquote className="mt-3 border-l-2 border-border-strong pl-3.5 text-[14px] font-medium leading-relaxed text-ink sm:text-[15px]">
                “{scan.claim}”
              </blockquote>
              <p className="mt-3 max-w-3xl text-[12.5px] leading-relaxed text-muted">
                {scan.summary}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <VerdictBadge verdict={scan.verdict} showIcon={false} />
                <Badge
                  variant={
                    scan.basis === "evidence"
                      ? "verified"
                      : scan.basis === "mixed"
                        ? "unverified"
                        : "neutral"
                  }
                  className="gap-1 text-[9.5px]"
                >
                  {resultBasisLabel(scan).label}
                </Badge>
                <SourceCount count={scan.sources.length} />
                <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                  <Clock3 className="size-3" aria-hidden="true" />
                  <TimeAgo date={scan.createdAt} />
                </span>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-subtle/70 p-4">
              <RiskGauge score={scan.riskScore} size={156} />
              <div className="mt-2 w-full border-t border-border/70 pt-2 text-center">
                <p className="text-[10px] text-muted">ความมั่นใจของตัวจำแนก</p>
                <p className="num mt-0.5 text-[17px] font-semibold text-ink">{scan.confidence}%</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border bg-subtle/60 px-5 py-3 sm:px-6">
          <span className="text-[10.5px] text-muted">
            ระดับความไว: <span className="font-medium text-ink-soft">{SENSITIVITY[scan.sensitivity].label}</span>
          </span>
          <span className="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />
          <span className="text-[10.5px] text-muted">
            กติกาที่เปิดใช้: <span className="num font-medium text-ink-soft">{enabledRules}/{RULE_META.length}</span>
          </span>
          <span className="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />
          <span className="text-[10.5px] text-muted">
            หลักฐานภายนอก:{" "}
            <span className="font-medium text-ink-soft">
              {scan.evidence
                ? scan.evidence.status === "found"
                  ? `${scan.evidence.items.length} บทความ`
                  : scan.evidence.status === "none"
                    ? "ไม่พบ"
                    : scan.evidence.status === "unconfigured"
                      ? "ยังไม่เชื่อมต่อ"
                      : "ผิดพลาด"
                : "ไม่ได้เรียก"}
            </span>
          </span>
          <span className="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />
          <span className="text-[10.5px] text-muted">
            เอนจิน: <span className="font-display text-[9.5px] font-medium uppercase tracking-wider text-ink-soft">{ENGINE_VERSION}</span>
          </span>
          <span className="ml-auto hidden text-[9.5px] text-muted-light sm:block">
            ผลนี้ไม่ใช่การตัดสินข้อเท็จจริง
          </span>
        </div>
      </Card>

      <AnalysisDisclaimer className="mt-4" />

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="min-w-0 space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-bold tracking-[-0.015em] text-ink">
                  ข้อกล่าวอ้างที่ตรวจ
                </h2>
                <p className="mt-0.5 text-[11px] text-muted">
                  ข้อความที่ระบบใช้แยกข้อกล่าวอ้าง — ไม่ได้ดึงเนื้อหาเว็บเพิ่มเติม
                </p>
              </div>
              <Badge variant="outline" className="gap-1">
                {scan.type === "image" ? "ภาพ" : scan.type === "url" ? "ลิงก์" : "ข้อความ"}
              </Badge>
            </div>
            <div className="mt-3 rounded-lg border border-border bg-subtle/60 p-4">
              <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-ink">
                {scan.claim}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {expanded ? "ซ่อนข้อความต้นฉบับ" : "ดูข้อความต้นฉบับทั้งหมด"}
              <ChevronRight
                className={cn("size-3.5 transition-transform", expanded && "rotate-90")}
                aria-hidden="true"
              />
            </button>
            {expanded && (
              <div className="mt-2.5 rounded-lg border border-border bg-white p-4">
                <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words font-sans text-[12px] leading-relaxed text-ink-soft">
                  {scan.input || "ไม่ได้ระบุข้อความประกอบภาพ"}
                </pre>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-muted">{scan.input.length} ตัวอักษร</span>
                  <CopyButton text={scan.input} label="คัดลอกต้นฉบับ" size="xs" />
                </div>
              </div>
            )}
          </Card>

          {scan.image && <ImageMetadataCard image={scan.image} />}

          <EvidencePanel
            result={scan}
            onRetry={retryEvidence}
            retrying={retrying}
            sourceMode={settings.evidenceSourceMode}
          />

          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[16px] font-bold tracking-[-0.015em] text-ink">
                    ทำไมระบบจึงให้ผลนี้
                  </h2>
                  <InlineHint label="คำอธิบายคะแนน">
                    คะแนนสัญญาณ = ฐาน 18 + น้ำหนักสัญญาณชี้นำ − น้ำหนักบริบทสนับสนุน
                    (จำกัดในช่วง 0–100) ตัวเลขนี้ไม่ใช่ความน่าจะเป็นของความจริง
                    และไม่ได้รวมคำตัดสินจากบทความ Fact Check
                  </InlineHint>
                </div>
                <p className="mt-0.5 text-[11px] text-muted">
                  ทุกสัญญาณตรวจสอบย้อนกลับได้จากกติกาที่ระบุด้านล่าง
                </p>
              </div>
              <span className="rounded-md border border-border bg-subtle px-2 py-1 font-display text-[9.5px] uppercase tracking-[0.1em] text-muted">
                {riskSignals.length} signals
              </span>
            </div>

            {(scan.basis === "evidence" || scan.basis === "mixed") && (
              <p className="mt-3 rounded-md border border-verified-border/70 bg-verified-bg/40 px-2.5 py-2 text-[10.5px] leading-relaxed text-ink-soft">
                <span className="font-semibold">{resultBasisLabel(scan).label}:</span>{" "}
                สถานะผลถูกปรับจากบทความ Fact Check ที่พบ ไม่ใช่จากคะแนนด้านล่าง
                — คะแนนนี้ยังใช้แสดงระดับสัญญาณภาษาในข้อความเท่านั้น
              </p>
            )}

            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              <div className="rounded-lg border border-border bg-subtle/60 p-3">
                <p className="text-[10px] text-muted">ฐานคะแนน</p>
                <p className="num mt-1 text-[18px] font-semibold text-ink">+18</p>
              </div>
              <div className="rounded-lg border border-misleading-border/70 bg-misleading-bg/50 p-3">
                <p className="text-[10px] text-muted">สัญญาณชี้นำ</p>
                <p className="num mt-1 text-[18px] font-semibold text-misleading-strong">
                  +{riskTotal}
                </p>
              </div>
              <div className="rounded-lg border border-verified-border/70 bg-verified-bg/50 p-3">
                <p className="text-[10px] text-muted">บริบทสนับสนุน</p>
                <p className="num mt-1 text-[18px] font-semibold text-verified-strong">
                  −{supportTotal}
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-md border border-border/70 bg-white px-3 py-2 text-[10.5px] leading-relaxed text-muted">
              ผลลัพธ์จากสูตร: <span className="num font-medium text-ink">{Math.max(0, Math.min(100, 18 + riskTotal - supportTotal))}</span>
              <span className="mx-1.5">→</span>
              นำเข้าเกณฑ์ “{SENSITIVITY[scan.sensitivity].label}” ที่ {SENSITIVITY[scan.sensitivity].threshold} คะแนน
              <span className="ml-1">
                · ใช้ตัดสินเฉพาะกรณีที่ไม่มีบทความ Fact Check ที่เกี่ยวข้อง
              </span>
            </div>

            {scan.signals.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {scan.signals.map((signal, index) => (
                  <SignalItem
                    key={signal.id}
                    signal={signal}
                    index={index}
                    defaultOpen={index === 0}
                  />
                ))}
              </ul>
            ) : (
              <div className="mt-4 rounded-lg border border-dashed border-border bg-subtle/60 p-5 text-center">
                <Info className="mx-auto size-4 text-muted" aria-hidden="true" />
                <p className="mt-2 text-[12px] font-medium text-ink">ไม่มีสัญญาณที่บันทึกไว้</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                  {scan.verdict === "insufficient"
                    ? "ข้อความสั้นหรือไม่มีข้อกล่าวอ้างที่ตรวจได้ ระบบจึงไม่สร้างสัญญาณขึ้นมาแทน"
                    : "ระบบไม่พบกติกาที่ตรงกับข้อความนี้"}
                </p>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <p className="max-w-xl text-[10px] leading-relaxed text-muted">
                ความมั่นใจ {scan.confidence}% มาจากจำนวนสัญญาณและปริมาณบริบท ไม่ใช่ความน่าจะเป็นที่ข้อความนี้ “จริง”
              </p>
              <Button variant="ghost" size="xs" asChild>
                <Link href="/admin">
                  <Layers3 /> ดูรายการกติกา
                </Link>
              </Button>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-bold tracking-[-0.015em] text-ink">
                  แหล่งอ้างอิงที่คุณให้มา
                </h2>
                <p className="mt-0.5 text-[11px] text-muted">
                  ระบบตรวจชั้นของโดเมน ไม่ได้อ่านหรือรับรองเนื้อหาปลายทาง
                </p>
              </div>
              <SourceCount count={scan.sources.length} />
            </div>

            {scan.sources.length > 0 ? (
              <div className="mt-3 grid gap-2">
                {scan.sources.map((source) => (
                  <SourceCard key={source.url} source={source} />
                ))}
              </div>
            ) : (
              <div className="mt-3 rounded-lg border border-dashed border-border bg-subtle/60 px-4 py-5">
                <div className="flex items-start gap-2.5">
                  <Link2 className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
                  <div>
                    <p className="text-[12px] font-medium text-ink">ยังไม่มีแหล่งอ้างอิงในข้อความนี้</p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                      การไม่มีลิงก์ไม่ได้แปลว่าข้อความเท็จ — แต่หมายความว่าเราต้องค้นหาต้นทางเพิ่มเติม
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5">
              <div className="flex items-center gap-2">
                <h3 className="text-[12px] font-semibold text-ink">ค้นหาหลักฐานเพิ่มเติม</h3>
                <InlineHint label="เกี่ยวกับลิงก์ภายนอก">
                  ลิงก์เหล่านี้เป็นเครื่องมือค้นหาและองค์กรจริง ระบบไม่ได้สร้างคำตัดสินหรือหลักฐานแทนคุณ
                </InlineHint>
              </div>
              <ResearchLinks claim={scan.claim} className="mt-2.5" />
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-bold tracking-[-0.015em] text-ink">
                  ตรวจต่อด้วย SIFT
                </h2>
                <p className="mt-0.5 text-[11px] text-muted">
                  ทำเครื่องหมายเมื่อคุณตรวจขั้นตอนนั้นแล้ว — เก็บเฉพาะในเบราว์เซอร์นี้
                </p>
              </div>
              <Badge variant="neutral" className="gap-1">
                <WandSparkles className="size-3" /> 4 moves
              </Badge>
            </div>
            <div className="mt-4">
              <SiftChecklist scanId={scan.id} />
            </div>
          </Card>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-[84px]">
          <Card className="p-4">
            <h2 className="text-[13px] font-bold text-ink">การตัดสินใจของคุณ</h2>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
              แชร์ผลพร้อมบริบท หรือเก็บไว้ตรวจต่อก่อนตัดสินใจ
            </p>
            <div className="mt-3 grid gap-2">
              <Button onClick={share} className="w-full">
                <Share2 /> แชร์ผลอย่างมีความหมาย
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <CopyButton
                  text={shareTextForScan(scan)}
                  label="คัดลอกสรุป"
                  className="w-full"
                  variant="outline"
                  size="sm"
                />
                <Button variant="outline" size="sm" onClick={copyLink}>
                  <Copy /> คัดลอกลิงก์หน้านี้
                </Button>
              </div>
              <Button variant="outline" size="sm" onClick={() => window.print()} className="w-full">
                <Printer /> พิมพ์ / บันทึก PDF
              </Button>
              <Button variant="ghost" size="sm" onClick={exportReport} className="w-full justify-start">
                <FileJson /> ส่งออก JSON
              </Button>
            </div>
            {isSaved && (
              <>
                <Separator className="my-3" />
                <Button
                  variant="destructive-ghost"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => setConfirmOpen(true)}
                >
                  <Trash2 /> ลบผลการตรวจนี้
                </Button>
              </>
            )}
          </Card>

          <div className={cn("rounded-xl border p-4", advice.tone)}>
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-ink-soft" aria-hidden="true" />
              <h2 className="text-[12.5px] font-bold text-ink">{advice.title}</h2>
            </div>
            <ul className="mt-2.5 space-y-2">
              {advice.points.map((point, index) => (
                <li key={point} className="flex gap-2 text-[10.5px] leading-relaxed text-ink-soft">
                  <span className="num mt-px shrink-0 text-[9px] font-semibold text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <Link
              href="/evidence"
              className="mt-3 inline-flex items-center gap-0.5 text-[10.5px] font-medium text-primary hover:underline"
            >
              เปิดคลังแหล่งข้อมูล <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          </div>

          <Card className="p-4">
            <h2 className="text-[12.5px] font-bold text-ink">รายละเอียดเอนจิน</h2>
            <dl className="mt-2.5 space-y-2 text-[10.5px]">
              {[
                ["เอนจิน", ENGINE_VERSION],
                ["ระดับความไว", SENSITIVITY[scan.sensitivity].label],
                ["กติกาที่เปิดใช้", `${enabledRules} จาก ${RULE_META.length}`],
                ["หมวดเนื้อหา", category.label],
                ["บันทึกเมื่อ", `${formatThaiDate(scan.createdAt)} · ${formatThaiTime(scan.createdAt)}`],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-3">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-medium text-ink-soft">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex items-center gap-2 rounded-md border border-border bg-subtle/60 px-2.5 py-2">
              <Fingerprint className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate font-display text-[9px] text-muted">
                {scan.id}
              </span>
              <CopyButton
                text={scan.id}
                label="คัดลอก"
                iconOnly
                variant="ghost"
                size="xs"
                ariaLabel="คัดลอก ID ผลการตรวจ"
              />
            </div>
            <LocalEngineNote className="mt-3" />
          </Card>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/scanner">
                <ScanLine /> สแกนใหม่
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/heatmap">
                <MapPin /> ดูแผนที่
              </Link>
            </Button>
          </div>
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ลบผลการตรวจนี้?</DialogTitle>
            <DialogDescription>
              ผลนี้จะถูกลบออกจากประวัติในเบราว์เซอร์นี้อย่างถาวร
              ไม่สามารถเรียกคืนได้ — ไฟล์ JSON ที่ส่งออกไว้จะไม่ได้รับผลกระทบ
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-border bg-subtle p-3 text-[11.5px] leading-relaxed text-muted">
            “{scan.claim.slice(0, 140)}”
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              ยกเลิก
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 /> ลบผลการตรวจ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}

function ImageMetadataCard({ image }: { image: ImageReport }) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-bold tracking-[-0.015em] text-ink">
            ข้อมูลไฟล์ภาพ
          </h2>
          <p className="mt-0.5 text-[11px] text-muted">
            ตรวจในเบราว์เซอร์ · ไม่ได้ค้นภาพย้อนกลับ
          </p>
        </div>
        <Badge variant="outline" className="gap-1">
          <ImageIcon className="size-3" /> {image.mimeType || "ไม่ทราบชนิด"}
        </Badge>
      </div>

      <div className="mt-3 rounded-lg border border-border bg-subtle/60 p-3.5">
        <p className="truncate text-[12px] font-semibold text-ink">{image.fileName}</p>
        <div className="mt-2 grid gap-2 text-[10.5px] sm:grid-cols-2">
          <p className="text-muted">
            ขนาด: <span className="font-medium text-ink">{image.width} × {image.height} px</span>
          </p>
          <p className="text-muted">
            ไฟล์: <span className="font-medium text-ink">{(image.sizeBytes / 1024).toFixed(0)} KB</span>
          </p>
          <p className="text-muted">
            EXIF:{" "}
            <span className="font-medium text-ink">
              {image.exifFound
                ? "พบ"
                : image.metadataFound
                  ? "ไม่พบ (มี metadata บางส่วน)"
                  : "ไม่พบ"}
            </span>
          </p>
          <p className="text-muted">
            พิกัด: <span className="font-medium text-ink">{image.hasGps ? "มีในไฟล์" : "ไม่มี"}</span>
          </p>
          {image.camera && (
            <p className="text-muted sm:col-span-2">
              อุปกรณ์: <span className="font-medium text-ink">{image.camera}</span>
            </p>
          )}
          {image.software && (
            <p className="text-muted sm:col-span-2">
              ซอฟต์แวร์: <span className="font-medium text-ink">{image.software}</span>
            </p>
          )}
          {image.capturedAt && (
            <p className="text-muted sm:col-span-2">
              วันที่ในไฟล์: <span className="font-medium text-ink">{formatThaiDate(image.capturedAt)}</span>
            </p>
          )}
        </div>
        <div className="mt-2.5 flex items-center gap-2 rounded-md border border-border bg-white px-2.5 py-2">
          <Fingerprint className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate font-display text-[9px] text-muted">
            SHA-256 · {image.hash}
          </span>
          <CopyButton
            text={image.hash}
            label="คัดลอกแฮช"
            iconOnly
            variant="ghost"
            size="xs"
          />
        </div>
      </div>

      <h3 className="mt-4 text-[12px] font-semibold text-ink">สัญญาณจากไฟล์</h3>
      <ul className="mt-2 space-y-2">
        {image.signals.map((signal) => (
          <li key={signal.id} className="flex items-start gap-2.5 rounded-lg border border-border bg-white p-3">
            <span
              className={cn(
                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                signal.status === "positive"
                  ? "bg-verified-bg text-verified-strong"
                  : signal.status === "attention"
                    ? "bg-unverified-bg text-unverified-strong"
                    : "bg-insufficient-bg text-insufficient-strong",
              )}
            >
              {signal.status === "positive" ? (
                <BadgeCheck className="size-3" aria-hidden="true" />
              ) : signal.status === "attention" ? (
                <Info className="size-3" aria-hidden="true" />
              ) : (
                <Info className="size-3" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium text-ink">{signal.label}</p>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{signal.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 rounded-md border border-blue-200/70 bg-secondary/50 p-2.5 text-[10px] leading-relaxed text-ink-soft">
        {image.notes}
      </p>
    </Card>
  );
}
