"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  ArrowUpRight,
  CalendarDays,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Filter,
  Image as ImageIcon,
  Info,
  Link2,
  LockKeyhole,
  ScanLine,
  ScanText,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { PageContainer, PageHeader } from "@/components/page";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared";
import { VerdictBadge } from "@/components/verdict";
import { useApp } from "@/lib/store";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  VERDICTS,
  formatThaiDate,
  formatThaiTime,
} from "@/lib/constants";
import type { Category, ScanRecord, ScanType, Verdict } from "@/lib/types";
import { downloadCSV, downloadJSON } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type SortKey = "newest" | "oldest" | "risk";

const TYPE_LABELS: Record<ScanType, string> = {
  text: "ข้อความ",
  url: "ลิงก์",
  image: "ภาพ",
};

const TYPE_ICONS: Record<ScanType, typeof ScanText> = {
  text: ScanText,
  url: Link2,
  image: ImageIcon,
};

function toCsvRow(scan: ScanRecord): (string | number)[] {
  return [
    scan.id,
    scan.createdAt,
    TYPE_LABELS[scan.type],
    VERDICTS[scan.verdict].label,
    CATEGORIES[scan.category].label,
    scan.riskScore,
    scan.confidence,
    scan.sources.length,
    scan.evidence?.items.length ?? 0,
    scan.basis ?? "language",
    scan.claim.replace(/\s+/g, " "),
    scan.sources.map((source) => source.url).join(" "),
    (scan.evidence?.items ?? []).map((item) => item.url).join(" "),
  ];
}

