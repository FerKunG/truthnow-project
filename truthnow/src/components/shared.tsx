"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  Clipboard,
  Copy,
  ExternalLink,
  FileQuestion,
  FlaskConical,
  Info,
  Landmark,
  Link2,
  LockKeyhole,
  Minus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DEMO_DISCLAIMER } from "@/data/demo";
import { ENGINE_VERSION, SOURCE_TIERS, VERDICTS } from "@/lib/constants";
import type { ScanRecord, Signal, SourceRef, Verdict } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { VerdictBadge, VerdictIcon } from "@/components/verdict";

export function DemoBanner({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-lg border border-unverified-border/80 bg-unverified-bg/70 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-unverified-strong",
        compact && "px-3 py-2 text-[11px]",
        className,
      )}
    >
      <FlaskConical className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <p>
        <span className="font-semibold">ข้อมูลตัวอย่างสำหรับสาธิต</span>
        <span className="mx-1.5">·</span>
        {compact
          ? "ไม่ใช่เหตุการณ์หรือผลตรวจสอบจริง"
          : `${DEMO_DISCLAIMER} — ใช้เพื่อทดลองการทำงานของหน้าเท่านั้น`}
      </p>
    </div>
  );
}

export function LocalEngineNote({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] leading-relaxed text-muted",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5">
        <LockKeyhole className="size-3 text-verified" aria-hidden="true" />
        วิเคราะห์ข้อความในเบราว์เซอร์
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Sparkles className="size-3 text-blue-500" aria-hidden="true" />
        เอนจินกติกา · {ENGINE_VERSION}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <ShieldCheck className="size-3 text-blue-500" aria-hidden="true" />
        ไม่เรียก AI ภายนอก
      </span>
    </div>
  );
}

export function AnalysisDisclaimer({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-blue-200/80 bg-secondary/60 p-3.5 text-[11.5px] leading-relaxed text-ink-soft",
        compact && "p-3",
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          <span className="font-semibold text-ink">อ่านผลอย่างถูกความหมาย:</span>{" "}
          สถานะผลมาจากสองชั้น คือสัญญาณภาษา/ที่มาที่คำนวณในเครื่อง
          และบทความ Fact Check ที่ค้นพบ (ถ้ามี)
          <span className="font-medium text-ink">
            {" "}
            คำตัดสินในบทความเป็นของผู้เผยแพร่ ไม่ใช่คำตัดสินของ TruthNOW
          </span>
          {!compact &&
            " ระบบไม่ได้เปิดอ่านเนื้อหาปลายทาง และไม่ได้ตรวจข้อเท็จจริงทุกถ้อยคำ — บทความที่ใกล้เคียงอาจกล่าวถึงคนละเหตุการณ์"}
        </p>
      </div>
    </div>
  );
}

export function VerdictSummary({ scan }: { scan: ScanRecord }) {
  const meta = VERDICTS[scan.verdict];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <VerdictBadge verdict={scan.verdict} size="lg" />
      <span className="text-[11px] text-muted">{meta.english}</span>
      <span className="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />
      <span className="text-[11px] text-muted">
        ความมั่นใจของตัวจำแนก <span className="num font-semibold text-ink">{scan.confidence}%</span>
      </span>
    </div>
  );
}

export function SourceTierBadge({ tier }: { tier: SourceRef["tier"] }) {
  const meta = SOURCE_TIERS[tier];
  const Icon =
    tier === "official"
      ? Landmark
      : tier === "factcheck"
        ? BadgeCheck
        : tier === "media"
          ? FileQuestion
          : tier === "social"
            ? Users
            : Link2;
  return (
    <Badge variant="outline" className={cn("gap-1", meta.badge)} title={meta.description}>
      <Icon className="size-3" aria-hidden="true" />
      {meta.short}
    </Badge>
  );
}

export function SourceCard({ source }: { source: SourceRef }) {
  return (
    <div className="rounded-lg border border-border bg-white p-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <SourceTierBadge tier={source.tier} />
        <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-ink">
          {source.label}
        </span>
        <a
          href={source.url}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-subtle text-muted transition-colors hover:border-blue-200 hover:bg-white hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`เปิด ${source.domain} ในแท็บใหม่`}
        >
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>
      <p className="mt-1 truncate font-display text-[10.5px] text-muted">{source.domain}</p>
      <p className="mt-1.5 text-[11px] leading-relaxed text-muted">{source.note}</p>
    </div>
  );
}

