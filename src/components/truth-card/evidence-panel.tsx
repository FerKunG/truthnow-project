"use client";

import {
  BadgeCheck,
  CalendarClock,
  CircleHelp,
  Database,
  ExternalLink,
  LoaderCircle,
  RefreshCw,
  SearchX,
  ServerCrash,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InlineHint } from "@/components/shared";
import {
  EVIDENCE_PROVIDER_LABEL,
  EVIDENCE_RELEVANCE_THRESHOLD,
  isRelevantEvidence,
} from "@/lib/evidence";
import type {
  AnalysisResult,
  EvidenceItem,
  EvidenceRating,
  EvidenceSourceMode,
} from "@/lib/types";
import { PUBLISHER_TIER_LABEL, rankEvidence, sourceModeLabel } from "@/lib/publishers";
import { formatThaiDate } from "@/lib/constants";
import { cn } from "@/lib/utils";

const RATING_STYLES: Record<
  EvidenceRating,
  { label: string; badge: "misleading" | "verified" | "unverified" | "neutral" }
> = {
  refutes: { label: "ชี้ว่าไม่จริง/เข้าใจผิด", badge: "misleading" },
  supports: { label: "สนับสนุนข้อกล่าวอ้าง", badge: "verified" },
  mixed: { label: "จริงบางส่วน/ยังสรุปไม่ได้", badge: "unverified" },
  unrated: { label: "ไม่ระบุกลุ่มคำตัดสิน", badge: "neutral" },
};

const BASIS_LABEL: Record<
  NonNullable<AnalysisResult["basis"]>,
  { label: string; detail: string }
> = {
  language: {
    label: "จากสัญญาณภาษาเท่านั้น",
    detail:
      "ยังไม่มีหลักฐานภายนอกประกอบ ผลนี้มาจากกติกาภาษาและที่มาในเครื่อง ไม่ใช่การตรวจข้อเท็จจริง",
  },
  evidence: {
    label: "จากหลักฐานภายนอก",
    detail:
      "ผลนี้มาจากบทความ Fact Check ที่ค้นพบ ซึ่งเป็นคำตัดสินของผู้เผยแพร่บทความ ไม่ใช่คำตัดสินของ TruthNOW",
  },
  mixed: {
    label: "หลักฐานภายนอก + สัญญาณภาษา",
    detail:
      "ระบบใช้ทั้งบทความที่พบและกติกาภาษาในเครื่อง ควรอ่านบทความต้นฉบับและตรวจบริบทด้วยตัวเอง",
  },
  context: {
    label: "บริบทเป็นการเตือน/ตรวจสอบ",
    detail:
      "ข้อความนี้ดูเหมือนกำลังเตือนหรือรายงานผลตรวจสอบ ไม่ได้เสนอข้อกล่าวอ้างนั้นเอง ระบบจึงไม่ให้คะแนนชี้นำจากถ้อยคำที่ถูกยกมา",
  },
  insufficient: {
    label: "ข้อมูลไม่พอ",
    detail: "ข้อความสั้นหรือไม่มีข้อกล่าวอ้างที่ตรวจได้ ระบบจึงไม่สรุปแทนคุณ",
  },
};

export function resultBasisLabel(result: AnalysisResult) {
  return BASIS_LABEL[result.basis ?? "language"];
}

