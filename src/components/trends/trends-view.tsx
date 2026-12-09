"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  CircleAlert,
  FlaskConical,
  Layers3,
  Lightbulb,
  Radio,
  ScanLine,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { PageContainer, PageHeader, SectionHeading } from "@/components/page";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DonutChart,
  StatCard,
  TrendChart,
  type TrendDatum,
} from "@/components/charts";
import { DemoBanner, EmptyState } from "@/components/shared";
import { VerdictBadge } from "@/components/verdict";
import { useApp } from "@/lib/store";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  SENSITIVITY,
  VERDICTS,
} from "@/lib/constants";
import type { Category, Verdict } from "@/lib/types";
import {
  DEMO_ALERTS,
  DEMO_CATEGORY_COUNTS,
  DEMO_STATUS_COUNTS,
  DEMO_TREND,
  DEMO_WINDOW_LABEL,
} from "@/data/demo";
import { cn } from "@/lib/utils";

type Mode = "local" | "demo";
type Range = "7" | "14" | "30";

export function TrendsView() {
  const { scans, settings, hydrated } = useApp();
  const [mode, setMode] = useState<Mode>("local");
  const [localRange, setLocalRange] = useState<Range>("7");
  const [demoRange, setDemoRange] = useState<Range>("14");

  const localTrend = useMemo<TrendDatum[]>(() => {
    const days = Number(localRange);
    const today = new Date();
    return Array.from({ length: days }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (days - 1 - index));
      date.setHours(0, 0, 0, 0);
      const next = new Date(date);
      next.setDate(date.getDate() + 1);
      const dayScans = scans.filter((scan) => {
        const created = new Date(scan.createdAt);
        return created >= date && created < next;
      });
      return {
        label: new Intl.DateTimeFormat("th-TH", {
          day: "numeric",
          month: "short",
        }).format(date),
        scanned: dayScans.length,
        risky: dayScans.filter(
          (scan) => scan.verdict === "misleading" || scan.verdict === "unverified",
        ).length,
        sourced: dayScans.filter((scan) => scan.sources.length > 0).length,
      };
    });
  }, [scans, localRange]);

  const localVerdicts = useMemo(() => {
    const counts: Record<Verdict, number> = {
      verified: 0,
      misleading: 0,
      unverified: 0,
      insufficient: 0,
    };
    for (const scan of scans) counts[scan.verdict] += 1;
    return counts;
  }, [scans]);

  const localCategories = useMemo(() => {
    const rows = CATEGORY_ORDER.map((category) => {
      const items = scans.filter((scan) => scan.category === category);
      const risky = items.filter(
        (scan) => scan.verdict === "misleading" || scan.verdict === "unverified",
      ).length;
      const avg =
        items.length === 0
          ? 0
          : Math.round(items.reduce((sum, scan) => sum + scan.riskScore, 0) / items.length);
      return { category, count: items.length, risky, avg };
    });
    return rows
      .filter((row) => row.count > 0)
      .sort((a, b) => b.count - a.count || b.avg - a.avg);
  }, [scans]);

  const localSignals = useMemo(() => {
    const map = new Map<string, { label: string; count: number; weight: number }>();
    for (const scan of scans) {
      for (const signal of scan.signals) {
        if (signal.direction !== "risk") continue;
        const current = map.get(signal.ruleId) ?? {
          label: signal.label,
          count: 0,
          weight: signal.weight,
        };
        current.count += 1;
        map.set(signal.ruleId, current);
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 6);
  }, [scans]);

  const localStats = useMemo(() => {
    const risky = scans.filter(
      (scan) => scan.verdict === "misleading" || scan.verdict === "unverified",
    ).length;
    const sourced = scans.filter((scan) => scan.sources.length > 0).length;
    const avg =
      scans.length === 0
        ? 0
        : Math.round(scans.reduce((sum, scan) => sum + scan.riskScore, 0) / scans.length);
    const activeDays = localTrend.filter((day) => day.scanned > 0).length;
    return {
      risky,
      sourced,
      avg,
      activeDays,
      riskyRate: scans.length === 0 ? 0 : Math.round((risky / scans.length) * 100),
      sourcedRate: scans.length === 0 ? 0 : Math.round((sourced / scans.length) * 100),
    };
  }, [scans, localTrend]);

  const demoTrend = useMemo(
    () => DEMO_TREND.slice(-Number(demoRange)),
    [demoRange],
  );

  const demoStats = useMemo(() => {
    const scanned = demoTrend.reduce((sum, day) => sum + day.scanned, 0);
    const risky = demoTrend.reduce((sum, day) => sum + day.risky, 0);
    const sourced = demoTrend.reduce((sum, day) => sum + day.sourced, 0);
    const peak = [...demoTrend].sort((a, b) => b.risky - a.risky)[0];
    const totalStatus = Object.values(DEMO_STATUS_COUNTS).reduce((sum, value) => sum + value, 0);
    const totalCategory = DEMO_CATEGORY_COUNTS.reduce((sum, row) => sum + row.value, 0);
    const topCategory = [...DEMO_CATEGORY_COUNTS].sort((a, b) => b.value - a.value)[0];
    return {
      scanned,
      risky,
      sourced,
      peak,
      riskyRate: scanned === 0 ? 0 : Math.round((risky / scanned) * 100),
      sourcedRate: scanned === 0 ? 0 : Math.round((sourced / scanned) * 100),
      totalStatus,
      totalCategory,
      topCategory,
    };
  }, [demoTrend]);

  const demoTopics = useMemo(() => {
    const rows = CATEGORY_ORDER.map((category) => {
      const items = DEMO_ALERTS.filter((alert) => alert.category === category);
      const risky = items.filter(
        (alert) => alert.verdict === "misleading" || alert.verdict === "unverified",
      ).length;
      const avg =
        items.length === 0
          ? 0
          : Math.round(items.reduce((sum, alert) => sum + alert.riskScore, 0) / items.length);
      const channels = [...new Set(items.map((alert) => alert.channel))];
      return {
        category,
        count: items.length,
        risky,
        avg,
        channels: channels.slice(0, 3),
      };
    })
      .filter((row) => row.count > 0)
      .sort((a, b) => b.avg - a.avg || b.count - a.count);
    return rows;
  }, []);

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Topic intelligence · แยกข้อมูลจริงออกจากตัวอย่าง"
        title="แนวโน้มและหัวข้อที่ต้องจับตา"
        description="อ่านการเปลี่ยนแปลงของปริมาณการตรวจ สัดส่วนสถานะ และหมวดเนื้อหาที่ครองความสนใจ โดยแยก “ข้อมูลในเบราว์เซอร์ของคุณ” ออกจาก “ชุดตัวอย่างสำหรับสาธิต” อย่างชัดเจน"
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/heatmap">
                <Layers3 aria-hidden="true" /> แผนที่สัญญาณ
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

      <div className="mb-5 rounded-lg border border-border bg-white px-4 py-2.5 text-[10px] leading-relaxed text-muted">
        <span className="font-semibold text-ink">ข้อควรรู้:</span> กราฟ “ข้อมูลในเครื่อง” คำนวณจากผลที่คุณบันทึกไว้เท่านั้น
        ไม่ได้สะท้อนภาพรวมของประเทศหรือโลก และ “ชุดตัวอย่าง” เป็นข้อมูลสมมติเพื่อทดลองหน้าจอ
      </div>

      <Tabs value={mode} onValueChange={(value) => setMode(value as Mode)}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="h-10 w-full sm:w-auto">
            <TabsTrigger value="local" className="flex-1 gap-1.5 sm:flex-none">
              <ScanLine aria-hidden="true" /> ข้อมูลในเครื่อง
              <span className="num rounded-full bg-surface-muted px-1.5 text-[9px] text-muted-foreground">
                {scans.length}
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="demo"
              className="flex-1 gap-1.5 sm:flex-none"
              disabled={!settings.showDemoData}
              title={settings.showDemoData ? undefined : "เปิดข้อมูลตัวอย่างได้ในหน้าจัดการระบบ"}
            >
              <FlaskConical aria-hidden="true" /> ชุดตัวอย่าง
              {settings.showDemoData && (
                <span className="rounded-full bg-unverified-bg px-1.5 text-[8.5px] font-medium text-unverified-strong">
                  สาธิต
                </span>
              )}
            </TabsTrigger>
          </TabsList>
          <p className="text-[9.5px] text-muted-light">
            {mode === "local"
              ? `ระดับความไวปัจจุบัน: ${SENSITIVITY[settings.sensitivity].label}`
              : `ช่วงข้อมูลตัวอย่าง: ${DEMO_WINDOW_LABEL}`}
          </p>
        </div>

        <TabsContent value="local" className="mt-4">
          {!hydrated ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Card key={index} className="h-[124px] animate-pulse bg-surface-muted" />
              ))}
            </div>
          ) : scans.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="ยังไม่มีข้อมูลแนวโน้มในเครื่อง"
              description="กราฟนี้จะเริ่มมีข้อมูลหลังคุณสแกนข้อกล่าวอ้างแรก และจะไม่ผสมกับชุดตัวอย่างสำหรับสาธิต"
              action={
                <Button asChild>
                  <Link href="/scanner">
                    <ScanLine /> เริ่มสแกน
                  </Link>
                </Button>
              }
              secondaryAction={
                settings.showDemoData ? (
                  <Button variant="outline" onClick={() => setMode("demo")}>
                    <FlaskConical /> ดูชุดตัวอย่าง
                  </Button>
                ) : (
                  <Button variant="outline" asChild>
                    <Link href="/admin">เปิดข้อมูลตัวอย่าง</Link>
                  </Button>
                )
              }
            />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="การตรวจในช่วงที่เลือก"
                  value={localTrend.reduce((sum, day) => sum + day.scanned, 0).toLocaleString("th-TH")}
                  unit="รายการ"
                  hint={`นับจากผลในเครื่อง ${localRange} วันล่าสุด`}
                  icon={ScanLine}
                  tone="blue"
                  delta={{
                    value: `${localStats.activeDays}/${Number(localRange)} วัน`,
                    positive: true,
                    label: "มีกิจกรรม",
                  }}
                />
                <StatCard
                  label="สัดส่วนที่ควรตรวจต่อ"
                  value={`${localStats.riskyRate}%`}
                  hint="สถานะชวนเข้าใจผิดหรือยังตรวจสอบไม่ได้จากผลทั้งหมดในเครื่อง"
                  icon={CircleAlert}
                  tone="red"
                />
                <StatCard
                  label="ผลที่มีแหล่งอ้างอิง"
                  value={`${localStats.sourcedRate}%`}
                  hint="สัดส่วนผลที่คุณแนบลิงก์ไว้ — ไม่ได้แปลว่าเนื้อหาปลอดภัย"
                  icon={ArrowUpRight}
                  tone="green"
                />
                <StatCard
                  label="คะแนนสัญญาณเฉลี่ย"
                  value={localStats.avg.toLocaleString("th-TH")}
                  unit="/ 100"
                  hint="ค่าเฉลี่ยจากผลในเครื่อง ไม่ใช่ความน่าจะเป็นของความจริง"
                  icon={BarChart3}
                  tone="amber"
                />
              </div>

              <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                <Card className="min-w-0 p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-[15px] font-bold text-ink">จำนวนการตรวจและสัญญาณเสี่ยง</h2>
                      <p className="mt-0.5 text-[10.5px] text-muted">จากประวัติในเบราว์เซอร์นี้เท่านั้น</p>
                    </div>
                    <Select value={localRange} onValueChange={(value) => setLocalRange(value as Range)}>
                      <SelectTrigger className="h-8 w-[132px] text-[11px]" aria-label="เลือกช่วงเวลา">
                        <CalendarDays className="mr-1 size-3.5" aria-hidden="true" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">7 วันล่าสุด</SelectItem>
                        <SelectItem value="14">14 วันล่าสุด</SelectItem>
                        <SelectItem value="30">30 วันล่าสุด</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <TrendChart
                    data={localTrend}
                    height={286}
                    className="mt-4"
                    ariaLabel="จำนวนการตรวจและสัญญาณเสี่ยงในเครื่องตามช่วงเวลาที่เลือก"
                  />
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border pt-3 text-[9.5px] text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                      ตรวจทั้งหมด {localTrend.reduce((sum, day) => sum + day.scanned, 0)} รายการ
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full bg-misleading" aria-hidden="true" />
                      สัญญาณเสี่ยง {localTrend.reduce((sum, day) => sum + day.risky, 0)} รายการ
                    </span>
                  </div>
                </Card>

                <Card className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-[15px] font-bold text-ink">สัดส่วนสถานะ</h2>
                      <p className="mt-0.5 text-[10.5px] text-muted">ผลทั้งหมดในเครื่อง</p>
                    </div>
                    <Badge variant="neutral" className="px-2 py-0 text-[9px]">
                      {scans.length} ผล
                    </Badge>
                  </div>
                  <div className="mt-4">
                    <DonutChart
                      segments={(Object.keys(localVerdicts) as Verdict[]).map((verdict) => ({
                        label: VERDICTS[verdict].label,
                        value: localVerdicts[verdict],
                        color: VERDICTS[verdict].hex,
                      }))}
                      totalLabel="สัดส่วนสถานะของผลในเครื่อง"
                      centerValue={`${scans.length}`}
                      centerLabel="ผลทั้งหมด"
                      size={142}
                    />
                  </div>
                  <p className="mt-3 border-t border-border pt-2 text-[9px] leading-relaxed text-muted">
                    สถานะ “พบแหล่งอ้างอิง” ไม่ได้ยืนยันข้อเท็จจริง และ “ยังตรวจสอบไม่ได้” ไม่ได้หมายความว่าเท็จ
                  </p>
                </Card>
              </div>

              <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                <Card className="min-w-0 p-4 sm:p-5">
                  <div className="flex items-center gap-2">
                    <ChartNoAxesColumnIncreasing className="size-4 text-primary" aria-hidden="true" />
                    <div>
                      <h2 className="text-[14px] font-bold text-ink">หมวดเนื้อหาในผลของคุณ</h2>
                      <p className="text-[10px] text-muted">เรียงตามจำนวนที่ตรวจได้</p>
                    </div>
                  </div>
                  {localCategories.length === 0 ? (
                    <p className="mt-4 text-[11px] text-muted">ยังไม่มีข้อมูลหมวดเนื้อหา</p>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[420px] border-collapse text-left">
                        <thead>
                          <tr className="border-b border-border text-[9px] font-semibold uppercase tracking-wider text-muted-light">
                            <th className="pb-2 pr-3 font-semibold">หมวด</th>
                            <th className="pb-2 pr-3 text-right font-semibold">จำนวน</th>
                            <th className="pb-2 pr-3 text-right font-semibold">เสี่ยง</th>
                            <th className="pb-2 text-right font-semibold">คะแนนเฉลี่ย</th>
                          </tr>
                        </thead>
                        <tbody>
                          {localCategories.map((row) => (
                            <tr key={row.category} className="border-b border-border/60 last:border-0">
                              <td className="py-2.5 pr-3">
                                <span className="flex items-center gap-2 text-[10.5px] font-medium text-ink">
                                  <span
                                    className="size-2 shrink-0 rounded-full"
                                    style={{ backgroundColor: CATEGORIES[row.category].hex }}
                                    aria-hidden="true"
                                  />
                                  {CATEGORIES[row.category].label}
                                </span>
                              </td>
                              <td className="num py-2.5 pr-3 text-right text-[10.5px] text-ink-soft">{row.count}</td>
                              <td className="num py-2.5 pr-3 text-right text-[10.5px] text-misleading-strong">{row.risky}</td>
                              <td className="py-2.5 text-right">
                                <span
                                  className={cn(
                                    "num inline-flex rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold",
                                    row.avg >= 70
                                      ? "bg-misleading-bg text-misleading-strong"
                                      : row.avg >= 50
                                        ? "bg-unverified-bg text-unverified-strong"
                                        : "bg-verified-bg text-verified-strong",
                                  )}
                                >
                                  {row.avg}/100
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>

                <Card className="p-4 sm:p-5">
                  <div className="flex items-center gap-2">
                    <Radio className="size-4 text-primary" aria-hidden="true" />
                    <div>
                      <h2 className="text-[14px] font-bold text-ink">สัญญาณชี้นำที่พบบ่อย</h2>
                      <p className="text-[10px] text-muted">นับจำนวนครั้งจากทุกผลในเครื่อง</p>
                    </div>
                  </div>
                  {localSignals.length === 0 ? (
                    <div className="mt-4 rounded-lg border border-dashed border-border bg-subtle/50 px-4 py-6 text-center">
                      <p className="text-[10.5px] font-medium text-ink">ยังไม่มีสัญญาณที่บันทึก</p>
                      <p className="mt-1 text-[9.5px] leading-relaxed text-muted">
                        สแกนข้อความที่มีความยาวและบริบทเพียงพอเพื่อเริ่มเห็นรูปแบบ
                      </p>
                    </div>
                  ) : (
                    <ul className="mt-4 space-y-2.5">
                      {localSignals.map((signal, index) => {
                        const max = Math.max(...localSignals.map((item) => item.count));
                        return (
                          <li key={signal.label}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5 text-[10.5px] font-medium text-ink">
                                <span className="num text-[9px] text-muted-light">
                                  {String(index + 1).padStart(2, "0")}
                                </span>
                                {signal.label}
                              </span>
                              <span className="num text-[10px] font-semibold text-ink">{signal.count}×</span>
                            </div>
                            <div className="mt-1 flex items-center gap-2">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                                <div
                                  className="h-full rounded-full bg-misleading/80"
                                  style={{ width: `${Math.max(6, (signal.count / max) * 100)}%` }}
                                />
                              </div>
                              <span className="text-[8.5px] text-muted-light">น้ำหนัก +{signal.weight}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <p className="mt-3 border-t border-border pt-2 text-[9px] leading-relaxed text-muted">
                    การพบบ่อยไม่ได้แปลว่ากติกานั้นถูกต้องที่สุด — ควรอ่านคำอธิบายของแต่ละกติกาใน Truth Card
                  </p>
                </Card>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-secondary/50 px-4 py-3">
                <p className="flex items-start gap-2 text-[10.5px] leading-relaxed text-ink-soft">
                  <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                  ต้องการภาพรวมของหัวข้อที่กำลังถูกพูดถึง? ใช้คลังแหล่งข้อมูลจริงตรวจต่อก่อนสรุปว่าเป็นเทรนด์
                </p>
                <Button variant="outline" size="xs" asChild>
                  <Link href="/evidence">
                    เปิดคลังแหล่งข้อมูล <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="demo" className="mt-4">
          {!settings.showDemoData ? (
            <EmptyState
              icon={FlaskConical}
              title="ข้อมูลตัวอย่างถูกปิดอยู่"
              description="เปิดข้อมูลตัวอย่างได้ในหน้าจัดการระบบ การตั้งค่านี้มีผลเฉพาะเบราว์เซอร์นี้"
              action={
                <Button asChild>
                  <Link href="/admin">ไปที่จัดการระบบ</Link>
                </Button>
              }
            />
          ) : (
            <>
              <DemoBanner />
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[10px] text-muted">
                  ช่วงข้อมูล: <span className="font-medium text-ink-soft">{DEMO_WINDOW_LABEL}</span> · ตัวเลขทั้งหมดเป็นข้อมูลสมมติ
                </p>
                <Select value={demoRange} onValueChange={(value) => setDemoRange(value as Range)}>
                  <SelectTrigger className="h-8 w-[132px] text-[11px]" aria-label="เลือกช่วงข้อมูลตัวอย่าง">
                    <CalendarDays className="mr-1 size-3.5" aria-hidden="true" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 วันล่าสุด</SelectItem>
                    <SelectItem value="14">14 วันล่าสุด</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="รายการตัวอย่างในช่วง"
                  value={demoStats.scanned.toLocaleString("th-TH")}
                  unit="รายการ"
                  hint="ผลรวมจากชุดข้อมูลสาธิตในช่วงที่เลือก"
                  icon={FlaskConical}
                  tone="blue"
                />
                <StatCard
                  label="สัดส่วนสัญญาณเสี่ยง"
                  value={`${demoStats.riskyRate}%`}
                  hint="คำนวณจากชุดข้อมูลตัวอย่าง ไม่ใช่สถิติจริง"
                  icon={CircleAlert}
                  tone="red"
                />
                <StatCard
                  label="รายการที่มีแหล่งอ้างอิง"
                  value={`${demoStats.sourcedRate}%`}
                  hint="“มีแหล่งอ้างอิง” ในชุดตัวอย่างยังต้องเปิดตรวจด้วยคน"
                  icon={ArrowUpRight}
                  tone="green"
                />
                <StatCard
                  label="วันที่สัญญาณสูงสุด"
                  value={demoStats.peak?.label ?? "—"}
                  unit={demoStats.peak ? `${demoStats.peak.risky} สัญญาณ` : undefined}
                  hint="เลือกจากจำนวนสัญญาณเสี่ยงรายวันสูงสุดในชุดตัวอย่าง"
                  icon={TrendingUp}
                  tone="amber"
                />
              </div>

              <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <Card className="min-w-0 p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-[15px] font-bold text-ink">ปริมาณการตรวจและสัญญาณเสี่ยง</h2>
                      <p className="mt-0.5 text-[10.5px] text-muted">ข้อมูลตัวอย่าง {demoRange} วัน · ไม่ใช่เหตุการณ์จริง</p>
                    </div>
                    <Badge variant="unverified" className="px-2 py-0 text-[9px]">
                      ตัวอย่าง
                    </Badge>
                  </div>
                  <TrendChart
                    data={demoTrend}
                    height={282}
                    className="mt-4"
                    ariaLabel="จำนวนการตรวจและสัญญาณเสี่ยงรายวันจากชุดข้อมูลตัวอย่าง"
                  />
                  <div className="mt-2 grid gap-2 border-t border-border pt-3 sm:grid-cols-3">
                    {[
                      { label: "ตรวจทั้งหมด", value: demoStats.scanned.toLocaleString("th-TH") },
                      { label: "สัญญาณเสี่ยง", value: demoStats.risky.toLocaleString("th-TH") },
                      { label: "มีแหล่งอ้างอิง", value: demoStats.sourced.toLocaleString("th-TH") },
                    ].map((item) => (
                      <div key={item.label} className="rounded-md bg-subtle px-2.5 py-2">
                        <p className="text-[9px] text-muted">{item.label}</p>
                        <p className="num text-[14px] font-semibold text-ink">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                <div className="space-y-5">
                  <Card className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[13.5px] font-bold text-ink">สถานะในชุดตัวอย่าง</h2>
                      <Badge variant="unverified" className="px-2 py-0 text-[9px]">
                        สาธิต
                      </Badge>
                    </div>
                    <div className="mt-4">
                      <DonutChart
                        segments={(Object.keys(DEMO_STATUS_COUNTS) as Verdict[]).map((verdict) => ({
                          label: VERDICTS[verdict].label,
                          value: DEMO_STATUS_COUNTS[verdict],
                          color: VERDICTS[verdict].hex,
                        }))}
                        totalLabel="สัดส่วนสถานะในชุดข้อมูลตัวอย่าง"
                        centerValue={`${Math.round(demoStats.totalStatus / 1000)}K`}
                        centerLabel="รายการตัวอย่าง"
                        size={138}
                      />
                    </div>
                    <p className="mt-3 border-t border-border pt-2 text-[9px] leading-relaxed text-muted">
                      ตัวเลขนี้ถูกสร้างเพื่อสาธิต ไม่ใช่ผลสำรวจจริงของประเทศไทย
                    </p>
                  </Card>

                  <Card className="p-4 sm:p-5">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="size-3.5 text-unverified-strong" aria-hidden="true" />
                      <h2 className="text-[12.5px] font-bold text-ink">ข้อสังเกตจากชุดตัวอย่าง</h2>
                    </div>
                    <ul className="mt-2.5 space-y-2 text-[10px] leading-relaxed text-muted">
                      <li className="flex gap-2">
                        <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                        วันที่สัญญาณเสี่ยงสูงสุดคือ {demoStats.peak?.label ?? "—"} โดยมี{" "}
                        <span className="num font-semibold text-ink">{demoStats.peak?.risky ?? 0}</span> รายการจาก{" "}
                        <span className="num font-semibold text-ink">{demoStats.peak?.scanned ?? 0}</span> รายการที่ตรวจ
                      </li>
                      <li className="flex gap-2">
                        <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                        หมวดที่ครองสัดส่วนสูงสุดคือ{" "}
                        <span className="font-semibold text-ink">
                          {demoStats.topCategory ? CATEGORIES[demoStats.topCategory.category].label : "—"}
                        </span>{" "}
                        ({demoStats.topCategory?.value.toLocaleString("th-TH") ?? 0} จาก{" "}
                        {demoStats.totalCategory.toLocaleString("th-TH")} รายการ)
                      </li>
                      <li className="flex gap-2">
                        <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                        สัดส่วน “มีแหล่งอ้างอิง” ในชุดตัวอย่างคือ {demoStats.sourcedRate}% — ยังต้องเปิดลิงก์และตรวจเนื้อหาจริง
                      </li>
                    </ul>
                  </Card>
                </div>
              </div>

              <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                <Card className="min-w-0 p-4 sm:p-5">
                  <div className="flex items-center gap-2">
                    <ChartNoAxesColumnIncreasing className="size-4 text-primary" aria-hidden="true" />
                    <div>
                      <h2 className="text-[14px] font-bold text-ink">หัวข้อตัวอย่างที่ต้องจับตา</h2>
                      <p className="text-[10px] text-muted">สรุปจากรายการตัวอย่าง 30 รายการ · เรียงตามคะแนนเฉลี่ย</p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    {demoTopics.map((topic, index) => (
                      <div
                        key={topic.category}
                        className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-white px-3 py-2.5"
                      >
                        <span className="num w-4 text-[9px] text-muted-light">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          className="grid size-7 shrink-0 place-items-center rounded-md text-[9px] font-bold text-white"
                          style={{ backgroundColor: CATEGORIES[topic.category].hex }}
                        >
                          {topic.count}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-semibold text-ink">
                            {CATEGORIES[topic.category].label}
                          </p>
                          <p className="text-[9px] text-muted">
                            {topic.risky} รายการที่ควรตรวจต่อ · {topic.channels.join(" · ")}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "num rounded-full px-2 py-0.5 text-[9.5px] font-semibold",
                            topic.avg >= 70
                              ? "bg-misleading-bg text-misleading-strong"
                              : topic.avg >= 50
                                ? "bg-unverified-bg text-unverified-strong"
                                : "bg-verified-bg text-verified-strong",
                          )}
                        >
                          เฉลี่ย {topic.avg}/100
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-4 sm:p-5">
                  <div className="flex items-center gap-2">
                    <Layers3 className="size-4 text-primary" aria-hidden="true" />
                    <div>
                      <h2 className="text-[14px] font-bold text-ink">หมวดเนื้อหาในชุดตัวอย่าง</h2>
                      <p className="text-[10px] text-muted">สัดส่วนจากรายการตัวอย่างทั้งหมด</p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-3">
                    {DEMO_CATEGORY_COUNTS.map((row) => {
                      const max = Math.max(...DEMO_CATEGORY_COUNTS.map((item) => item.value));
                      return (
                        <div key={row.category}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 text-[10px] font-medium text-ink-soft">
                              <span
                                className="size-2 rounded-full"
                                style={{ backgroundColor: CATEGORIES[row.category].hex }}
                                aria-hidden="true"
                              />
                              {CATEGORIES[row.category].short}
                            </span>
                            <span className="num text-[9.5px] font-semibold text-ink">
                              {row.value.toLocaleString("th-TH")}
                              <span className="ml-1 font-normal text-muted-light">
                                {Math.round((row.value / demoStats.totalCategory) * 100)}%
                              </span>
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(4, (row.value / max) * 100)}%`,
                                backgroundColor: CATEGORIES[row.category].hex,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 border-t border-border pt-2 text-[9px] leading-relaxed text-muted">
                    การกระจายนี้เป็นของชุดตัวอย่างเท่านั้น ไม่ใช่ภาพรวมของประเทศ
                  </p>
                </Card>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-unverified-border bg-unverified-bg/60 px-4 py-3">
                <p className="flex items-start gap-2 text-[10px] leading-relaxed text-unverified-strong">
                  <FlaskConical className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  ชุดตัวอย่างทั้งหมดถูกสร้างขึ้นเพื่อสาธิตการทำงานของกราฟ ตาราง และสถานะ — ไม่ใช่ข่าว เหตุการณ์ หรือผลตรวจสอบจริง
                </p>
                <Button variant="outline" size="xs" asChild>
                  <Link href="/heatmap">
                    ดูแผนที่ตัวอย่าง <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      <SectionHeading
        className="mt-8"
        eyebrow="Reading trends responsibly"
        title="อ่านตัวเลขให้ถูกความหมาย"
        description="แนวโน้มที่ดีไม่ใช่แนวโน้มที่ตัวเลขสูง — แต่คือแนวโน้มที่ช่วยให้คุณตรวจต้นทางได้เร็วขึ้น"
      />
      <div className="grid gap-3 md:grid-cols-3">
        {[
          {
            title: "ปริมาณ ≠ ความจริง",
            body: "จำนวนการตรวจที่สูงขึ้นหมายถึงผู้ใช้สนใจมากขึ้น ไม่ได้หมายความว่าข่าวปลอมเพิ่มขึ้นจริง",
            icon: BarChart3,
          },
          {
            title: "คะแนนคือสัญญาณ ไม่ใช่ความน่าจะเป็น",
            body: "คะแนน 80/100 ไม่ได้แปลว่า “มีโอกาสจริง 20%” — มันคือน้ำหนักของสัญญาณที่กติกาตรวจพบ",
            icon: CircleAlert,
          },
          {
            title: "ข้อมูลในเครื่องมีจำกัด",
            body: "กราฟ local คำนวณจากผลในเบราว์เซอร์นี้เท่านั้น อย่านำไปอ้างเป็นสถิติสาธารณะ",
            icon: ScanLine,
          },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-border bg-white p-4">
            <item.icon className="size-4 text-primary" aria-hidden="true" />
            <p className="mt-2 text-[12px] font-semibold text-ink">{item.title}</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-white px-4 py-3">
        <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
          <FlaskConical className="size-3 text-unverified-strong" aria-hidden="true" />
          สถานะข้อมูลตัวอย่าง: {settings.showDemoData ? "เปิด" : "ปิด"}
        </span>
        <span className="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />
        <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
          <Sparkles className="size-3 text-primary" aria-hidden="true" />
          เอนจินกติกาในเครื่อง
        </span>
        <Button variant="ghost" size="xs" className="ml-auto" asChild>
          <Link href="/admin">
            จัดการการตั้งค่า <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </PageContainer>
  );
}