export function SignalItem({
  signal,
  index,
  defaultOpen = false,
}: {
  signal: Signal;
  index: number;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const risk = signal.direction === "risk";
  return (
    <li className="group rounded-lg border border-border bg-white">
      <button
        type="button"
        onClick={() => setOpen((state) => !state)}
        aria-expanded={open}
        className="flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          className={cn(
            "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border text-[10px] font-semibold",
            risk
              ? "border-misleading-border bg-misleading-bg text-misleading-strong"
              : "border-verified-border bg-verified-bg text-verified-strong",
          )}
        >
          {risk ? `+${signal.weight}` : `−${signal.weight}`}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="text-[12.5px] font-semibold text-ink">{signal.label}</span>
            <span
              className={cn(
                "rounded px-1.5 py-px text-[9px] font-medium",
                risk
                  ? "bg-misleading-bg text-misleading-strong"
                  : "bg-verified-bg text-verified-strong",
              )}
            >
              {risk ? "สัญญาณชี้นำ" : "บริบทสนับสนุน"}
            </span>
          </span>
          <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
            {signal.excerpt
              ? `“……${signal.excerpt.replace(/^…/, "").replace(/…$/, "")}……”`
              : signal.detail}
          </span>
        </span>
        <span className="mt-0.5 shrink-0 font-display text-[9px] tabular-nums text-muted-light">
          {String(index + 1).padStart(2, "0")}
        </span>
      </button>
      {open && (
        <div className="border-t border-border/70 px-3 pb-3 pt-2.5 pl-12">
          <p className="text-[11px] leading-relaxed text-muted">{signal.detail}</p>
          <p className="mt-1.5 font-display text-[9.5px] uppercase tracking-[0.1em] text-muted-light">
            rule · {signal.ruleId}
          </p>
        </div>
      )}
    </li>
  );
}

export function EmptyState({
  icon: Icon = Search,
  title,
  description,
  action,
  secondaryAction,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-white/60 px-6 py-12 text-center",
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-xl border border-border bg-subtle text-muted">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-[15px] font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-md text-[12px] leading-relaxed text-muted">{description}</p>
      {(action || secondaryAction) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}

export function CopyButton({
  text,
  label = "คัดลอก",
  copiedLabel = "คัดลอกแล้ว",
  variant = "outline",
  size = "sm",
  className,
  iconOnly = false,
  ariaLabel,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  variant?: "outline" | "ghost" | "secondary" | "default";
  size?: "xs" | "sm" | "default" | "icon-sm";
  className?: string;
  iconOnly?: boolean;
  ariaLabel?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [fallbackOpen, setFallbackOpen] = useState(false);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("คัดลอกแล้ว");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setFallbackOpen(true);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={copy}
        className={className}
        aria-label={ariaLabel ?? label}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {!iconOnly && <span>{copied ? copiedLabel : label}</span>}
      </Button>

      <Dialog open={fallbackOpen} onOpenChange={setFallbackOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>คัดลอกด้วยตัวเอง</DialogTitle>
            <DialogDescription>
              เบราว์เซอร์นี้ไม่อนุญาตให้เขียนคลิปบอร์ดอัตโนมัติ
              เลือกข้อความด้านล่างแล้วกด Ctrl+C หรือ Cmd+C
            </DialogDescription>
          </DialogHeader>
          <Textarea
            ref={areaRef}
            readOnly
            value={text}
            rows={8}
            aria-label="ข้อความที่ต้องการคัดลอก"
            onFocus={(event) => event.currentTarget.select()}
            className="max-h-[42dvh] min-h-[150px] resize-none overflow-y-auto font-mono text-[11.5px] leading-relaxed"
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                ปิด
              </Button>
            </DialogClose>
            <Button
              type="button"
              onClick={() => {
                areaRef.current?.focus();
                areaRef.current?.select();
              }}
            >
              <Clipboard aria-hidden="true" /> เลือกข้อความทั้งหมด
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function StatusLegend({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5", className)}>
      {(Object.keys(VERDICTS) as Verdict[]).map((verdict) => (
        <span key={verdict} className="inline-flex items-center gap-1.5 text-[10.5px] text-muted">
          <span className={cn("size-1.5 rounded-full", VERDICTS[verdict].dot)} aria-hidden="true" />
          {VERDICTS[verdict].label}
        </span>
      ))}
    </div>
  );
}

export function ResearchLinks({
  claim,
  className,
}: {
  claim: string;
  className?: string;
}) {
  const query = encodeURIComponent(claim.slice(0, 180));
  const links = [
    {
      href: `https://www.google.com/search?q=${query}+ตรวจสอบ`,
      label: "ค้นหาข้อความเดียวกัน",
      detail: "Google",
      icon: Search,
    },
    {
      href: "https://toolbox.google.com/factcheck/explorer",
      label: "Google Fact Check Explorer",
      detail: "ค้นบทความ fact-check",
      icon: ShieldAlert,
    },
    {
      href: "https://www.antifakenewscenter.com/",
      label: "ศูนย์ต่อต้านข่าวปลอม",
      detail: "ตรวจและแจ้งเบาะแส",
      icon: Landmark,
    },
    {
      href: "https://www.thaipbs.or.th/verify",
      label: "Thai PBS Verify",
      detail: "บทความตรวจสอบข้อเท็จจริง",
      icon: BadgeCheck,
    },
    {
      href: "https://www.nbt.or.th/",
      label: "NBT · กรมประชาสัมพันธ์",
      detail: "ประกาศและข่าวจากสถานีโทรทัศน์แห่งชาติ",
      icon: Landmark,
    },
  ];
  return (
    <div className={cn("grid gap-2 sm:grid-cols-2", className)}>
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noreferrer noopener"
            className="group flex items-center gap-3 rounded-lg border border-border bg-white p-3 transition-colors hover:border-blue-200 hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-primary">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-semibold text-ink">
                {link.label}
              </span>
              <span className="block text-[10.5px] text-muted">{link.detail}</span>
            </span>
            <ExternalLink
              className="size-3.5 shrink-0 text-muted-light transition-colors group-hover:text-primary"
              aria-hidden="true"
            />
          </a>
        );
      })}
    </div>
  );
}

export function StepBadge({ number, tone = "blue" }: { number: number; tone?: "blue" | "green" }) {
  return (
    <span
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full font-display text-[11px] font-semibold",
        tone === "green"
          ? "bg-verified-bg text-verified-strong"
          : "bg-secondary text-primary",
      )}
      aria-hidden="true"
    >
      {String(number).padStart(2, "0")}
    </span>
  );
}

