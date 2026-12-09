"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  BellRing,
  Database,
  Download,
  Gauge,
  HardDrive,
  History,
  Info,
  KeyRound,
  Layers3,
  LockKeyhole,
  RefreshCw,
  RotateCcw,
  ScanLine,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { PageContainer, PageHeader, SectionHeading } from "@/components/page";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
import { StatusLegend } from "@/components/shared";
import { TimeAgo } from "@/components/time-ago";
import { useApp } from "@/lib/store";
import {
  ENGINE_VERSION,
  MAX_HISTORY_HARD_LIMIT,
  SENSITIVITY,
} from "@/lib/constants";
import { RULE_META } from "@/lib/analysis";
import { sourceModeLabel } from "@/lib/publishers";
import { formatBytes, storageBytes, downloadJSON } from "@/lib/storage";
import type { AuditEntry, EvidenceSourceMode, Sensitivity } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const TONE_STYLES: Record<AuditEntry["tone"], string> = {
  neutral: "bg-subtle text-muted",
  positive: "bg-verified-bg text-verified-strong",
  warning: "bg-misleading-bg text-misleading-strong",
};

type ConfirmKind = "history" | "audit" | "everything" | null;

export function AdminView() {
  const {
    hydrated,
    scans,
    settings,
    audit,
    updateSettings,
    toggleRule,
    resetSettings,
    clearScans,
    clearAudit,
    clearEverything,
  } = useApp();

  const [bytes, setBytes] = useState(0);
  const [confirm, setConfirm] = useState<ConfirmKind>(null);
  const [evidenceStatus, setEvidenceStatus] = useState<
    { configured: boolean; providerLabel: string } | null
  >(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "true") {
      setEvidenceStatus({
        configured: false,
        providerLabel: "Google Fact Check Tools API (ใช้ได้บนเซิร์ฟเวอร์เท่านั้น)",
      });
      return;
    }
    let active = true;
    fetch("/api/evidence", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { configured?: boolean; providerLabel?: string }) => {
        if (!active) return;
        setEvidenceStatus({
          configured: Boolean(data.configured),
          providerLabel: data.providerLabel ?? "Google Fact Check Tools API",
        });
      })
      .catch(() => {
        if (active) setEvidenceStatus(null);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setBytes(storageBytes());
  }, [hydrated, scans, settings, audit]);

  const enabledRules = RULE_META.length - settings.disabledRules.length;
  const riskRules = useMemo(
    () => RULE_META.filter((rule) => rule.direction === "risk"),
    [],
  );
  const provenanceRules = useMemo(
    () => RULE_META.filter((rule) => rule.direction === "support"),
    [],
  );

  function exportAll() {
    downloadJSON(`truthnow-backup-${new Date().toISOString().slice(0, 10)}.json`, {
      exportedAt: new Date().toISOString(),
      disclaimer:
        "ไฟล์สำรองข้อมูลในเบราว์เซอร์นี้ ผลวิเคราะห์ไม่ได้ผ่านการตรวจโดยมนุษย์และไม่ใช่การตัดสินข้อเท็จจริง",
      settings,
      history: scans,
      audit,
    });
    toast.success("ส่งออกข้อมูลในเครื่องแล้ว");
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Workspace controls"
        title="จัดการระบบและกติกา"
        description="ปรับความไวของเอนจิน จัดการกติกาที่อธิบายได้ และดูแลข้อมูลในเครื่อง — การตั้งค่าทั้งหมดมีผลเฉพาะเบราว์เซอร์นี้ ไม่มีบัญชีหรือสิทธิ์ระดับเซิร์ฟเวอร์"
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/history">
                <History aria-hidden="true" /> ประวัติการตรวจ
              </Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                resetSettings();
                toast.success("คืนค่าการตั้งค่าเริ่มต้นแล้ว");
              }}
            >
              <RotateCcw aria-hidden="true" /> คืนค่าเริ่มต้น
            </Button>
          </>
        }
      />

      <div className="mb-5 grid gap-2 rounded-xl border border-blue-200/70 bg-secondary/40 p-3 text-[10.5px] text-ink-soft sm:grid-cols-3">
        <span className="inline-flex items-center gap-1.5">
          <LockKeyhole className="size-3.5 text-verified" aria-hidden="true" />
          ไม่มีระบบล็อกอิน — หน้านี้ไม่ได้ยืนยันตัวตน
        </span>
        <span className="inline-flex items-center gap-1.5">
          <HardDrive className="size-3.5 text-primary" aria-hidden="true" />
          ตั้งค่าและประวัติอยู่ใน localStorage ของแท็บนี้
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
          การตั้งค่ามีผลกับการสแกนครั้งใหม่เท่านั้น
        </span>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          {/* Engine settings */}
          <Card className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 place-items-center rounded-lg bg-secondary text-primary">
                  <Gauge className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-[14px] font-bold text-ink">ความไวของเอนจิน</h2>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
                    เกณฑ์คะแนนที่ใช้ตัดสินว่า “ชวนเข้าใจผิด” — ไม่ใช่ความน่าจะเป็นของความจริง
                  </p>
                </div>
              </div>
              <Badge variant="neutral" className="shrink-0 gap-1 px-2 py-0.5 text-[9px]">
                <Sparkles className="size-2.5" aria-hidden="true" /> {ENGINE_VERSION}
              </Badge>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="ระดับความไวของเอนจิน">
              {(Object.keys(SENSITIVITY) as Sensitivity[]).map((level) => {
                const meta = SENSITIVITY[level];
                const active = settings.sensitivity === level;
                return (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      updateSettings({ sensitivity: level });
                      toast.success(`ตั้งความไวเป็น “${meta.label}” แล้ว`, {
                        description: "มีผลกับการสแกนครั้งถัดไป",
                      });
                    }}
                    className={cn(
                      "rounded-lg border p-3 text-left transition-[border-color,background-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "border-blue-300 bg-secondary/70 shadow-xs"
                        : "border-border bg-white hover:border-blue-200 hover:bg-subtle/60",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-ink">{meta.label}</span>
                      <span
                        className={cn(
                          "grid size-4 place-items-center rounded-full border",
                          active ? "border-primary bg-primary text-white" : "border-border-strong bg-white",
                        )}
                        aria-hidden="true"
                      >
                        {active && <BadgeCheck className="size-2.5" />}
                      </span>
                    </span>
                    <span className="num mt-1 block text-[10px] text-primary">
                      เกณฑ์ ≥ {meta.threshold}/100
                    </span>
                    <span className="mt-1 block text-[9.5px] leading-relaxed text-muted">
                      {meta.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Settings2 className="size-4 text-primary" aria-hidden="true" />
              <h2 className="text-[14px] font-bold text-ink">การจัดเก็บและข้อมูลตัวอย่าง</h2>
            </div>

            <div className="mt-3 divide-y divide-border/70">
              <div className="flex items-start justify-between gap-4 py-3 first:pt-0">
                <div>
                  <p className="text-[12px] font-semibold text-ink">บันทึกประวัติการตรวจ</p>
                  <p className="mt-0.5 max-w-lg text-[10px] leading-relaxed text-muted">
                    ถ้าปิด ผลใหม่จะแสดงได้ชั่วคราวในแท็บนี้แต่ไม่ถูกบันทึกลง localStorage
                    — ช่วยให้ลองเครื่องมือโดยไม่ทิ้งร่องรอย
                  </p>
                </div>
                <Switch
                  checked={settings.saveHistory}
                  onCheckedChange={(checked) => {
                    updateSettings({ saveHistory: checked });
                    toast.success(
                      checked ? "เปิดการบันทึกประวัติแล้ว" : "ปิดการบันทึกประวัติแล้ว",
                      { description: "มีผลกับการสแกนครั้งถัดไป" },
                    );
                  }}
                  aria-label="บันทึกประวัติการตรวจ"
                />
              </div>

              <div className="flex flex-wrap items-start justify-between gap-4 py-3">
                <div>
                  <p className="text-[12px] font-semibold text-ink">จำนวนประวัติสูงสุด</p>
                  <p className="mt-0.5 max-w-lg text-[10px] leading-relaxed text-muted">
                    จำกัดจำนวนรายการเพื่อไม่ให้ localStorage เต็ม สูงสุด {MAX_HISTORY_HARD_LIMIT} รายการ
                    — รายการเก่าที่สุดจะถูกตัดออกเมื่อเกิน
                  </p>
                </div>
                <Select
                  value={String(settings.maxHistory)}
                  onValueChange={(value) => {
                    updateSettings({ maxHistory: Number(value) });
                    toast.success(`ตั้งจำนวนประวัติสูงสุดเป็น ${value} รายการ`);
                  }}
                >
                  <SelectTrigger className="h-9 w-[132px] text-[11.5px]" aria-label="จำนวนประวัติสูงสุด">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[25, 50, 100, 150, MAX_HISTORY_HARD_LIMIT].map((value) => (
                      <SelectItem key={value} value={String(value)}>
                        {value} รายการ
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="text-[12px] font-semibold text-ink">ค้นหลักฐาน Fact Check</p>
                  <p className="mt-0.5 max-w-lg text-[10px] leading-relaxed text-muted">
                    ส่งเฉพาะข้อความข้อกล่าวอ้างไปยัง Fact Check API เพื่อพบบทความที่เกี่ยวข้อง
                    — ไม่ส่งประวัติหรือไฟล์ภาพออกไป
                  </p>
                </div>
                <Switch
                  checked={settings.evidenceLookup}
                  onCheckedChange={(checked) => {
                    updateSettings({ evidenceLookup: checked });
                    toast.success(
                      checked ? "เปิดการค้นหลักฐาน Fact Check แล้ว" : "ปิดการค้นหลักฐาน Fact Check แล้ว",
                      {
                        description: checked
                          ? "จะส่งเฉพาะข้อกล่าวอ้าง ไม่ส่งประวัติหรือไฟล์ภาพ"
                          : "ระบบจะวิเคราะห์เฉพาะในเครื่อง",
                      },
                    );
                  }}
                  aria-label="ค้นหลักฐาน Fact Check"
                />
              </div>

              <div className="flex flex-wrap items-start justify-between gap-4 py-3">
                <div>
                  <p className="text-[12px] font-semibold text-ink">ลำดับความสำคัญของแหล่งข่าว</p>
                  <p className="mt-0.5 max-w-lg text-[10px] leading-relaxed text-muted">
                    จัดลำดับบทความที่ค้นพบ โดยยก Thai PBS, ไทยรัฐทีวี, NBT/กรมประชาสัมพันธ์
                    และศูนย์ต่อต้านข่าวปลอมขึ้นก่อนเมื่อความใกล้เคียงพอ ๆ กัน
                    — ไม่ได้เปลี่ยนคำตัดสินของผู้เผยแพร่ และไม่ได้ทำให้ข้อความ “จริง” ขึ้นมา
                  </p>
                </div>
                <Select
                  value={settings.evidenceSourceMode}
                  onValueChange={(value) => {
                    const mode = value as EvidenceSourceMode;
                    updateSettings({ evidenceSourceMode: mode });
                    toast.success(`ตั้งลำดับแหล่งข่าวเป็น “${sourceModeLabel(mode)}”`);
                  }}
                >
                  <SelectTrigger
                    className="h-9 w-[188px] text-[11.5px]"
                    aria-label="ลำดับความสำคัญของแหล่งข่าว"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="thai-first">สื่อไทยก่อน</SelectItem>
                    <SelectItem value="thai-only">เฉพาะสื่อไทยที่จัดชั้น</SelectItem>
                    <SelectItem value="all">ทุกแหล่งตามความใกล้เคียง</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-start justify-between gap-4 py-3 last:pb-0">
                <div>
                  <p className="text-[12px] font-semibold text-ink">แสดงข้อมูลตัวอย่างสำหรับสาธิต</p>
                  <p className="mt-0.5 max-w-lg text-[10px] leading-relaxed text-muted">
                    ควบคุมกราฟ แผนที่ และรายการตัวอย่างบนแดชบอร์ด/แนวโน้ม/แผนที่
                    ข้อมูลตัวอย่างติดป้ายทุกจุดและไม่ถูกนับรวมกับประวัติของคุณ
                  </p>
                </div>
                <Switch
                  checked={settings.showDemoData}
                  onCheckedChange={(checked) => {
                    updateSettings({ showDemoData: checked });
                    toast.success(
                      checked ? "เปิดข้อมูลตัวอย่างแล้ว" : "ปิดข้อมูลตัวอย่างแล้ว",
                      { description: "เปลี่ยนได้ทุกเมื่อ และไม่กระทบประวัติจริง" },
                    );
                  }}
                  aria-label="แสดงข้อมูลตัวอย่างสำหรับสาธิต"
                />
              </div>
            </div>
          </Card>

          {/* Rules */}
          <Card className="p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 place-items-center rounded-lg bg-secondary text-primary">
                  <SlidersHorizontal className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-[14px] font-bold text-ink">กติกาการวิเคราะห์</h2>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
                    เปิด/ปิดกติกาที่ใช้คำนวณคะแนน ทุกกติกามีคำอธิบายและน้ำหนักที่ตรวจสอบได้
                  </p>
                </div>
              </div>
              <Badge variant={enabledRules === RULE_META.length ? "verified" : "unverified"} className="shrink-0 text-[9px]">
                เปิด {enabledRules}/{RULE_META.length}
              </Badge>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="xs"
                onClick={() => {
                  updateSettings({ disabledRules: [] });
                  toast.success("เปิดทุกกติกาแล้ว");
                }}
                disabled={enabledRules === RULE_META.length}
              >
                เปิดทั้งหมด
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => {
                  updateSettings({ disabledRules: RULE_META.map((rule) => rule.id) });
                  toast.warning("ปิดทุกกติกาแล้ว — ผลจะมาจากฐานคะแนนเท่านั้น", {
                    description: "เหมาะสำหรับการทดลอง ไม่ใช่การใช้งานจริง",
                  });
                }}
                disabled={enabledRules === 0}
              >
                ปิดทั้งหมด
              </Button>
            </div>

            {[
              {
                title: "สัญญาณชี้นำ",
                subtitle: "เพิ่มน้ำหนักความเสี่ยงเมื่อพบรูปแบบภาษา",
                rules: riskRules,
                tone: "misleading" as const,
              },
              {
                title: "สัญญาณสนับสนุนและที่มา",
                subtitle: "ลดความเสี่ยงเมื่อพบหลักฐานประกอบที่ตรวจได้",
                rules: provenanceRules,
                tone: "verified" as const,
              },
            ].map((group) => (
              <div key={group.title} className="mt-4">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      group.tone === "misleading" ? "bg-misleading" : "bg-verified",
                    )}
                    aria-hidden="true"
                  />
                  <h3 className="text-[11.5px] font-semibold text-ink">{group.title}</h3>
                  <span className="text-[9.5px] text-muted-light">{group.subtitle}</span>
                </div>
                <ul className="mt-2 divide-y divide-border/70 rounded-lg border border-border">
                  {group.rules.map((rule) => {
                    const enabled = !settings.disabledRules.includes(rule.id);
                    return (
                      <li
                        key={rule.id}
                        className={cn(
                          "flex items-start justify-between gap-4 px-3 py-2.5 transition-colors",
                          !enabled && "bg-subtle/50",
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className={cn("text-[11px] font-semibold", enabled ? "text-ink" : "text-muted")}>
                              {rule.label}
                            </p>
                            <span
                              className={cn(
                                "num rounded px-1 py-px text-[8.5px] font-semibold",
                                rule.direction === "risk"
                                  ? "bg-misleading-bg text-misleading-strong"
                                  : "bg-verified-bg text-verified-strong",
                              )}
                            >
                              {rule.direction === "risk" ? "+" : "−"}
                              {rule.weight}
                            </span>
                            <span className="font-display text-[8px] uppercase tracking-[0.08em] text-muted-light">
                              {rule.id}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[9.5px] leading-relaxed text-muted">
                            {rule.description}
                          </p>
                        </div>
                        <Switch
                          checked={enabled}
                          onCheckedChange={() => toggleRule(rule.id)}
                          aria-label={`${enabled ? "ปิด" : "เปิด"}กติกา ${rule.label}`}
                          className="mt-0.5 shrink-0"
                        />
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            <p className="mt-3 flex items-start gap-1.5 rounded-md border border-blue-200/70 bg-secondary/50 p-2.5 text-[9.5px] leading-relaxed text-ink-soft">
              <Info className="mt-0.5 size-3 shrink-0 text-primary" aria-hidden="true" />
              การปิดกติกาอาจทำให้ผลไม่สะท้อนข้อจำกัดจริง ระบบยังคงแสดงว่ากติกาใดถูกปิดใน Truth Card
              และการเปลี่ยนกติกาจะมีผลกับการสแกนครั้งใหม่เท่านั้น
            </p>
          </Card>
        </div>

        {/* Aside: data & audit */}
        <aside className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <Database className="size-4 text-primary" aria-hidden="true" />
              <h2 className="text-[12.5px] font-bold text-ink">ข้อมูลในเบราว์เซอร์นี้</h2>
            </div>
            <dl className="mt-3 space-y-2 text-[10.5px]">
              <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-1.5">
                <dt className="text-muted">ผลการตรวจ</dt>
                <dd className="num font-semibold text-ink">{hydrated ? scans.length : "—"} รายการ</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-1.5">
                <dt className="text-muted">กิจกรรมในบันทึก</dt>
                <dd className="num font-semibold text-ink">{hydrated ? audit.length : "—"} รายการ</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-1.5">
                <dt className="text-muted">ขนาดข้อมูลโดยประมาณ</dt>
                <dd className="num font-semibold text-ink">{formatBytes(bytes)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">คีย์ที่ใช้</dt>
                <dd className="font-display text-[9px] text-muted">truthnow.phase2.*</dd>
              </div>
            </dl>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <Button variant="outline" size="xs" onClick={exportAll}>
                <Download aria-hidden="true" /> สำรอง JSON
              </Button>
              <Button variant="ghost" size="xs" onClick={() => setBytes(storageBytes())}>
                <RefreshCw aria-hidden="true" /> รีเฟรช
              </Button>
            </div>
            <p className="mt-2 text-[9px] leading-relaxed text-muted-light">
              ขนาดนับจากทุกคีย์ใน localStorage ของโดเมนนี้ ไม่ใช่เฉพาะข้อมูล TruthNOW
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2">
              <TriangleAlert className="size-4 text-misleading" aria-hidden="true" />
              <h2 className="text-[12.5px] font-bold text-ink">ลบข้อมูล</h2>
            </div>
            <p className="mt-1 text-[9.5px] leading-relaxed text-muted">
              การลบไม่สามารถย้อนกลับได้ ควรสำรองข้อมูลก่อนถ้าต้องการเก็บไว้
            </p>
            <div className="mt-3 space-y-1.5">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => setConfirm("history")}
                disabled={scans.length === 0}
              >
                <Trash2 aria-hidden="true" /> ลบประวัติการตรวจ
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => setConfirm("audit")}
                disabled={audit.length === 0}
              >
                <BellRing aria-hidden="true" /> ล้างบันทึกกิจกรรม
              </Button>
              <Button
                variant="destructive-ghost"
                size="sm"
                className="w-full justify-start"
                onClick={() => setConfirm("everything")}
              >
                <RotateCcw aria-hidden="true" /> รีเซ็ตทุกอย่าง
              </Button>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Database className="size-4 text-primary" aria-hidden="true" />
                <h2 className="text-[12.5px] font-bold text-ink">ชั้นหลักฐานภายนอก</h2>
              </div>
              <Badge
                variant={
                  evidenceStatus === null
                    ? "neutral"
                    : evidenceStatus.configured
                      ? "verified"
                      : "unverified"
                }
                className="text-[9px]"
              >
                {evidenceStatus === null
                  ? "ตรวจไม่สำเร็จ"
                  : evidenceStatus.configured
                    ? "เชื่อมต่อแล้ว"
                    : "ยังไม่ตั้งค่า"}
              </Badge>
            </div>
            <p className="mt-1 text-[9.5px] leading-relaxed text-muted">
              {evidenceStatus?.providerLabel ?? "Google Fact Check Tools API"} — ใช้ค้นบทความ
              Fact Check จากข้อความข้อกล่าวอ้างเท่านั้น
            </p>
            <div className="mt-2.5 space-y-1.5 rounded-lg border border-border bg-subtle/60 px-2.5 py-2 text-[9.5px] leading-relaxed text-muted">
              <p>
                เปิด/ปิดได้ที่หัวข้อ “การจัดเก็บและข้อมูลตัวอย่าง” — เมื่อปิด
                ระบบจะไม่ส่งข้อความออกจากเบราว์เซอร์เลย
              </p>
              <p>
                คีย์ API อยู่ฝั่งเซิร์ฟเวอร์เท่านั้น ไม่ถูกส่งมาที่เบราว์เซอร์
              </p>
              {evidenceStatus && !evidenceStatus.configured && (
                <p className="text-unverified-strong">
                  ต้องตั้งค่า GOOGLE_FACTCHECK_API_KEY ใน environment ของ deployment
                  แล้วรีสตาร์ตเซิร์ฟเวอร์
                </p>
              )}
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-verified" aria-hidden="true" />
              <h2 className="text-[12.5px] font-bold text-ink">ขอบเขตของหน้านี้</h2>
            </div>
            <ul className="mt-2.5 space-y-2 text-[10px] leading-relaxed text-muted">
              <li className="flex gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                ไม่ใช่ระบบหลังบ้านขององค์กร และไม่ได้ควบคุมผู้ใช้รายอื่น
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                ไม่มีสิทธิ์ตามบทบาท (RBAC) หรือการยืนยันตัวตน — ใครที่เปิดเบราว์เซอร์นี้ก็เห็นข้อมูลชุดเดียวกัน
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                การตั้งค่ามีผลกับเอนจินในเครื่องเท่านั้น ไม่ได้เปลี่ยนโมเดลหรือฐานข้อมูลกลาง
              </li>
            </ul>
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-border bg-subtle/70 px-2.5 py-2">
              <KeyRound className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
              <p className="text-[9px] leading-relaxed text-muted">
                อย่าใช้หน้านี้เป็นหลักฐานว่า “ผู้ดูแลระบบ” อนุมัติผลใด — ไม่มีผู้ดูแลระบบในระบบนี้
              </p>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[12.5px] font-bold text-ink">สถานะผลที่ใช้</h2>
              <StatusLegend />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="outline" size="xs" asChild>
                <Link href="/evidence#verdicts">
                  นิยาม <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="outline" size="xs" asChild>
                <Link href="/scanner">
                  <ScanLine aria-hidden="true" /> ทดลองสแกน
                </Link>
              </Button>
            </div>
          </Card>
        </aside>
      </div>

      {/* Audit log */}
      <section className="mt-6" aria-labelledby="audit-heading">
        <SectionHeading
          eyebrow="Local activity"
          title="บันทึกกิจกรรมในเครื่อง"
          description="บันทึกเฉพาะการกระทำในเบราว์เซอร์นี้ เช่น บันทึก/ลบผล เปลี่ยนการตั้งค่า — ไม่ใช่ audit log ของเซิร์ฟเวอร์และไม่มีการระบุตัวตน"
        />
        <Card>
          {!hydrated ? (
            <div className="space-y-2 p-4">
              <div className="h-10 animate-pulse rounded bg-surface-muted" />
              <div className="h-10 animate-pulse rounded bg-surface-muted" />
            </div>
          ) : audit.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <Layers3 className="mx-auto size-5 text-muted-light" aria-hidden="true" />
              <p className="mt-2 text-[12px] font-semibold text-ink">ยังไม่มีกิจกรรม</p>
              <p className="mt-1 text-[10.5px] text-muted">
                เมื่อคุณสแกนหรือเปลี่ยนการตั้งค่า รายการจะปรากฏที่นี่
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {audit.slice(0, 20).map((entry) => (
                <li key={entry.id} className="flex items-start gap-3 px-4 py-3">
                  <span
                    className={cn(
                      "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full",
                      TONE_STYLES[entry.tone],
                    )}
                  >
                    {entry.tone === "warning" ? (
                      <TriangleAlert className="size-3" aria-hidden="true" />
                    ) : entry.tone === "positive" ? (
                      <BadgeCheck className="size-3" aria-hidden="true" />
                    ) : (
                      <Info className="size-3" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-semibold text-ink">{entry.action}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{entry.detail}</p>
                  </div>
                  <span className="shrink-0 text-[9px] text-muted-light">
                    <TimeAgo date={entry.at} />
                  </span>
                </li>
              ))}
            </ul>
          )}
          {audit.length > 0 && (
            <div className="border-t border-border px-4 py-2.5 text-[9px] text-muted-light">
              แสดง 20 รายการล่าสุดจากทั้งหมด {audit.length} รายการ · เก็บสูงสุด 100 รายการ
            </div>
          )}
        </Card>
      </section>

      <div className="mt-4 rounded-lg border border-border bg-white px-4 py-3 text-[9.5px] leading-relaxed text-muted">
        <span className="font-semibold text-ink">สรุปขอบเขต:</span> หน้านี้จัดการการตั้งค่าของเอนจิน
        และข้อมูลใน localStorage ของเบราว์เซอร์นี้เท่านั้น ไม่ได้สื่อถึงระบบหลังบ้านของหน่วยงาน
        ไม่มีผู้ใช้หลายคนและไม่มีสิทธิ์ตามบทบาท และการเปลี่ยนกติกาก็ไม่ได้ทำให้ผลกลายเป็นคำตัดสินข้อเท็จจริง
      </div>

      {/* Confirmation dialogs */}
      <Dialog open={confirm !== null} onOpenChange={(open) => !open && setConfirm(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="size-4 text-misleading" aria-hidden="true" />
              {confirm === "history"
                ? "ลบประวัติการตรวจทั้งหมด?"
                : confirm === "audit"
                  ? "ล้างบันทึกกิจกรรม?"
                  : "รีเซ็ตทุกอย่างในเบราว์เซอร์นี้?"}
            </DialogTitle>
            <DialogDescription>
              {confirm === "history"
                ? `จะลบผลการตรวจ ${scans.length} รายการ การตั้งค่าและบันทึกกิจกรรมจะยังอยู่`
                : confirm === "audit"
                  ? `จะลบบันทึกกิจกรรม ${audit.length} รายการ ประวัติการตรวจและการตั้งค่าจะยังอยู่`
                  : "จะลบประวัติ บันทึกกิจกรรม และคืนค่าการตั้งค่าทั้งหมดเป็นค่าเริ่มต้น"}
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-misleading-border bg-misleading-bg/60 p-3 text-[10.5px] leading-relaxed text-misleading-strong">
            การกระทำนี้ย้อนกลับไม่ได้ หากต้องการเก็บข้อมูลไว้ ให้ใช้ “สำรอง JSON” ก่อน
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">ยกเลิก</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                if (confirm === "history") {
                  clearScans();
                  toast.success("ลบประวัติการตรวจแล้ว");
                } else if (confirm === "audit") {
                  clearAudit();
                  toast.success("ล้างบันทึกกิจกรรมแล้ว");
                } else {
                  clearEverything();
                  toast.success("รีเซ็ตข้อมูลในเบราว์เซอร์นี้แล้ว");
                }
                setConfirm(null);
              }}
            >
              <Trash2 /> ยืนยันการลบ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
