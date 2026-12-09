"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Circle,
  Globe2,
  Link2,
  LoaderCircle,
  LockKeyhole,
  Minus,
  Plus,
  ScanSearch,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { Badge } from "@/components/ui/badge";
import { ANALYSIS_STAGES, analyzeClaim, classifySource } from "@/lib/analysis";
import { applyEvidence, requestEvidence } from "@/lib/evidence";
import { createScanRecord } from "@/lib/scan";
import { useApp } from "@/lib/store";
import { MAX_TEXT_LENGTH } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { SAMPLE_CLAIMS } from "@/data/demo";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Mode = "text" | "url";

interface ScanComposerProps {
  initialText?: string;
  compact?: boolean;
  className?: string;
  samples?: boolean;
}

export function ScanComposer({
  initialText = "",
  compact = false,
  className,
  samples = true,
}: ScanComposerProps) {
  const router = useRouter();
  const { addScan, settings } = useApp();
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState(initialText);
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [extraLinks, setExtraLinks] = useState<string[]>([""]);
  const [showSources, setShowSources] = useState(false);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [evidenceReady, setEvidenceReady] = useState<boolean | null>(null);
  const timers = useRef<number[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const runIdRef = useRef(0);

  const totalDuration = ANALYSIS_STAGES.reduce((sum, item) => sum + item.duration, 0);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "true") {
      setEvidenceReady(false);
      return;
    }
    let active = true;
    fetch("/api/evidence", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { configured?: boolean }) => {
        if (active) setEvidenceReady(Boolean(data.configured));
      })
      .catch(() => {
        if (active) setEvidenceReady(false);
      });
    return () => {
      active = false;
      timers.current.forEach((timer) => window.clearTimeout(timer));
      abortRef.current?.abort();
    };
  }, []);

  function clearTimers() {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }

  function cancel() {
    runIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    clearTimers();
    setRunning(false);
    setStage(0);
    setProgress(0);
    toast("ยกเลิกการวิเคราะห์แล้ว");
  }

  function validate(): { input: string; links: string[]; type: Mode } | null {
    setError("");
    if (mode === "url") {
      if (!url.trim()) {
        setError("กรุณาใส่ลิงก์ที่ต้องการตรวจ");
        return null;
      }
      const parsed = classifySource(url.trim());
      if (!parsed) {
        setError("ลิงก์ไม่ถูกต้อง — ตรวจว่าเริ่มด้วย https:// และมีชื่อโดเมน");
        return null;
      }
      if (caption.trim().length < 3) {
        setError("เพิ่มคำอธิบายหรือข้อความที่มากับลิงก์ เพื่อให้วิเคราะห์ได้");
        return null;
      }
      return {
        input: `${caption.trim()}\n${parsed.url}`,
        links: [parsed.url, ...extraLinks],
        type: "url",
      };
    }
    const trimmed = text.trim();
    if (!trimmed) {
      setError("วางข้อความหรือเลือกตัวอย่างก่อนวิเคราะห์");
      return null;
    }
    if (trimmed.length < 3) {
      setError("ข้อความสั้นเกินไป กรุณาเพิ่มบริบท");
      return null;
    }
    if (trimmed.length > MAX_TEXT_LENGTH) {
      setError(`ข้อความยาวเกิน ${MAX_TEXT_LENGTH} ตัวอักษร`);
      return null;
    }
    return { input: trimmed, links: extraLinks, type: "text" };
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (running) return;
    const valid = validate();
    if (!valid) return;

    const { input, links, type } = valid;

    let base: ReturnType<typeof analyzeClaim>;
    try {
      base = analyzeClaim(input, {
        sensitivity: settings.sensitivity,
        disabledRules: settings.disabledRules,
        links,
      });
    } catch {
      setError("เกิดข้อผิดพลาดระหว่างวิเคราะห์ข้อความ กรุณาลองอีกครั้ง");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const shouldLookup =
      settings.evidenceLookup && base.verdict !== "insufficient";
    const evidencePromise = shouldLookup
      ? requestEvidence(base.claim, { signal: controller.signal })
      : Promise.resolve(null);

    clearTimers();
    setRunning(true);
    setStage(0);
    setProgress(7);

    let elapsed = 0;
    ANALYSIS_STAGES.forEach((item, index) => {
      elapsed += item.duration;
      const timer = window.setTimeout(() => {
        setStage(Math.min(index + 1, ANALYSIS_STAGES.length - 1));
        setProgress(Math.min(94, 7 + Math.round((elapsed / totalDuration) * 87)));
      }, elapsed);
      timers.current.push(timer);
    });

    const completeTimer = window.setTimeout(async () => {
      setProgress(94);
      let evidence = null;
      try {
        evidence = await evidencePromise;
      } catch {
        evidence = null;
      }
      if (runId !== runIdRef.current) return;

      setStage(ANALYSIS_STAGES.length);
      setProgress(100);
      try {
        const result = applyEvidence(base, evidence, settings.evidenceSourceMode);
        const record = createScanRecord({ type, input, result });
        const saved = addScan(record);
        const evidenceNote =
          evidence?.status === "found"
            ? ` · พบหลักฐานภายนอก ${evidence.items.length} รายการ`
            : evidence?.status === "none"
              ? " · ไม่พบในฐานข้อมูล Fact Check"
              : evidence?.status === "unconfigured"
                ? " · ยังไม่ได้เชื่อมต่อฐานข้อมูล Fact Check"
                : evidence?.status === "error"
                  ? " · ค้นหลักฐานภายนอกไม่สำเร็จ"
                  : "";
        toast.success(
          saved
            ? "วิเคราะห์เสร็จและบันทึกในเครื่องแล้ว"
            : "วิเคราะห์เสร็จ — ผลนี้จะไม่ถูกบันทึกในประวัติ",
          {
            description: `กำลังเปิด Truth Card พร้อมคำอธิบายทุกสัญญาณ${evidenceNote}`,
          },
        );
        const timer = window.setTimeout(() => {
          router.push(`/truth-card?id=${encodeURIComponent(String(record.id ?? ""))}`);
        }, 380);
        timers.current.push(timer);
      } catch {
        setRunning(false);
        setStage(0);
        setProgress(0);
        setError("เกิดข้อผิดพลาดระหว่างสร้างผลลัพธ์ กรุณาลองอีกครั้ง");
      }
    }, totalDuration + 160);
    timers.current.push(completeTimer);
  }

  const charCount = mode === "text" ? text.length : caption.length;
  const activeSamples = compact
    ? SAMPLE_CLAIMS.filter((sample) =>
        ["health-miracle", "flood-rumor", "official-notice"].includes(sample.id),
      )
    : SAMPLE_CLAIMS;

  return (
    <div className={cn("relative", className)}>
      <form
        onSubmit={handleSubmit}
        aria-busy={running}
        className={cn(
          "relative overflow-hidden rounded-xl border border-border bg-white shadow-card",
          running && "pointer-events-none opacity-60",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 sm:px-5">
          <Segmented
            value={mode}
            onChange={setMode}
            ariaLabel="โหมดป้อนข้อมูล"
            className="h-9 border-0"
            options={[
              { value: "text", label: "ข้อความ" },
              { value: "url", label: "ลิงก์ข่าว" },
            ]}
          />
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[10px] text-muted sm:inline-flex">
              {settings.evidenceLookup ? (
                <Globe2 className="size-3 text-primary" aria-hidden="true" />
              ) : (
                <LockKeyhole className="size-3 text-verified" aria-hidden="true" />
              )}
              {settings.evidenceLookup
                ? evidenceReady === null
                  ? "วิเคราะห์ในเครื่อง · กำลังตรวจฐานข้อมูล"
                  : evidenceReady
                    ? "วิเคราะห์ในเครื่อง + ค้นหลักฐาน"
                    : "วิเคราะห์ในเครื่อง · ยังไม่เชื่อมฐานข้อมูล"
                : "ประมวลผลในเครื่องเท่านั้น"}
            </span>
            {mode === "text" && (
              <span
                className={cn(
                  "num text-[10.5px] tabular-nums",
                  charCount > MAX_TEXT_LENGTH * 0.9 ? "text-unverified-strong" : "text-muted-light",
                )}
              >
                {charCount}/{MAX_TEXT_LENGTH}
              </span>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          {mode === "text" ? (
            <div>
              <Label htmlFor="scan-text" className="sr-only">
                ข้อความหรือคำกล่าวอ้างที่ต้องการตรวจ
              </Label>
              <Textarea
                id="scan-text"
                value={text}
                onChange={(event) => {
                  setText(event.target.value.slice(0, MAX_TEXT_LENGTH));
                  if (error) setError("");
                }}
                maxLength={MAX_TEXT_LENGTH}
                placeholder="วางข้อความที่ต้องการตรวจ เช่น ข้อความที่ส่งต่อในแชท โพสต์โซเชียล หรือคำกล่าวอ้างที่ต้องการตรวจ…"
                className={cn(
                  "min-h-[142px] resize-none border-0 bg-transparent px-0 py-0 text-[14px] shadow-none focus-visible:ring-0",
                  compact && "min-h-[104px]",
                )}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "scan-error" : undefined}
              />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="scan-url">ลิงก์ที่ต้องการตรวจ</Label>
                <div className="relative">
                  <Link2
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-light"
                    aria-hidden="true"
                  />
                  <Input
                    id="scan-url"
                    type="url"
                    value={url}
                    onChange={(event) => {
                      setUrl(event.target.value);
                      if (error) setError("");
                    }}
                    placeholder="https://example.com/article"
                    className="pl-9"
                    aria-invalid={Boolean(error)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="scan-caption">ข้อความที่มากับลิงก์</Label>
                <Textarea
                  id="scan-caption"
                  value={caption}
                  onChange={(event) => {
                    setCaption(event.target.value.slice(0, MAX_TEXT_LENGTH));
                    if (error) setError("");
                  }}
                  maxLength={MAX_TEXT_LENGTH}
                  placeholder="คัดลอกข้อความหรือแคปชันที่มาพร้อมลิงก์ เพื่อให้ระบบวิเคราะห์คำกล่าวอ้างได้…"
                  className="min-h-[96px]"
                />
                <p className="text-[10.5px] leading-relaxed text-muted">
                  ระบบไม่ดึงเนื้อหาในเว็บไซต์โดยอัตโนมัติ — วิเคราะห์จากข้อความและตรวจชั้นของโดเมน
                  และอาจส่งเฉพาะข้อกล่าวอ้างไปยัง Fact Check API หากเปิดใช้และเชื่อมต่อแล้ว
                </p>
              </div>
            </div>
          )}

          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowSources((state) => !state)}
              aria-expanded={showSources}
              className="inline-flex items-center gap-1.5 rounded text-[11.5px] font-medium text-primary transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {showSources ? <Minus className="size-3.5" /> : <Plus className="size-3.5" />}
              เพิ่มแหล่งอ้างอิงประกอบ (ไม่บังคับ)
            </button>
            {showSources && (
              <div className="mt-3 space-y-2 rounded-lg border border-border bg-subtle p-3">
                <p className="text-[10.5px] leading-relaxed text-muted">
                  ลิงก์จะถูกใช้ตรวจชั้นโดเมนเท่านั้น ระบบไม่เปิดอ่านหน้าปลายทางและไม่รับรองเนื้อหา
                </p>
                {extraLinks.map((link, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={link}
                      onChange={(event) =>
                        setExtraLinks((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index ? event.target.value : item,
                          ),
                        )
                      }
                      placeholder="https://หน่วยงาน.go.th/ประกาศ"
                      aria-label={`แหล่งอ้างอิงที่ ${index + 1}`}
                      className="h-9 bg-white text-[12px]"
                    />
                    {extraLinks.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() =>
                          setExtraLinks((current) => current.filter((_, i) => i !== index))
                        }
                        aria-label={`ลบแหล่งอ้างอิงที่ ${index + 1}`}
                      >
                        <X />
                      </Button>
                    )}
                  </div>
                ))}
                {extraLinks.length < 3 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setExtraLinks((current) => [...current, ""])}
                  >
                    <Plus /> เพิ่มอีกหนึ่งลิงก์
                  </Button>
                )}
              </div>
            )}
          </div>

          {error && (
            <p
              id="scan-error"
              role="alert"
              className="mt-3 flex items-start gap-1.5 rounded-md border border-misleading-border bg-misleading-bg px-2.5 py-2 text-[11.5px] leading-relaxed text-misleading-strong"
            >
              <X className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-subtle/70 px-4 py-3 sm:px-5">
          <div className="hidden text-[10.5px] text-muted sm:block">
            <p>
              วิเคราะห์ด้วยกติกา {settings.disabledRules.length === 0 ? "ทั้งหมด" : "ที่เปิดใช้"} ·{" "}
              ระดับความไว {settings.sensitivity === "balanced" ? "สมดุล" : settings.sensitivity === "strict" ? "เข้มงวด" : "ผ่อนคลาย"}
            </p>
            <p className="mt-0.5 text-[9.5px] text-muted-light">
              {settings.evidenceLookup
                ? "ส่งเฉพาะข้อความข้อกล่าวอ้างไปยัง Fact Check API เมื่อเชื่อมต่อแล้ว — ไม่ส่งประวัติหรือไฟล์ภาพ"
                : "โหมดในเครื่อง: ไม่ส่งข้อความออกจากเบราว์เซอร์"}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {(text || caption || url) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setText("");
                  setCaption("");
                  setUrl("");
                  setError("");
                }}
              >
                ล้าง
              </Button>
            )}
            <Button type="submit" size={compact ? "default" : "lg"} disabled={running}>
              <ScanSearch aria-hidden="true" />
              {compact ? "สแกน" : "วิเคราะห์ข้อกล่าวอ้าง"}
              <ArrowRight className="opacity-70" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </form>

      {running && (
        <AnalysisProgress
          stage={stage}
          progress={progress}
          onCancel={cancel}
          className="mt-3"
        />
      )}

      {samples && !running && (
        <div className="mt-4">
          <div className="mb-2 flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
            <p className="text-[11px] font-medium text-muted">ลองข้อความตัวอย่าง</p>
            <Badge variant="unverified" className="px-1.5 py-0 text-[9px]">
              ตัวอย่าง
            </Badge>
          </div>
          <div className="scrollbar-slim flex gap-2 overflow-x-auto pb-1">
            {activeSamples.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setMode("text");
                  setText(sample.text);
                  setError("");
                }}
                className="group shrink-0 rounded-full border border-border bg-white px-3 py-1.5 text-left text-[11px] font-medium text-ink-soft transition-colors hover:border-blue-200 hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {sample.label}
                <span className="ml-1.5 text-muted-light transition-colors group-hover:text-primary/70">
                  {sample.text.length} ตัวอักษร
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AnalysisProgress({
  stage,
  progress,
  onCancel,
  className,
}: {
  stage: number;
  progress: number;
  onCancel: () => void;
  className?: string;
}) {
  const done = stage >= ANALYSIS_STAGES.length;
  const current = ANALYSIS_STAGES[Math.min(stage, ANALYSIS_STAGES.length - 1)];
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-blue-200 bg-white shadow-card",
        className,
      )}
      role="status"
      aria-live="polite"
      aria-label={`กำลังวิเคราะห์: ${done ? "เสร็จสิ้น" : current.label}`}
    >
      <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="relative grid size-8 place-items-center rounded-lg bg-secondary text-primary">
            {done ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            )}
          </span>
          <div>
            <p className="text-[12.5px] font-semibold text-ink">
              {done ? "วิเคราะห์เสร็จสิ้น — กำลังเปิด Truth Card" : "กำลังวิเคราะห์ข้อกล่าวอ้าง"}
            </p>
            <p className="text-[10.5px] text-muted">
              {done
                ? "ผลรวมจากกติกาในเครื่องและหลักฐานภายนอก (ถ้ามี)"
                : `${current.label} · ${
                    current.local
                      ? "ประมวลผลในเครื่อง"
                      : "เรียก Fact Check API เฉพาะเมื่อตั้งค่าและเปิดใช้"
                  }`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="num text-[11px] font-medium tabular-nums text-primary">{progress}%</span>
          {!done && (
            <Button type="button" variant="ghost" size="xs" onClick={onCancel}>
              <X /> ยกเลิก
            </Button>
          )}
        </div>
        <span className="absolute inset-x-0 bottom-0 h-px overflow-hidden">
          <span className="block h-full w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-primary to-transparent" />
        </span>
      </div>
      <div className="p-4">
        <Progress
          value={progress}
          aria-label="ความคืบหน้าการวิเคราะห์"
          aria-valuetext={`${progress} เปอร์เซ็นต์`}
          className="h-1.5"
        />
        <ol className="mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
          {ANALYSIS_STAGES.map((item, index) => {
            const isDone = index < stage;
            const isCurrent = index === stage && !done;
            return (
              <li
                key={item.id}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10.5px]",
                  isDone
                    ? "text-verified-strong"
                    : isCurrent
                      ? "bg-secondary text-primary"
                      : "text-muted-light",
                )}
              >
                {isDone ? (
                  <Check className="size-3 shrink-0" aria-hidden="true" />
                ) : isCurrent ? (
                  <LoaderCircle className="size-3 shrink-0 animate-spin" aria-hidden="true" />
                ) : (
                  <Circle className="size-2.5 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{item.label}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