export function InlineHint({
  children,
  label = "คำอธิบายเพิ่มเติม",
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className="inline-flex text-muted-light transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={label}
        >
          <Info className="size-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{children}</TooltipContent>
    </Tooltip>
  );
}

export function RiskScorePill({ score }: { score: number }) {
  const tone =
    score >= 70
      ? "bg-misleading-bg text-misleading-strong border-misleading-border"
      : score >= 50
        ? "bg-unverified-bg text-unverified-strong border-unverified-border"
        : "bg-verified-bg text-verified-strong border-verified-border";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-display text-[10.5px] font-medium tabular-nums",
        tone,
      )}
      title="คะแนนสัญญาณชี้นำจากกติกาที่อธิบายได้ ไม่ใช่ความน่าจะเป็นของความจริง"
    >
      <TriangleAlert className="size-3" aria-hidden="true" />
      {score}/100
    </span>
  );
}

export function SourceCount({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-muted">
      <Link2 className="size-3" aria-hidden="true" />
      {count > 0 ? `${count} แหล่งอ้างอิง` : "ยังไม่มีแหล่งอ้างอิง"}
    </span>
  );
}

export function MiniStat({
  label,
  value,
  icon: Icon,
  tone = "muted",
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: "muted" | "green" | "red" | "blue";
}) {
  const tones = {
    muted: "text-muted",
    green: "text-verified-strong",
    red: "text-misleading-strong",
    blue: "text-primary",
  };
  return (
    <div className="flex items-center gap-2.5">
      <span className={cn("grid size-8 place-items-center rounded-md bg-subtle", tones[tone])}>
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-[10.5px] text-muted">{label}</span>
        <span className="num block text-[13px] font-semibold text-ink">{value}</span>
      </span>
    </div>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-border bg-subtle px-1.5 py-0.5 font-display text-[10px] text-muted">
      {children}
    </kbd>
  );
}

export function HomeLink() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
    >
      <Minus className="size-3" aria-hidden="true" />
      กลับหน้าแรก
    </Link>
  );
}