function EvidenceCard({ item }: { item: EvidenceItem }) {
  const relevant = isRelevantEvidence(item);
  const rating = RATING_STYLES[item.ratingGroup];
  const tier = item.publisherTier ? PUBLISHER_TIER_LABEL[item.publisherTier] : null;
  return (
    <li
      className={cn(
        "rounded-lg border bg-white p-3.5",
        relevant ? "border-border" : "border-dashed border-border/80 bg-subtle/40",
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant={rating.badge} className="text-[9.5px]">
          {rating.label}
        </Badge>
        <Badge variant="outline" className="text-[9.5px]">
          คำตัดสิน: {item.rating}
        </Badge>
        {tier && item.publisherTier !== "other" && (
          <Badge variant="neutral" className="text-[9.5px]" title={tier.detail}>
            {tier.short}
          </Badge>
        )}
        {!relevant && (
          <Badge variant="neutral" className="text-[9.5px]">
            ความใกล้เคียงต่ำ · ไม่นำมาใช้ตัดสิน
          </Badge>
        )}
        <span className="num ml-auto text-[9.5px] text-muted">
          ใกล้เคียง {item.similarity}%
        </span>
      </div>

      <a
        href={item.url}
        target="_blank"
        rel="noreferrer noopener"
        className="mt-2 inline-flex items-start gap-1.5 text-[12px] font-semibold leading-snug text-ink transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {item.title}
        <ExternalLink className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
      </a>

      {item.claimReviewed && (
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">
          <span className="font-medium text-ink-soft">ข้อกล่าวอ้างในบทความ:</span>{" "}
          {item.claimReviewed}
        </p>
      )}

      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted">
        <span>{item.publisher}</span>
        {item.reviewDate && (
          <span className="inline-flex items-center gap-1">
            <CalendarClock className="size-3" aria-hidden="true" />
            {formatThaiDate(item.reviewDate)}
          </span>
        )}
        {item.languageCode && (
          <span className="font-display text-[9px] uppercase tracking-[0.08em]">
            {item.languageCode}
          </span>
        )}
        {item.claimant && <span>ผู้อ้าง: {item.claimant}</span>}
      </div>
    </li>
  );
}

export function EvidencePanel({
  result,
  onRetry,
  retrying = false,
  sourceMode = "thai-first",
}: {
  result: AnalysisResult;
  onRetry?: () => void;
  retrying?: boolean;
  sourceMode?: EvidenceSourceMode;
}) {
  const evidence = result.evidence;
  const basis = resultBasisLabel(result);
  const shownItems =
    evidence?.status === "found"
      ? rankEvidence(evidence.items, sourceMode)
      : [];
  const hiddenCount =
    evidence?.status === "found" ? evidence.items.length - shownItems.length : 0;

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
            <Database className="size-4" aria-hidden="true" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[16px] font-bold tracking-[-0.015em] text-ink">
                หลักฐานจากฐานข้อมูล Fact Check
              </h2>
              <InlineHint label="เกี่ยวกับหลักฐานภายนอก">
                ระบบค้นเฉพาะข้อความข้อกล่าวอ้างใน {EVIDENCE_PROVIDER_LABEL} แล้วแสดงบทความที่เกี่ยวข้อง
                โดยไม่ส่งประวัติหรือไฟล์ภาพของคุณ คำตัดสินในบทความเป็นของผู้เผยแพร่แต่ละราย
              </InlineHint>
            </div>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
              ใช้เกณฑ์ความใกล้เคียง ≥ {EVIDENCE_RELEVANCE_THRESHOLD}% จึงจะนำบทความมาใช้ประกอบผล
              {evidence?.status === "found" && ` · การจัดลำดับ: ${sourceModeLabel(sourceMode)}`}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {onRetry && evidence && evidence.status !== "unconfigured" && (
            <Button
              variant="ghost"
              size="xs"
              onClick={onRetry}
              disabled={retrying}
              aria-label="ค้นหลักฐานอีกครั้ง"
            >
              {retrying ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw aria-hidden="true" />
              )}
              ค้นใหม่
            </Button>
          )}
          <Badge variant="outline" className="shrink-0 gap-1 text-[9.5px]">
            {evidence ? EVIDENCE_PROVIDER_LABEL : "ยังไม่ได้เรียก"}
          </Badge>
        </div>
      </div>

      <div
        className={cn(
          "mt-3 rounded-lg border px-3.5 py-2.5 text-[11px] leading-relaxed",
          result.basis === "evidence" || result.basis === "mixed"
            ? "border-verified-border bg-verified-bg/60 text-verified-strong"
            : "border-blue-200/70 bg-secondary/50 text-ink-soft",
        )}
      >
        <p className="font-semibold">{basis.label}</p>
        <p className="mt-0.5 text-[10.5px]">{basis.detail}</p>
      </div>

      {!evidence ? (
        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-dashed border-border bg-subtle/50 px-3.5 py-3">
          <CircleHelp className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11.5px] font-medium text-ink">ผลนี้ยังไม่มีข้อมูลจากฐานภายนอก</p>
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
              การค้นหลักฐานอาจถูกปิดอยู่ในการตั้งค่า หรือระบบตรวจเฉพาะ metadata ของภาพ
              — ผลด้านบนจึงมาจากกติกาในเครื่อง
            </p>
          </div>
        </div>
      ) : evidence.status === "unconfigured" ? (
        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-unverified-border bg-unverified-bg/60 px-3.5 py-3">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-unverified-strong" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11.5px] font-semibold text-unverified-strong">
              ยังไม่ได้เชื่อมต่อฐานข้อมูล Fact Check
            </p>
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-soft">{evidence.note}</p>
            <p className="mt-1 text-[10px] leading-relaxed text-muted">
              ผู้ดูแล deployment ต้องตั้งค่า <code className="font-display text-[9.5px]">GOOGLE_FACTCHECK_API_KEY</code>{" "}
              และเปิดใช้ Fact Check Tools API — ระบบจะไม่แต่งหลักฐานขึ้นเองเมื่อไม่มีคีย์
            </p>
          </div>
        </div>
      ) : evidence.status === "error" ? (
        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-misleading-border bg-misleading-bg/50 px-3.5 py-3">
          <ServerCrash className="mt-0.5 size-4 shrink-0 text-misleading-strong" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-[11.5px] font-semibold text-misleading-strong">
              ค้นหลักฐานภายนอกไม่สำเร็จ
            </p>
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-soft">
              {evidence.error ?? evidence.note}
            </p>
            {onRetry && (
              <Button
                variant="outline"
                size="xs"
                className="mt-2"
                onClick={onRetry}
                disabled={retrying}
              >
                {retrying ? (
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw aria-hidden="true" />
                )}
                ลองค้นอีกครั้ง
              </Button>
            )}
          </div>
        </div>
      ) : evidence.status === "none" ? (
        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-dashed border-border bg-subtle/50 px-3.5 py-3">
          <SearchX className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11.5px] font-medium text-ink">
              ไม่พบบทความที่ตรงกับข้อกล่าวอ้างนี้
            </p>
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
              {evidence.note} — ฐานข้อมูล Fact Check ครอบคลุมไม่ทุกหัวข้อและไม่ทุกภาษา
              การไม่พบจึงไม่ใช่หลักฐานว่าข้อความจริง
            </p>
            <p className="mt-1 text-[10px] text-muted-light">
              คำค้นที่ใช้: “{evidence.query}”
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10.5px] text-muted">
              พบ {evidence.items.length} บทความ
              {hiddenCount > 0
                ? ` · แสดง ${shownItems.length} · ซ่อน ${hiddenCount} ตามการตั้งค่า`
                : ` · ${sourceModeLabel(sourceMode)}`}
            </p>
            <p className="text-[10px] text-muted-light">คำค้น: “{evidence.query}”</p>
          </div>
          {shownItems.length === 0 ? (
            <div className="mt-2 flex items-start gap-2.5 rounded-lg border border-dashed border-border bg-subtle/50 px-3.5 py-3">
              <SearchX className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[11.5px] font-medium text-ink">
                  บทความที่พบทั้งหมดอยู่นอกเหนือการตั้งค่า “{sourceModeLabel(sourceMode)}”
                </p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
                  ระบบจึงซ่อนไว้ {evidence.items.length} บทความ — ไม่ได้แปลว่าข้อความจริงหรือเท็จ
                  เปลี่ยนการตั้งค่าเป็น “สื่อไทยก่อน” หรือ “ทุกแหล่งตามความใกล้เคียง” เพื่อดูบทความเหล่านั้น
                </p>
              </div>
            </div>
          ) : (
            <ul className="mt-2 space-y-2">
              {shownItems.map((item) => (
                <EvidenceCard key={item.id} item={item} />
              ))}
            </ul>
          )}
          <p className="mt-2.5 flex items-start gap-1.5 rounded-md border border-border/70 bg-subtle/60 px-2.5 py-2 text-[10px] leading-relaxed text-muted">
            <ShieldAlert className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
            ระบบจับคู่จากถ้อยคำของข้อกล่าวอ้างเท่านั้น บทความที่ใกล้เคียงอาจกล่าวถึงคนละเหตุการณ์
            — เปิดอ่านต้นฉบับและตรวจวันที่ก่อนใช้ผลเสมอ
          </p>
        </div>
      )}
    </Card>
  );
}