export function HistoryView() {
  const { scans, pending, hydrated, deleteScan, clearScans, settings } = useApp();

  const [query, setQuery] = useState("");
  const [verdict, setVerdict] = useState<Verdict | "all">("all");
  const [category, setCategory] = useState<Category | "all">("all");
  const [type, setType] = useState<ScanType | "all">("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [confirmClear, setConfirmClear] = useState(false);
  const [pendingDeleted, setPendingDeleted] = useState(false);

  const unsavedPending =
    !pendingDeleted && pending && !scans.some((scan) => scan.id === pending.id) ? pending : null;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows = scans.filter((scan) => {
      if (verdict !== "all" && scan.verdict !== verdict) return false;
      if (category !== "all" && scan.category !== category) return false;
      if (type !== "all" && scan.type !== type) return false;
      if (!needle) return true;
      return (
        scan.claim.toLowerCase().includes(needle) ||
        scan.input.toLowerCase().includes(needle) ||
        scan.summary.toLowerCase().includes(needle) ||
        scan.sources.some(
          (source) =>
            source.domain.toLowerCase().includes(needle) ||
            source.url.toLowerCase().includes(needle),
        )
      );
    });
    if (sort === "oldest") return [...rows].reverse();
    if (sort === "risk") return [...rows].sort((a, b) => b.riskScore - a.riskScore);
    return rows;
  }, [scans, query, verdict, category, type, sort]);

  const counts = useMemo(() => {
    const base: Record<Verdict, number> = {
      verified: 0,
      misleading: 0,
      unverified: 0,
      insufficient: 0,
    };
    for (const scan of scans) base[scan.verdict] += 1;
    return base;
  }, [scans]);

  const activeFilters =
    query.trim().length > 0 ||
    verdict !== "all" ||
    category !== "all" ||
    type !== "all";

  function resetFilters() {
    setQuery("");
    setVerdict("all");
    setCategory("all");
    setType("all");
    setSort("newest");
  }

  function handleDelete(scan: ScanRecord) {
    deleteScan(scan.id);
    if (pending?.id === scan.id) setPendingDeleted(true);
    toast.success("ลบผลการตรวจออกจากประวัติแล้ว", {
      description: "ข้อมูลนี้ถูกลบจาก localStorage ของเบราว์เซอร์นี้",
    });
  }

  function exportCsv() {
    if (filtered.length === 0) return;
    downloadCSV(`truthnow-history-${new Date().toISOString().slice(0, 10)}.csv`, [
      [
        "id",
        "createdAt",
        "type",
        "verdict",
        "category",
        "riskScore",
        "confidence",
        "sourceCount",
        "evidenceCount",
        "resultBasis",
        "claim",
        "sources",
        "evidenceUrls",
      ],
      ...filtered.map(toCsvRow),
    ]);
    toast.success(`ส่งออก ${filtered.length} รายการเป็น CSV แล้ว`);
  }

  function exportJson() {
    if (filtered.length === 0) return;
    downloadJSON(`truthnow-history-${new Date().toISOString().slice(0, 10)}.json`, {
      exportedAt: new Date().toISOString(),
      disclaimer:
        "ผลวิเคราะห์รวมสัญญาณภาษาในเครื่องและบทความ Fact Check ที่ค้นพบ (ถ้ามี) — คำตัดสินในบทความเป็นของผู้เผยแพร่ ไม่ใช่การตัดสินข้อเท็จจริงโดย TruthNOW",
      count: filtered.length,
      records: filtered,
    });
    toast.success(`ส่งออก ${filtered.length} รายการเป็น JSON แล้ว`);
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Your workspace"
        title="ประวัติการตรวจสอบ"
        description="ผลทั้งหมดถูกเก็บใน localStorage ของเบราว์เซอร์นี้เท่านั้น คุณเปิดดู ส่งออก และลบได้ทุกเมื่อ — ไม่มีบัญชีหรือเซิร์ฟเวอร์ส่วนกลาง"
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin">
                <LockKeyhole aria-hidden="true" /> จัดการข้อมูล
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/scanner">
                <ScanLine aria-hidden="true" /> สแกนใหม่
              </Link>
            </Button>
          </>
        }
      />

      {unsavedPending && (
        <Card className="mb-4 border-unverified-border bg-unverified-bg/50 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-2.5">
              <Info className="mt-0.5 size-4 shrink-0 text-unverified-strong" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-unverified-strong">
                  ผลล่าสุดในแท็บนี้ยังไม่ได้บันทึกในประวัติ
                </p>
                <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-relaxed text-unverified-strong/80">
                  {pending?.claim} · เก็บชั่วคราวจนกว่าจะปิดแท็บ ระบบไม่บันทึกเพราะปิด
                  “บันทึกประวัติ” อยู่ หรือคุณเลือกไม่บันทึก
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button variant="outline" size="xs" asChild>
                <Link href={`/truth-card?id=${encodeURIComponent(String(pending?.id ?? ""))}`}>
                  เปิด Truth Card <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => {
                  if (pending) {
                    setPendingDeleted(true);
                    toast.success("ซ่อนผลชั่วคราวนี้จากหน้าประวัติแล้ว", {
                      description: "ยังอยู่ในหน่วยความจำของแท็บจนกว่าจะปิดหรือสแกนใหม่",
                    });
                  }
                }}
              >
                ซ่อน
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "ผลทั้งหมดในเครื่อง",
            value: scans.length,
            hint: `สูงสุด ${settings.maxHistory} รายการตามการตั้งค่า`,
            icon: ScanText,
            tone: "bg-secondary text-primary",
            win: null as Verdict | null,
          },
          {
            label: VERDICTS.verified.label,
            value: counts.verified,
            hint: "พบบทความ Fact Check ที่สนับสนุน — ต้องเปิดอ่านต้นฉบับ",
            icon: ShieldAlert,
            tone: "bg-verified-bg text-verified-strong",
            win: "verified" as Verdict,
          },
          {
            label: VERDICTS.misleading.label,
            value: counts.misleading,
            hint: "พบสัญญาณชี้นำเกินเกณฑ์",
            icon: ShieldAlert,
            tone: "bg-misleading-bg text-misleading-strong",
            win: "misleading" as Verdict,
          },
          {
            label: "รอตรวจสอบ / ข้อมูลไม่พอ",
            value: counts.unverified + counts.insufficient,
            hint: "ยังสรุปไม่ได้ — ต้องหาต้นทางเพิ่ม",
            icon: CalendarDays,
            tone: "bg-unverified-bg text-unverified-strong",
            win: "unverified" as Verdict,
          },
        ].map((stat) => (
          <Card
            key={stat.label}
            className={cn(
              "flex items-start gap-3 p-4 transition-colors",
              stat.win && verdict === stat.win && "border-blue-300 ring-1 ring-blue-200",
            )}
          >
            <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", stat.tone)}>
              <stat.icon className="size-4" aria-hidden="true" />
            </span>
            <button
              type="button"
              className="min-w-0 text-left"
              onClick={() => {
                if (!stat.win) {
                  setVerdict("all");
                  return;
                }
                setVerdict(verdict === stat.win ? "all" : stat.win);
              }}
              aria-pressed={stat.win ? verdict === stat.win : undefined}
            >
              <span className="block text-[10.5px] text-muted">{stat.label}</span>
              <span className="num mt-0.5 block text-[21px] font-semibold leading-tight text-ink">
                {hydrated ? stat.value.toLocaleString("th-TH") : "—"}
              </span>
              <span className="mt-0.5 block text-[9.5px] leading-relaxed text-muted-light">
                {stat.hint}
              </span>
            </button>
          </Card>
        ))}
      </div>

      <Card className="mt-5">
        <div className="border-b border-border p-3.5 sm:p-4">
          <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-light"
                aria-hidden="true"
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ค้นข้อความ สรุปผล หรือโดเมนในแหล่งอ้างอิง…"
                className="pl-9 text-[12px]"
                aria-label="ค้นในประวัติการตรวจ"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={verdict} onValueChange={(value) => setVerdict(value as Verdict | "all")}>
                <SelectTrigger className="h-9 w-[150px] text-[11.5px]" aria-label="กรองตามสถานะ">
                  <SelectValue placeholder="ทุกสถานะ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกสถานะ</SelectItem>
                  {(Object.keys(VERDICTS) as Verdict[]).map((item) => (
                    <SelectItem key={item} value={item}>
                      {VERDICTS[item].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={category} onValueChange={(value) => setCategory(value as Category | "all")}>
                <SelectTrigger className="h-9 w-[150px] text-[11.5px]" aria-label="กรองตามหมวด">
                  <SelectValue placeholder="ทุกหมวด" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกหมวดเนื้อหา</SelectItem>
                  {CATEGORY_ORDER.map((item) => (
                    <SelectItem key={item} value={item}>
                      {CATEGORIES[item].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={type} onValueChange={(value) => setType(value as ScanType | "all")}>
                <SelectTrigger className="h-9 w-[124px] text-[11.5px]" aria-label="กรองตามชนิด">
                  <SelectValue placeholder="ทุกชนิด" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกชนิด</SelectItem>
                  <SelectItem value="text">ข้อความ</SelectItem>
                  <SelectItem value="url">ลิงก์</SelectItem>
                  <SelectItem value="image">ภาพ</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(value) => setSort(value as SortKey)}>
                <SelectTrigger className="h-9 w-[142px] text-[11.5px]" aria-label="เรียงลำดับ">
                  <ArrowDownUp className="mr-1 size-3.5" aria-hidden="true" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">ใหม่ที่สุด</SelectItem>
                  <SelectItem value="oldest">เก่าที่สุด</SelectItem>
                  <SelectItem value="risk">คะแนนสูงสุด</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
              <Filter className="size-3" aria-hidden="true" />
              {activeFilters
                ? `พบ ${filtered.length} จาก ${scans.length} รายการ`
                : `ทั้งหมด ${scans.length} รายการในเบราว์เซอร์นี้`}
            </span>
            {activeFilters && (
              <Button variant="ghost" size="xs" onClick={resetFilters}>
                ล้างตัวกรอง
              </Button>
            )}
            <div className="ml-auto flex flex-wrap gap-1.5">
              <Button
                variant="outline"
                size="xs"
                onClick={exportCsv}
                disabled={filtered.length === 0}
              >
                <FileSpreadsheet aria-hidden="true" /> CSV
              </Button>
              <Button
                variant="outline"
                size="xs"
                onClick={exportJson}
                disabled={filtered.length === 0}
              >
                <FileJson aria-hidden="true" /> JSON
              </Button>
              <Button
                variant="destructive-ghost"
                size="xs"
                onClick={() => setConfirmClear(true)}
                disabled={scans.length === 0}
              >
                <Trash2 aria-hidden="true" /> ล้างประวัติ
              </Button>
            </div>
          </div>
        </div>

        {!hydrated ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-[76px] w-full" />
            ))}
          </div>
        ) : scans.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={ScanText}
              title="ประวัติยังว่างอยู่"
              description="เมื่อคุณสแกนข้อความหรือตรวจภาพ ผลจะถูกบันทึกที่นี่โดยอัตโนมัติ ถ้าปิดการบันทึก ผลจะอยู่เพียงชั่วคราวในแท็บนี้"
              action={
                <Button asChild>
                  <Link href="/scanner">
                    <ScanLine /> สแกนข้อกล่าวอ้างแรก
                  </Link>
                </Button>
              }
              secondaryAction={
                <Button variant="outline" asChild>
                  <Link href="/verify-image">ตรวจไฟล์ภาพ</Link>
                </Button>
              }
              className="border-0 bg-transparent py-8"
            />
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <FileText className="mx-auto size-5 text-muted-light" aria-hidden="true" />
            <p className="mt-2 text-[12.5px] font-semibold text-ink">ไม่พบรายการที่ตรงกับตัวกรอง</p>
            <p className="mt-1 text-[10.5px] text-muted">ลองใช้คำค้นที่สั้นลงหรือล้างตัวกรองทั้งหมด</p>
            <Button variant="outline" size="xs" className="mt-3" onClick={resetFilters}>
              ล้างตัวกรอง
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-border/70">
            {filtered.map((scan) => {
              const TypeIcon = TYPE_ICONS[scan.type];
              const meta = VERDICTS[scan.verdict];
              return (
                <li
                  key={scan.id}
                  className="group flex flex-col gap-3 px-3.5 py-3.5 transition-colors hover:bg-subtle/60 sm:flex-row sm:items-start sm:px-4"
                >
                  <span className="flex shrink-0 items-center gap-2 sm:block">
                    <VerdictBadge verdict={scan.verdict} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/truth-card?id=${encodeURIComponent(String(scan.id ?? ""))}`}
                      className="group/link block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <p className="line-clamp-2 text-[12px] font-medium leading-snug text-ink transition-colors group-hover/link:text-primary">
                        {scan.claim}
                      </p>
                      <p className="mt-1 line-clamp-1 text-[10px] text-muted">{scan.summary}</p>
                    </Link>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[9.5px] text-muted">
                      <span className="inline-flex items-center gap-1">
                        <TypeIcon className="size-3" aria-hidden="true" />
                        {TYPE_LABELS[scan.type]}
                      </span>
                      <span className="size-0.5 rounded-full bg-border-strong" aria-hidden="true" />
                      <span>{CATEGORIES[scan.category].short}</span>
                      <span className="size-0.5 rounded-full bg-border-strong" aria-hidden="true" />
                      <span className="num">คะแนน {scan.riskScore}/100</span>
                      <span className="size-0.5 rounded-full bg-border-strong" aria-hidden="true" />
                      <span className="inline-flex items-center gap-1">
                        <Link2 className="size-3" aria-hidden="true" />
                        {scan.sources.length} แหล่ง
                      </span>
                      <span className="size-0.5 rounded-full bg-border-strong" aria-hidden="true" />
                      <span>
                        {formatThaiDate(scan.createdAt)} · {formatThaiTime(scan.createdAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 self-end sm:self-start">
                    <span
                      className={cn("hidden rounded-full px-2 py-0.5 text-[9px] font-medium md:inline", meta.surface, meta.text)}
                      title={meta.caution}
                    >
                      {meta.short}
                    </span>
                    <Button variant="ghost" size="icon-sm" asChild>
                      <Link href={`/truth-card?id=${encodeURIComponent(String(scan.id ?? ""))}`} aria-label={`เปิด Truth Card: ${scan.claim.slice(0, 60)}`}>
                        <ArrowUpRight />
                      </Link>
                    </Button>
                    <Button
                      variant="destructive-ghost"
                      size="icon-sm"
                      onClick={() => handleDelete(scan)}
                      aria-label={`ลบผลการตรวจ: ${scan.claim.slice(0, 60)}`}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {hydrated && scans.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5 text-[9px] text-muted-light">
            <span>
              แสดง {filtered.length} รายการ · เก็บสูงสุด {settings.maxHistory} รายการตามการตั้งค่า
            </span>
            <span className="inline-flex items-center gap-1">
              <Download className="size-3" aria-hidden="true" />
              CSV รองรับภาษาไทยด้วย UTF-8 BOM
            </span>
          </div>
        )}
      </Card>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {[
          {
            icon: LockKeyhole,
            title: "ข้อมูลอยู่ที่คุณ",
            text: "ประวัติอยู่ใน localStorage ล้างได้จากหน้านี้หรือหน้าจัดการระบบ และจะหายเมื่อล้างข้อมูลเบราว์เซอร์",
          },
          {
            icon: ShieldAlert,
            title: "สถานะไม่ใช่คำพิพากษา",
            text: "“ชวนเข้าใจผิด” คือข้อสังเกตเชิงภาษา ไม่ใช่การตัดสินว่าเป็นข่าวปลอมหรือผิดกฎหมาย",
          },
          {
            icon: Sparkles,
            title: "ส่งออกเพื่อทำงานต่อ",
            text: "ไฟล์ CSV/JSON มีข้อจำกัดและข้อความเตือนแนบไปด้วย เพื่อไม่ให้ผลถูกตีความเกินขอบเขต",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-border bg-white p-4">
            <item.icon className="size-4 text-primary" aria-hidden="true" />
            <p className="mt-2 text-[12px] font-semibold text-ink">{item.title}</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{item.text}</p>
          </div>
        ))}
      </div>

      <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="size-4 text-misleading" aria-hidden="true" />
              ล้างประวัติทั้งหมด?
            </DialogTitle>
            <DialogDescription>
              จะลบผลการตรวจ {scans.length} รายการออกจาก localStorage ของเบราว์เซอร์นี้อย่างถาวร
              การกระทำนี้ย้อนกลับไม่ได้ และไม่กระทบไฟล์ที่คุณส่งออกไปแล้ว
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-misleading-border bg-misleading-bg/60 p-3 text-[10.5px] leading-relaxed text-misleading-strong">
            ผลการตรวจที่อยู่ในหน่วยความจำแท็บ (ยังไม่บันทึก) จะถูกล้างด้วย
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">ยกเลิก</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                clearScans();
                setConfirmClear(false);
                toast.success("ล้างประวัติในเครื่องแล้ว");
              }}
            >
              <Trash2 /> ลบทั้งหมด
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
