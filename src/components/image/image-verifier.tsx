"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Camera,
  Check,
  ChevronRight,
  CircleAlert,
  ExternalLink,
  FileImage,
  Fingerprint,
  Image as ImageIcon,
  Info,
  Link2,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  RefreshCw,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  WandSparkles,
} from "lucide-react";
import { PageContainer, PageHeader } from "@/components/page";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/separator";
import { AnalysisDisclaimer, CopyButton, LocalEngineNote, SourceCount } from "@/components/shared";
import { VerdictBadge, VerdictIcon } from "@/components/verdict";
import { RiskGauge } from "@/components/charts";
import { TimeAgo } from "@/components/time-ago";
import { useApp } from "@/lib/store";
import {
  IMAGE_ACCEPTED,
  IMAGE_MAX_BYTES,
  analyzeImage,
  formatImageBytes,
  validateImageFile,
  type ImageAnalysisBundle,
} from "@/lib/image";
import { createScanRecord } from "@/lib/scan";
import { applyEvidence, requestEvidence } from "@/lib/evidence";
import { formatThaiDate, VERDICTS } from "@/lib/constants";
import type { ScanRecord } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const EXTERNAL_TOOLS = [
  {
    name: "Google Lens",
    href: "https://lens.google/",
    detail: "ค้นภาพย้อนกลับเพื่อหาแหล่งที่ปรากฏครั้งแรก",
  },
  {
    name: "TinEye",
    href: "https://tineye.com/",
    detail: "ตรวจว่าภาพเดียวกันเคยเผยแพร่ที่ใดและเมื่อไร",
  },
  {
    name: "InVID Verification Plugin",
    href: "https://www.invid-project.eu/tools-and-services/invid-verification-plugin/",
    detail: "ตรวจ metadata และแบ่งเฟรมวิดีโอด้วยเครื่องมือภายนอก",
  },
];

