"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpenCheck,
  Clock3,
  FileSearch,
  FlaskConical,
  Gauge,
  History,
  Layers3,
  Link2,
  LockKeyhole,
  ScanLine,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";
import { PageContainer, PageHeader, SectionHeading } from "@/components/page";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/separator";
import {
  DonutChart,
  StatCard,
  TrendChart,
  type TrendDatum,
} from "@/components/charts";
import { DemoBanner, EmptyState, StatusLegend } from "@/components/shared";
import { VerdictBadge, VerdictIcon } from "@/components/verdict";
import { TimeAgo } from "@/components/time-ago";
import { useApp } from "@/lib/store";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  VERDICTS,
  formatThaiDate,
} from "@/lib/constants";
import type { Category, Verdict } from "@/lib/types";
import {
  DEMO_ALERTS,
  DEMO_CATEGORY_COUNTS,
  DEMO_STATUS_COUNTS,
  DEMO_TREND,
  SAMPLE_CLAIMS,
  demoAgo,
} from "@/data/demo";
import { cn } from "@/lib/utils";

export function DashboardView() {
  const { scans, settings, hydrated, audit } = useApp();

  const localTrend = useMemo<TrendDatum[]>(() => {
    const today = new Date();
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      date.setHours(0, 0, 0, 0);
      return date;
    });
    return days.map((date) => {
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
      };
    });
  }, [scans]);

  const verdictCounts = useMemo(() => {
    const counts: Record<Verdict, number> = {
      verified: 0,
      misleading: 0,
      unverified: 0,
      insufficient: 0,
    };
    for (const scan of scans) counts[scan.verdict] += 1;
    return counts;
  }, [scans]);

  const categoryCounts = useMemo(() => {
    const counts: Record<Category, number> = {
      health: 0,
      disaster: 0,
      finance: 0,
      politics: 0,
      social: 0,
      technology: 0,
      other: 0,
    };
    for (const scan of scans) counts[scan.category] += 1;
    return counts;
  }, [scans]);

  const localStats = useMemo(() => {
    const sources = scans.reduce((sum, scan) => sum + scan.sources.length, 0);
    const sourced = scans.filter((scan) => scan.sources.length > 0).length;
    const risky = scans.filter(
      (scan) => scan.verdict === "misleading" || scan.verdict === "unverified",
    ).length;
    const avgRisk =
      scans.length === 0
        ? 0
        : Math.round(scans.reduce((sum, scan) => sum + scan.riskScore, 0) / scans.length);
    return { sources, sourced, risky, avgRisk };
  }, [scans]);

  const recent = scans.slice(0, 5);
  const latestAudit = audit.slice(0, 4);

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Operations overview"
        title="ภาพรวมศูนย์ตรวจสอบ"
        description="ติดตามการใช้พื้นที่ทำงานในเบราว์เซอร์นี้ เริ่มตรวจข้อกล่าวอ้างใหม่ และแยกข้อมูลตัวอย่างออกจากผลของคุณอย่างชัดเจน"
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/history">
                <History aria-hidden="true" /> ประวัติทั้งหมด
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

      <div className="mb-5 grid gap-2 rounded-xl border border-border bg-white p-3 text-[10.5px] text-muted sm:grid-cols-3">
        <span className="inline-flex items-center gap-1.5">
          <LockKeyhole className="size-3.5 text-verified" aria-hidden="true" />
          ข้อมูลทั้งหมดอยู่ใน localStorage ของเบราว์เซอร์นี้
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
          เอนจินกติกาในเครื่อง ไม่เรียก AI ภายนอก
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
          ผลวิเคราะห์ไม่ใช่คำตัดสินข้อเท็จจริง
        </span>
      </div>

      {!hydrated ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-[126px] w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="การตรวจในเครื่อง"
            value={scans.length.toLocaleString("th-TH")}
            unit="รายการ"
            hint="นับเฉพาะผลที่บันทึกในประวัติของเบราว์เซอร์นี้ ไม่รวมชุดข้อมูลตัวอย่าง"
            icon={ScanSearch}
            tone="blue"
            sparkline={localTrend.map((day) => day.scanned)}
            delta={{
              value: `${localTrend.slice(-3).reduce((sum, day) => sum + day.scanned, 0)} ครั้ง`,
              positive: true,
              label: "ใน 3 วันที่ผ่านมา",
            }}
          />
          <StatCard
            label="สัญญาณที่ควรตรวจต่อ"
            value={localStats.risky.toLocaleString("th-TH")}
            unit="รายการ"
            hint="สถานะ “ชวนเข้าใจผิด” หรือ “ยังตรวจสอบไม่ได้” จากประวัติในเครื่อง"
            icon={ShieldAlert}
            tone="red"
          />
          <StatCard
            label="แหล่งอ้างอิงที่พบ"
            value={localStats.sources.toLocaleString("th-TH")}
            unit="ลิงก์"
            hint="รวมลิงก์ที่คุณแนบในทุกผล ระบบตรวจเพียงชั้นของโดเมน ไม่ได้อ่านเนื้อหาปลายทาง"
            icon={Link2}
            tone="green"
          />
          <StatCard
            label="คะแนนสัญญาณเฉลี่ย"
            value={localStats.avgRisk.toLocaleString("th-TH")}
            unit="/ 100"
            hint="ค่าเฉลี่ยของคะแนนสัญญาณชี้นำ ไม่ใช่ความน่าจะเป็นของความจริง"
            icon={Gauge}
            tone="amber"
          />
        </div>
      )}

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="min-w-0 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-ink">จังหวะการตรวจในเครื่อง</h2>
              <p className="mt-0.5 text-[10.5px] text-muted">7 วันล่าสุด · แยกจำนวนทั้งหมดกับสัญญาณเสี่ยง</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-subtle px-2 py-1 text-[9.5px] text-muted">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              ทั้งหมด
              <span className="ml-1.5 size-1.5 rounded-full bg-misleading" aria-hidden="true" />
              เสี่ยง
            </span>
          </div>

          {hydrated && scans.length > 0 ? (
            <TrendChart data={localTrend} height={264} className="mt-4" ariaLabel="จำนวนการตรวจในเครื่อง 7 วันล่าสุด" />
          ) : hydrated ? (
            <div className="mt-4">
              <EmptyState
                icon={ScanSearch}
                title="ยังไม่มีข้อมูลในกราฟ"
                description="เริ่มสแกนข้อกล่าวอ้างแรกของคุณ กราฟนี้จะแสดงเฉพาะผลที่บันทึกในเบราว์เซอร์นี้ ไม่ปนกับข้อมูลตัวอย่าง"
                action={
                  <Button size="sm" asChild>
                    <Link href="/scanner">
                      <ScanLine /> เริ่มสแกน
                    </Link>
                  </Button>
                }
                secondaryAction={
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/scanner?sample=official-notice">ลองข้อความตัวอย่าง</Link>
                  </Button>
                }
                className="bg-subtle/40 py-10"
              />
            </div>
          ) : (
            <Skeleton className="mt-4 h-[264px] w-full" />
          )}
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-ink">สถานะผลในเครื่อง</h2>
              <p className="mt-0.5 text-[10.5px] text-muted">สัดส่วนตามนิยามที่ใช้ทั้งระบบ</p>
            </div>
            <Badge variant="neutral" className="px-2 py-0 text-[9px]">
              เฉพาะของคุณ
            </Badge>
          </div>

          {hydrated && scans.length > 0 ? (
            <div className="mt-5">
              <DonutChart
                segments={(Object.keys(verdictCounts) as Verdict[]).map((verdict) => ({
                  label: VERDICTS[verdict].label,
                  value: verdictCounts[verdict],
                  color: VERDICTS[verdict].hex,
                }))}
                totalLabel="สัดส่วนผลการตรวจในเบราว์เซอร์นี้"
                centerValue={scans.length.toLocaleString("th-TH")}
                centerLabel="ผลทั้งหมด"
                size={146}
              />
            </div>
          ) : hydrated ? (
            <div className="mt-5 rounded-lg border border-dashed border-border bg-subtle/50 px-4 py-8 text-center">
              <Layers3 className="mx-auto size-5 text-muted-light" aria-hidden="true" />
              <p className="mt-2 text-[12px] font-semibold text-ink">ยังไม่มีผลให้สรุป</p>
              <p className="mx-auto mt-1 max-w-[230px] text-[10px] leading-relaxed text-muted">
                หลังสแกนครั้งแรก คุณจะเห็นสัดส่วนของแต่ละสถานะที่นี่
              </p>
            </div>
          ) : (
            <Skeleton className="mt-5 h-[160px] w-full" />
          )}

          <div className="mt-4 border-t border-border pt-3">
            <p className="mb-2 text-[10px] font-semibold text-muted">นิยามสถานะ</p>
            <ul className="space-y-2">
              {(Object.keys(VERDICTS) as Verdict[]).map((verdict) => (
                <li key={verdict} className="flex items-start gap-2">
                  <span
                    className={cn(
                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                      VERDICTS[verdict].surface,
                      VERDICTS[verdict].text,
                    )}
                  >
                    <VerdictIcon verdict={verdict} className="size-3" />
                  </span>
                  <div className="min-w-0">
                    <p className={cn("text-[10.5px] font-semibold", VERDICTS[verdict].text)}>
                      {VERDICTS[verdict].label}
                    </p>
                    <p className="text-[9px] leading-relaxed text-muted">
                      {VERDICTS[verdict].caution}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="min-w-0 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-ink">ตรวจล่าสุดของคุณ</h2>
              <p className="mt-0.5 text-[10.5px] text-muted">เปิด Truth Card เพื่อดูสัญญาณและแหล่งอ้างอิง</p>
            </div>
            <Button variant="ghost" size="xs" asChild>
              <Link href="/history">
                ดูทั้งหมด <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {!hydrated ? (
            <div className="mt-3 space-y-2">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : recent.length === 0 ? (
            <div className="mt-3 rounded-lg border border-dashed border-border bg-subtle/50 px-4 py-8">
              <div className="flex flex-col items-center text-center">
                <History className="size-5 text-muted-light" aria-hidden="true" />
                <p className="mt-2 text-[12px] font-semibold text-ink">ประวัติยังว่างอยู่</p>
                <p className="mt-1 max-w-sm text-[10.5px] leading-relaxed text-muted">
                  ผลที่บันทึกจะแสดงที่นี่พร้อมสถานะและเวลา คุณลบหรือส่งออกได้ทุกเมื่อจากหน้าประวัติ
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <Button size="sm" asChild>
                    <Link href="/scanner">
                      <ScanLine /> สแกนข้อความ
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/verify-image">ตรวจไฟล์ภาพ</Link>
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-border/70">
              {recent.map((scan) => (
                <li key={scan.id}>
                  <Link
                    href={`/truth-card?id=${encodeURIComponent(String(scan.id ?? ""))}`}
                    className="group flex items-start gap-3 rounded-md px-1 py-3 transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="mt-0.5">
                      <VerdictBadge verdict={scan.verdict} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-[11.5px] font-medium leading-snug text-ink group-hover:text-primary">
                        {scan.claim}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9.5px] text-muted">
                        <TimeAgo date={scan.createdAt} />
                        <span className="size-0.5 rounded-full bg-border-strong" aria-hidden="true" />
                        <span>{CATEGORIES[scan.category].short}</span>
                        <span className="size-0.5 rounded-full bg-border-strong" aria-hidden="true" />
                        <span className="num">คะแนน {scan.riskScore}/100</span>
                      </span>
                    </span>
                    <ArrowUpRight className="mt-1 size-3.5 shrink-0 text-muted-light transition-colors group-hover:text-primary" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-ink">เริ่มจากข้อความตัวอย่าง</h2>
              <p className="mt-0.5 text-[10.5px] text-muted">ข้อความสมมติสำหรับสาธิต ไม่ใช่ข่าวจริง</p>
            </div>
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
          </div>
          <div className="mt-3 space-y-2">
            {SAMPLE_CLAIMS.slice(0, 3).map((sample) => (
              <Link
                key={sample.id}
                href={`/scanner?sample=${sample.id}`}
                className="group flex items-center gap-3 rounded-lg border border-border bg-white p-3 transition-colors hover:border-blue-200 hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-md"
                  style={{ backgroundColor: CATEGORIES[sample.category].soft }}
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: CATEGORIES[sample.category].hex }}
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold text-ink group-hover:text-primary">
                    {sample.label}
                  </span>
                  <span className="line-clamp-1 text-[9.5px] text-muted">{sample.text}</span>
                </span>
                <ArrowUpRight className="size-3.5 shrink-0 text-muted-light" aria-hidden="true" />
              </Link>
            ))}
          </div>
          <div className="mt-3 rounded-lg border border-blue-200/70 bg-secondary/50 p-3">
            <p className="flex items-start gap-1.5 text-[9.5px] leading-relaxed text-ink-soft">
              <FlaskConical className="mt-0.5 size-3 shrink-0 text-primary" aria-hidden="true" />
              ตัวอย่างถูกโหลดเข้าสแกนเนอร์เท่านั้น ระบบจะไม่บันทึกจนกว่าคุณกดวิเคราะห์
            </p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" className="w-full" asChild>
              <Link href="/verify-image">
                <BookOpenCheck /> ตรวจภาพ
              </Link>
            </Button>
            <Button variant="outline" size="sm" className="w-full" asChild>
              <Link href="/evidence">
                <FileSearch /> แหล่งข้อมูล
              </Link>
            </Button>
          </div>
        </Card>
      </div>

      {settings.showDemoData && (
        <>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              className="mb-0"
              eyebrow="Demo intelligence · ข้อมูลตัวอย่าง"
              title="มุมมองสำหรับสาธิตศูนย์ปฏิบัติการ"
              description="ส่วนนี้ใช้ชุดข้อมูลสมมติเพื่อแสดงกราฟและตาราง ไม่ถูกนับรวมกับผลของคุณ และไม่ใช่เหตุการณ์จริง"
            />
            <Button variant="outline" size="sm" asChild>
              <Link href="/trends">
                <TrendingUp aria-hidden="true" /> เปิดแนวโน้มเต็ม
              </Link>
            </Button>
          </div>
          <DemoBanner className="mt-3" />

          <div className="mt-4 grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <Card className="min-w-0 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-bold text-ink">ปริมาณการตรวจและสัญญาณเสี่ยง · 14 วัน</h2>
                  <p className="mt-0.5 text-[10.5px] text-muted">ชุดข้อมูลตัวอย่างประจำช่วง 25 พ.ย. – 8 ธ.ค.</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="unverified" className="px-2 py-0 text-[9px]">
                    ตัวอย่าง
                  </Badge>
                  <span className="hidden items-center gap-2 text-[9px] text-muted sm:flex">
                    <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" /> ทั้งหมด
                    <span className="ml-1 size-1.5 rounded-full bg-misleading" aria-hidden="true" /> เสี่ยง
                  </span>
                </div>
              </div>
              <TrendChart
                data={DEMO_TREND}
                height={250}
                ariaLabel="จำนวนการตรวจและสัญญาณเสี่ยงรายวัน จากชุดข้อมูลตัวอย่าง"
                className="mt-4"
              />
            </Card>

            <div className="space-y-5">
              <Card className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[13.5px] font-bold text-ink">สถานะในชุดตัวอย่าง</h2>
                  <Badge variant="unverified" className="px-2 py-0 text-[9px]">
                    ตัวอย่าง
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
                    centerValue={(Object.values(DEMO_STATUS_COUNTS).reduce((sum, value) => sum + value, 0) / 1000).toFixed(1) + "K"}
                    centerLabel="รายการตัวอย่าง"
                    size={136}
                  />
                  <p className="mt-3 border-t border-border pt-2 text-[9px] leading-relaxed text-muted-light">
                    ตัวเลขนี้เป็นข้อมูลสมมติเพื่อทดลองหน้าจอ ไม่ใช่สถิติของประเทศไทยหรือผลการตรวจจริง
                  </p>
                </div>
              </Card>
            </div>
          </div>

          <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <Card className="min-w-0 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-bold text-ink">หมวดเนื้อหาในชุดตัวอย่าง</h2>
                  <p className="mt-0.5 text-[10.5px] text-muted">สัดส่วนจำนวนรายการตามหมวด</p>
                </div>
                <Badge variant="unverified" className="px-2 py-0 text-[9px]">
                  ตัวอย่าง
                </Badge>
              </div>
              <div className="mt-4 space-y-3">
                {DEMO_CATEGORY_COUNTS.map((item) => {
                  const max = Math.max(...DEMO_CATEGORY_COUNTS.map((row) => row.value));
                  return (
                    <div key={item.category}>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-[10.5px] font-medium text-ink-soft">
                          <span
                            className="size-2 rounded-full"
                            style={{ backgroundColor: CATEGORIES[item.category].hex }}
                            aria-hidden="true"
                          />
                          {CATEGORIES[item.category].label}
                        </span>
                        <span className="num text-[10px] font-semibold text-ink">
                          {item.value.toLocaleString("th-TH")}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className="h-full rounded-full transition-[width] duration-500"
                          style={{
                            width: `${Math.max(4, (item.value / max) * 100)}%`,
                            backgroundColor: CATEGORIES[item.category].hex,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="min-w-0 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[13.5px] font-bold text-ink">สัญญาณตัวอย่างล่าสุด</h2>
                  <p className="mt-0.5 text-[10px] text-muted">คลิกเพื่อดูแผนที่ตามจังหวัด</p>
                </div>
                <Badge variant="unverified" className="px-2 py-0 text-[9px]">
                  ตัวอย่าง
                </Badge>
              </div>
              <ul className="mt-2 divide-y divide-border/70">
                {DEMO_ALERTS.slice(0, 4).map((alert) => (
                  <li key={alert.id}>
                    <Link
                      href="/heatmap"
                      className="group flex items-start gap-2.5 rounded-md py-2.5 transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="mt-0.5">
                        <VerdictBadge verdict={alert.verdict} showIcon={false} className="px-1.5 py-0 text-[8.5px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-[10.5px] font-medium leading-snug text-ink group-hover:text-primary">
                          {alert.title}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[9px] text-muted">
                          {alert.province} · {alert.channel} · {demoAgo(alert.hoursAgo)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}

      <div className="mt-8 grid gap-3 md:grid-cols-3">
        {[
          {
            icon: Clock3,
            title: "บันทึกล่าสุดในเครื่อง",
            body:
              latestAudit.length > 0
                ? `กิจกรรมล่าสุด: ${latestAudit[0].action} · ${latestAudit[0].detail.slice(0, 80)}`
                : "ยังไม่มีกิจกรรมที่บันทึกในเครื่อง การเปลี่ยนแปลงการตั้งค่าและประวัติจะแสดงในหน้าจัดการระบบ",
            href: "/admin",
            cta: "ดูกิจกรรม",
          },
          {
            icon: BadgeCheck,
            title: "ตรวจสอบโดเมนก่อนแชร์",
            body: "ใช้เครื่องตรวจชั้นโดเมนแบบไม่เปิดเนื้อหาในหน้าคลังแหล่งข้อมูล พร้อมนิยาม .go.th และโดเมนที่ระบบรู้จัก",
            href: "/evidence",
            cta: "เปิดคลังแหล่งข้อมูล",
          },
          {
            icon: TriangleAlert,
            title: "อ่านผลให้ถูกความหมาย",
            body: "คะแนนสัญญาณไม่ใช่ความน่าจะเป็นของความจริง และ “พบแหล่งอ้างอิง” คือการพบบทความที่สนับสนุน ไม่ใช่คำรับรองของระบบ",
            href: "/evidence#verdicts",
            cta: "อ่านนิยาม",
          },
        ].map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="group rounded-xl border border-border bg-white p-4 transition-colors hover:border-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between">
              <item.icon className="size-4 text-primary" aria-hidden="true" />
              <ArrowUpRight className="size-3.5 text-muted-light group-hover:text-primary" aria-hidden="true" />
            </div>
            <p className="mt-3 text-[12px] font-semibold text-ink">{item.title}</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{item.body}</p>
            <p className="mt-2 text-[10px] font-semibold text-primary">{item.cta}</p>
          </Link>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <StatusLegend />
        </div>
        <p className="font-display text-[9px] uppercase tracking-[0.12em] text-muted-light">
          Today · {formatThaiDate(new Date())}
        </p>
      </div>
    </PageContainer>
  );
}