export function ImageVerifier() {
  const router = useRouter();
  const { addScan, scans, hydrated, settings } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [sourceLink, setSourceLink] = useState("");
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [stage, setStage] = useState(0);
  const [bundle, setBundle] = useState<ImageAnalysisBundle | null>(null);
  const [record, setRecord] = useState<ScanRecord | null>(null);
  const [saved, setSaved] = useState(false);

  const recentImages = scans.filter((scan) => scan.type === "image").slice(0, 4);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!analyzing) {
      setStage(0);
      return;
    }
    const timer = window.setInterval(() => setStage((value) => Math.min(3, value + 1)), 650);
    return () => window.clearInterval(timer);
  }, [analyzing]);

  const stageLabels = [
    "ตรวจชนิดและขนาดไฟล์",
    "อ่านมิติภาพและคำนวณ SHA-256",
    "ตรวจ metadata / EXIF",
    "ประกอบผลและตรวจสัญญาณข้อความ",
  ];

  function pickFile(next: File | null) {
    setError("");
    setBundle(null);
    setRecord(null);
    setSaved(false);
    if (!next) {
      setFile(null);
      return;
    }
    const validation = validateImageFile(next);
    if (validation) {
      setError(validation);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setFile(next);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    pickFile(event.dataTransfer.files?.[0] ?? null);
  }

  async function handleAnalyze(event: React.FormEvent) {
    event.preventDefault();
    if (!file || analyzing) return;
    const validation = validateImageFile(file);
    if (validation) {
      setError(validation);
      return;
    }
    setError("");
    setAnalyzing(true);
    setBundle(null);
    setRecord(null);

    try {
      const links = sourceLink.trim() ? [sourceLink.trim()] : [];
      const result = await analyzeImage(file, caption, {
        sensitivity: settings.sensitivity,
        disabledRules: settings.disabledRules,
        sourceLinks: links,
      });
      let finalResult = result.result;
      let evidenceFound = 0;
      if (settings.evidenceLookup && finalResult.verdict !== "insufficient") {
        const evidence = await requestEvidence(finalResult.claim);
        finalResult = applyEvidence(
          finalResult,
          evidence,
          settings.evidenceSourceMode,
        );
        if (evidence?.status === "found") evidenceFound = evidence.items.length;
      }
      const scanRecord = createScanRecord({
        type: "image",
        input: caption.trim() || `ไฟล์ภาพ: ${file.name}`,
        result: finalResult,
        image: result.report,
      });
      const wasSaved = addScan(scanRecord);
      setBundle({ report: result.report, result: finalResult });
      setRecord(scanRecord);
      setSaved(wasSaved);
      toast.success(
        wasSaved ? "วิเคราะห์ภาพเสร็จและบันทึกในเครื่องแล้ว" : "วิเคราะห์ภาพเสร็จ — ไม่ได้บันทึกในประวัติ",
        {
          description:
            evidenceFound > 0
              ? `ตรวจ metadata แล้ว และพบบทความ Fact Check ที่เกี่ยวข้อง ${evidenceFound} รายการ`
              : "ผลนี้ตรวจ metadata ของไฟล์เท่านั้น ไม่ได้ยืนยันว่าเป็นภาพจากเหตุการณ์ใด",
        },
      );
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch {
      setError("วิเคราะห์ไฟล์ไม่สำเร็จ กรุณาลองใหม่ หรือเปลี่ยนเป็นไฟล์ PNG/JPG/WEBP ขนาดเล็กกว่า 8 MB");
    } finally {
      setAnalyzing(false);
    }
  }

  function reset() {
    setFile(null);
    setPreview(null);
    setCaption("");
    setSourceLink("");
    setBundle(null);
    setRecord(null);
    setSaved(false);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
    inputRef.current?.focus();
  }

  const verdictMeta = bundle ? VERDICTS[bundle.result.verdict] : null;

  return (
    <PageContainer className="max-w-[1400px]">
      <PageHeader
        eyebrow="Image provenance · ตรวจในเบราว์เซอร์"
        title="ตรวจภาพก่อนเชื่อวันที่และสถานที่"
        description="อ่าน metadata ของไฟล์ คำนวณลายนิ้วมือดิจิทัล และประกอบกับข้อความที่มากับภาพ — ระบบไม่ค้นภาพย้อนกลับและไม่ยืนยันว่าภาพนี้มาจากเหตุการณ์ใด"
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/evidence#images">
                <Info aria-hidden="true" /> วิธีตรวจภาพ
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/scanner">
                <ScanLine aria-hidden="true" /> สแกนข้อความ
              </Link>
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {[
          { icon: LockKeyhole, label: "ไฟล์ภาพไม่ออกจากเบราว์เซอร์" },
          { icon: Fingerprint, label: "SHA-256 ในเครื่อง" },
          { icon: ShieldCheck, label: "ไม่ระบุเหตุการณ์หรือตัวบุคคล" },
        ].map((item) => (
          <span
            key={item.label}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1 text-[10.5px] font-medium text-muted"
          >
            <item.icon className="size-3 text-primary" aria-hidden="true" />
            {item.label}
          </span>
        ))}
        <span className="ml-auto hidden font-display text-[9px] uppercase tracking-[0.12em] text-muted-light sm:block">
          {settings.showDemoData ? "Demo mode · เปิดอยู่" : "Local workspace"}
        </span>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="min-w-0 space-y-4">
          <form onSubmit={handleAnalyze} aria-busy={analyzing}>
            <Card className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg bg-secondary text-primary">
                    <ImageIcon className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-semibold text-ink">อัปโหลดภาพที่ต้องการตรวจ</p>
                    <p className="text-[10px] text-muted">PNG, JPG, WEBP · ไม่เกิน {formatImageBytes(IMAGE_MAX_BYTES)}</p>
                  </div>
                </div>
                <Badge variant="neutral" className="gap-1 px-2 py-0.5 text-[9px]">
                  <LockKeyhole className="size-2.5" aria-hidden="true" />
                  Local only
                </Badge>
              </div>

              <div className="p-4 sm:p-5">
                <div
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  className={cn(
                    "relative rounded-xl border-2 border-dashed p-5 transition-colors sm:p-6",
                    dragging
                      ? "border-primary bg-secondary/70"
                      : file
                        ? "border-verified-border bg-verified-bg/30"
                        : "border-border-strong bg-subtle/50 hover:border-blue-300 hover:bg-secondary/30",
                  )}
                >
                  <input
                    ref={inputRef}
                    id="image-file"
                    type="file"
                    accept={IMAGE_ACCEPTED.join(",")}
                    className="sr-only"
                    onChange={(event) => pickFile(event.target.files?.[0] ?? null)}
                    aria-label="เลือกไฟล์ภาพเพื่อตรวจสอบ"
                    aria-describedby="image-help"
                  />
                  {file && preview ? (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="relative shrink-0 overflow-hidden rounded-lg border border-border bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={preview}
                          alt={`ตัวอย่างภาพ ${file.name}`}
                          className="h-[150px] w-full max-w-[220px] object-cover sm:w-[200px]"
                        />
                        <span className="absolute bottom-1.5 left-1.5 rounded bg-navy-950/80 px-1.5 py-0.5 font-display text-[8px] text-white">
                          preview · ในเครื่อง
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-2">
                          <FileImage className="mt-0.5 size-4 shrink-0 text-verified-strong" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-semibold text-ink">{file.name}</p>
                            <p className="mt-0.5 text-[10px] text-muted">
                              {formatImageBytes(file.size)} · {file.type}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button type="button" variant="outline" size="xs" onClick={() => inputRef.current?.click()}>
                            <RefreshCw /> เปลี่ยนไฟล์
                          </Button>
                          <Button type="button" variant="ghost" size="xs" onClick={reset}>
                            <Trash2 /> ลบไฟล์
                          </Button>
                        </div>
                        <p id="image-help" className="mt-2 text-[9.5px] leading-relaxed text-muted">
                          ไฟล์จะถูกอ่านเฉพาะในแท็บนี้ ระบบไม่เก็บไฟล์ต้นฉบับไว้หลังจากปิดแท็บ
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-6 text-center">
                      <span className="grid size-12 place-items-center rounded-xl border border-border bg-white text-primary">
                        <UploadCloud className="size-5" aria-hidden="true" />
                      </span>
                      <p className="mt-3 text-[13px] font-semibold text-ink">
                        ลากไฟล์ภาพมาวาง หรือเลือกจากเครื่อง
                      </p>
                      <p className="mt-1 max-w-sm text-[10.5px] leading-relaxed text-muted">
                        ตรวจได้เฉพาะ PNG, JPG และ WEBP — ไฟล์ HEIC จากมือถือควรแปลงก่อน
                      </p>
                      <Button type="button" className="mt-4" size="sm" onClick={() => inputRef.current?.click()}>
                        <UploadCloud /> เลือกไฟล์ภาพ
                      </Button>
                    </div>
                  )}
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_240px]">
                  <div className="space-y-1.5">
                    <Label htmlFor="image-caption">ข้อความหรือแคปชันที่มากับภาพ</Label>
                    <Textarea
                      id="image-caption"
                      value={caption}
                      onChange={(event) => setCaption(event.target.value.slice(0, 1600))}
                      placeholder="เช่น “น้ำท่วมใหญ่ที่เชียงใหม่เมื่อวานนี้” — เขียนบริบทที่โพสต์อ้าง เพื่อให้ตรวจสัญญาณภาษาได้"
                      className="min-h-[104px]"
                      maxLength={1600}
                      aria-describedby="caption-help"
                    />
                    <p id="caption-help" className="text-[9.5px] leading-relaxed text-muted">
                      ถ้าไม่ใส่ข้อความ ระบบจะวิเคราะห์ได้เพียง metadata และจะรายงานว่า “ข้อมูลไม่พอ”
                      สำหรับการตรวจข้อกล่าวอ้าง
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="image-source">ลิงก์ต้นฉบับ (ถ้ามี)</Label>
                    <div className="relative">
                      <Link2
                        className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-light"
                        aria-hidden="true"
                      />
                      <Input
                        id="image-source"
                        type="url"
                        value={sourceLink}
                        onChange={(event) => setSourceLink(event.target.value)}
                        placeholder="https://…"
                        className="pl-9 text-[12px]"
                      />
                    </div>
                    <p className="text-[9.5px] leading-relaxed text-muted">
                      ระบบตรวจเพียงชั้นของโดเมน ไม่เปิดอ่านหน้าเว็บหรือดาวน์โหลดภาพจากลิงก์
                    </p>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="mt-3 flex items-start gap-1.5 rounded-md border border-misleading-border bg-misleading-bg px-2.5 py-2 text-[11.5px] leading-relaxed text-misleading-strong"
                  >
                    <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    {error}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-subtle/70 px-4 py-3 sm:px-5">
                <p className="text-[9.5px] leading-relaxed text-muted">
                  {caption.trim().length > 0
                    ? "จะตรวจทั้ง metadata ของไฟล์และสัญญาณภาษาจากแคปชัน"
                    : "ยังไม่มีแคปชัน — ผลด้านข้อกล่าวอ้างจะเป็น “ข้อมูลไม่พอ”"}
                </p>
                <div className="ml-auto flex items-center gap-2">
                  {file && (
                    <Button type="button" variant="ghost" size="sm" onClick={reset} disabled={analyzing}>
                      ล้าง
                    </Button>
                  )}
                  <Button type="submit" disabled={!file || analyzing}>
                    {analyzing ? (
                      <LoaderCircle className="animate-spin" aria-hidden="true" />
                    ) : (
                      <WandSparkles aria-hidden="true" />
                    )}
                    ตรวจไฟล์ภาพ
                  </Button>
                </div>
              </div>
            </Card>

            {analyzing && (
              <Card className="mt-3 p-4" role="status" aria-live="polite">
                <div className="flex items-center gap-2.5">
                  <LoaderCircle className="size-4 animate-spin text-primary" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold text-ink">{stageLabels[Math.min(stage, 3)]}</p>
                    <p className="text-[10px] text-muted">ประมวลผลในเบราว์เซอร์ · ไม่มีการอัปโหลดไฟล์</p>
                  </div>
                  <span className="num text-[10px] text-primary">{Math.min(90, 18 + stage * 22)}%</span>
                </div>
                <Progress value={Math.min(90, 18 + stage * 22)} className="mt-3 h-1.5" aria-label="ความคืบหน้าการตรวจภาพ" />
              </Card>
            )}
          </form>

          {bundle && record && verdictMeta && (
            <div ref={resultRef} className="scroll-mt-24 space-y-4">
              <Card className={cn("overflow-hidden", verdictMeta.border)}>
                <div className={cn("h-1 w-full", verdictMeta.dot)} aria-hidden="true" />
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow text-muted">Image analysis result</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <VerdictBadge verdict={bundle.result.verdict} size="lg" />
                        <span className="text-[10.5px] text-muted">{verdictMeta.english}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="neutral" className="gap-1">
                        <FileImage className="size-3" aria-hidden="true" />
                        {bundle.report.mimeType}
                      </Badge>
                      <Badge variant={saved ? "verified" : "unverified"} className="gap-1">
                        {saved ? <Check className="size-3" aria-hidden="true" /> : <Info className="size-3" aria-hidden="true" />}
                        {saved ? "บันทึกในประวัติแล้ว" : "ไม่ได้บันทึกในประวัติ"}
                      </Badge>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_190px]">
                    <div className="min-w-0">
                      <p className="text-[12px] leading-relaxed text-ink-soft">{bundle.result.summary}</p>
                      <div className="mt-3 rounded-lg border border-border bg-subtle/60 p-3">
                        <p className="text-[10px] text-muted">ข้อความที่ใช้ตรวจ</p>
                        <p className="mt-1 line-clamp-3 text-[11.5px] leading-relaxed text-ink">
                          {caption.trim() || "ไม่มีแคปชันประกอบภาพ"}
                        </p>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Button size="sm" asChild>
                          <Link href={`/truth-card?id=${encodeURIComponent(String(record.id ?? ""))}`}>
                            เปิด Truth Card <ArrowRight />
                          </Link>
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => router.push("/history")}>
                          ดูประวัติ
                        </Button>
                        <Button variant="ghost" size="sm" onClick={reset}>
                          <RefreshCw /> ตรวจภาพอื่น
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-subtle/70 p-4">
                      <RiskGauge score={bundle.result.riskScore} size={150} />
                      <div className="mt-1 w-full border-t border-border/70 pt-2 text-center">
                        <p className="text-[9.5px] text-muted">ความมั่นใจของตัวจำแนก</p>
                        <p className="num text-[16px] font-semibold text-ink">{bundle.result.confidence}%</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3 text-[10px] text-muted">
                    <SourceCount count={bundle.result.sources.length} />
                    <span>ตรวจ ณ {formatThaiDate(record.createdAt)}</span>
                    <span className="font-display text-[9px] uppercase tracking-[0.1em] text-muted-light">
                      {record.id.slice(0, 14)}
                    </span>
                  </div>
                </div>
              </Card>

              <div className="grid gap-4 lg:grid-cols-2">
                <Card className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Camera className="size-4 text-primary" aria-hidden="true" />
                      <h2 className="text-[13.5px] font-bold text-ink">ข้อมูลไฟล์และ metadata</h2>
                    </div>
                    <Badge variant="outline" className="px-2 py-0 text-[9px]">
                      {bundle.report.exifFound
                        ? "พบ EXIF"
                        : bundle.report.metadataFound
                          ? "พบ metadata"
                          : "ไม่พบ EXIF"}
                    </Badge>
                  </div>
                  <dl className="mt-3 space-y-2 text-[10.5px]">
                    {[
                      ["ชื่อไฟล์", bundle.report.fileName],
                      ["มิติภาพ", `${bundle.report.width} × ${bundle.report.height} px`],
                      ["ขนาดไฟล์", formatImageBytes(bundle.report.sizeBytes)],
                      ["ชนิดไฟล์", bundle.report.mimeType],
                      ["อุปกรณ์", bundle.report.camera ?? "ไม่พบข้อมูลอุปกรณ์"],
                      ["ซอฟต์แวร์", bundle.report.software ?? "ไม่พบข้อมูลซอฟต์แวร์"],
                      [
                        "วันที่ในไฟล์",
                        bundle.report.capturedAt
                          ? formatThaiDate(bundle.report.capturedAt)
                          : "ไม่พบวันที่ที่อ่านได้",
                      ],
                      ["พิกัดในไฟล์", bundle.report.hasGps ? "พบพิกัด (ควรระวังความเป็นส่วนตัว)" : "ไม่พบพิกัด"],
                    ].map(([label, value]) => (
                      <div key={label} className="flex items-start justify-between gap-3 border-b border-border/60 pb-1.5 last:border-0 last:pb-0">
                        <dt className="shrink-0 text-muted">{label}</dt>
                        <dd className="min-w-0 truncate text-right font-medium text-ink" title={value}>
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-3 rounded-md border border-border bg-subtle px-2.5 py-2">
                    <div className="flex items-center gap-1.5">
                      <Fingerprint className="size-3 text-muted" aria-hidden="true" />
                      <p className="text-[9px] font-medium text-muted">SHA-256</p>
                    </div>
                    <p className="mt-1 break-all font-display text-[9px] leading-relaxed text-ink-soft">
                      {bundle.report.hash}
                    </p>
                    <CopyButton
                      text={bundle.report.hash}
                      label="คัดลอกแฮช"
                      variant="ghost"
                      size="xs"
                      className="mt-1"
                    />
                  </div>
                </Card>

                <Card className="p-4 sm:p-5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-primary" aria-hidden="true" />
                    <h2 className="text-[13.5px] font-bold text-ink">สัญญาณจากไฟล์</h2>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {bundle.report.signals.map((signal) => (
                      <li
                        key={signal.id}
                        className="flex items-start gap-2.5 rounded-lg border border-border bg-white p-2.5"
                      >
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
                          ) : (
                            <Info className="size-3" aria-hidden="true" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-ink">{signal.label}</p>
                          <p className="mt-0.5 text-[9.5px] leading-relaxed text-muted">{signal.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 rounded-md border border-blue-200/70 bg-secondary/50 p-2.5 text-[9px] leading-relaxed text-ink-soft">
                    {bundle.report.notes}
                  </p>
                </Card>
              </div>

              <div className="rounded-xl border border-unverified-border bg-unverified-bg/60 p-4">
                <p className="flex items-start gap-2 text-[10.5px] leading-relaxed text-unverified-strong">
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="font-semibold">สิ่งที่ผลนี้ไม่ได้บอก:</span>{" "}
                    ไม่ได้บอกว่าภาพถูกถ่ายที่ไหนหรือเมื่อไรจริง ไม่ได้ยืนยันว่าเหตุการณ์ในภาพเกิดขึ้น
                    และไม่ได้ตรวจการตัดต่อเชิงภาพ ควรใช้เครื่องมือค้นภาพย้อนกลับและตรวจต้นฉบับเพิ่มเติม
                  </span>
                </p>
              </div>

              <AnalysisDisclaimer compact />
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: Camera,
                title: "1 · อ่านไฟล์",
                text: "ขนาด มิติ ชนิดไฟล์ และ EXIF ที่มีอยู่ในภาพ — ไม่ใช้ AI เดาเนื้อหาภาพ",
              },
              {
                icon: Fingerprint,
                title: "2 · เทียบลายนิ้วมือ",
                text: "SHA-256 ช่วยบอกว่าไฟล์เดียวกันถูกส่งต่อหรือไม่ แต่ไม่ยืนยันความจริงของภาพ",
              },
              {
                icon: Search,
                title: "3 · ตามรอยต้นฉบับ",
                text: "ใช้เครื่องมือค้นภาพย้อนกลับภายนอกและตรวจวันที่/บริบทแรกที่ภาพปรากฏ",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-lg border border-border bg-white/70 p-3.5">
                <item.icon className="size-4 text-primary" aria-hidden="true" />
                <p className="mt-2 text-[11.5px] font-semibold text-ink">{item.title}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              <h2 className="text-[12.5px] font-bold text-ink">ขอบเขตของการตรวจภาพ</h2>
            </div>
            <ul className="mt-2.5 space-y-2 text-[10px] leading-relaxed text-muted">
              <li className="flex gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                อ่านเฉพาะ metadata ที่ฝังในไฟล์ แพลตฟอร์มโซเชียลมักลบข้อมูลนี้ออก
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                ไม่ได้ตรวจจับ deepfake หรือการตัดต่อระดับพิกเซล
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                การไม่มี EXIF ไม่ได้แปลว่าภาพปลอม และการมี EXIF ก็ไม่ได้แปลว่าภาพจริง
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                ไม่ส่งไฟล์ไปยังเซิร์ฟเวอร์หรือบริการค้นภาพใด ๆ — ถ้าเปิดค้นหลักฐาน
                ระบบจะส่งเฉพาะข้อความที่มากับภาพ
              </li>
            </ul>
            <LocalEngineNote className="mt-3 border-t border-border/70 pt-3" />
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[12.5px] font-bold text-ink">ภาพที่เคยตรวจ</h2>
              <Link href="/history" className="text-[10px] font-medium text-primary hover:underline">
                ทั้งหมด
              </Link>
            </div>
            {!hydrated ? (
              <div className="mt-2.5 space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : recentImages.length === 0 ? (
              <div className="mt-2.5 rounded-lg border border-dashed border-border px-3 py-5 text-center">
                <ImageIcon className="mx-auto size-4 text-muted-light" aria-hidden="true" />
                <p className="mt-2 text-[10.5px] font-medium text-ink">ยังไม่มีภาพในประวัติ</p>
                <p className="mt-0.5 text-[9px] leading-relaxed text-muted">
                  ผลการตรวจภาพจะแสดงที่นี่หลังบันทึก
                </p>
              </div>
            ) : (
              <ul className="mt-2 divide-y divide-border/70">
                {recentImages.map((scan) => (
                  <li key={scan.id}>
                    <Link
                      href={`/truth-card?id=${encodeURIComponent(String(scan.id ?? ""))}`}
                      className="group flex items-start gap-2 rounded-md py-2.5 transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <VerdictBadge verdict={scan.verdict} showIcon={false} className="mt-0.5 px-1.5 py-0 text-[8.5px]" />
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-[10.5px] font-medium leading-snug text-ink group-hover:text-primary">
                          {scan.image?.fileName ?? scan.claim}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-[9px] text-muted">
                          <TimeAgo date={scan.createdAt} />
                          <ChevronRight className="size-2.5" aria-hidden="true" />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2">
              <ExternalLink className="size-4 text-primary" aria-hidden="true" />
              <h2 className="text-[12.5px] font-bold text-ink">เครื่องมือภายนอกที่ควรใช้ต่อ</h2>
            </div>
            <p className="mt-1 text-[9.5px] leading-relaxed text-muted">
              TruthNOW ไม่ได้เชื่อมต่อเครื่องมือเหล่านี้ — เปิดในแท็บใหม่และตรวจด้วยตัวเอง
            </p>
            <ul className="mt-2.5 space-y-1.5">
              {EXTERNAL_TOOLS.map((tool) => (
                <li key={tool.name}>
                  <a
                    href={tool.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex items-start gap-2 rounded-md border border-border bg-white p-2.5 transition-colors hover:border-blue-200 hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10.5px] font-semibold text-ink group-hover:text-primary">
                        {tool.name}
                      </span>
                      <span className="mt-0.5 block text-[9px] leading-relaxed text-muted">{tool.detail}</span>
                    </span>
                    <ArrowUpRight className="mt-0.5 size-3 shrink-0 text-muted-light" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-primary" aria-hidden="true" />
              <h2 className="text-[12.5px] font-bold text-ink">ก่อนแชร์ภาพ</h2>
            </div>
            <ol className="mt-2.5 space-y-2 text-[10px] leading-relaxed text-muted">
              {[
                "ขอไฟล์ต้นฉบับจากผู้โพสต์ หรือเปิดโพสต์แรกสุดที่พบ",
                "ตรวจว่าภาพเดียวกันเคยปรากฏในบริบทอื่นมาก่อนหรือไม่",
                "เทียบวันที่ สภาพอากาศ สถานที่ และรายละเอียดที่เห็นในภาพ",
                "ถ้ายังยืนยันไม่ได้ ให้ระบุว่า “ยังตรวจสอบไม่ได้” ไม่ใช่ “จริง”",
              ].map((text, index) => (
                <li key={text} className="flex gap-2">
                  <span className="num shrink-0 text-[9px] font-semibold text-muted-light">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {text}
                </li>
              ))}
            </ol>
          </Card>
        </aside>
      </div>
    </PageContainer>
  );
}
