"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeInfo,
  CircleAlert,
  FlaskConical,
  Layers3,
  MapPin,
  Radar,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { PageContainer, PageHeader, SectionHeading } from "@/components/page";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Segmented } from "@/components/ui/segmented";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  HeatLegend,
  RegionLegend,
  ThailandHeatmap,
  type HeatMetric,
  type ProvinceDatum,
} from "@/components/heatmap/thailand-heatmap";
import { DemoBanner, StatusLegend } from "@/components/shared";
import { VerdictBadge } from "@/components/verdict";
import { useApp } from "@/lib/store";
import {
  DEMO_ALERTS,
  DEMO_PROVINCE_STATS,
  demoAgo,
} from "@/data/demo";
import { THAILAND_PROVINCES } from "@/data/thailand-map";
import { CATEGORIES, CATEGORY_ORDER, REGIONS } from "@/lib/constants";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const DEFAULT_PROVINCE = "Bangkok Metropolis";

export function HeatmapExplorer() {
  const { settings, updateSettings } = useApp();
  const [metric, setMetric] = useState<HeatMetric>("risk");
  const [region, setRegion] = useState<string>("all");
  const [category, setCategory] = useState<Category | "all">("all");
  const [selected, setSelected] = useState<string>(DEFAULT_PROVINCE);

  const filtered = useMemo(() => {
    const next: Record<string, ProvinceDatum> = {};
    for (const [name, datum] of Object.entries(DEMO_PROVINCE_STATS)) {
      const shape = THAILAND_PROVINCES.find((province) => province.name === name);
      if (!shape) continue;
      const regionMatch = region === "all" || shape.region === region;
      const categoryMatch = category === "all" || datum.category === category;
      if (regionMatch && categoryMatch) next[name] = datum;
    }
    return next;
  }, [region, category]);

  const activeProvinces = Object.keys(filtered);
  const selectedDatum = filtered[selected] ?? null;
  const selectedName = selectedDatum ? selected : activeProvinces[0] ?? null;
  const selectedShape = THAILAND_PROVINCES.find(
    (province) => province.name === selectedName,
  );

  const summary = useMemo(() => {
    const entries = Object.entries(filtered);
    const signals = entries.reduce((sum, [, datum]) => sum + datum.signals, 0);
    const highRisk = entries.filter(([, datum]) => datum.risk >= 70).length;
    const regionTotals = new Map<string, number>();
    for (const [name, datum] of entries) {
      const shape = THAILAND_PROVINCES.find((province) => province.name === name);
      if (!shape) continue;
      regionTotals.set(shape.region, (regionTotals.get(shape.region) ?? 0) + datum.signals);
    }
    const topRegion = [...regionTotals.entries()].sort((a, b) => b[1] - a[1])[0];
    return {
      provinces: entries.length,
      signals,
      highRisk,
      topRegion: topRegion?.[0] ?? "—",
      topRegionSignals: topRegion?.[1] ?? 0,
    };
  }, [filtered]);

  const ranking = useMemo(
    () =>
      Object.entries(filtered)
        .map(([name, datum]) => {
          const shape = THAILAND_PROVINCES.find((province) => province.name === name);
          return { name, datum, shape };
        })
        .filter((item) => item.shape)
        .sort((a, b) =>
          metric === "risk"
            ? b.datum.risk - a.datum.risk
            : b.datum.signals - a.datum.signals,
        )
        .slice(0, 8),
    [filtered, metric],
  );

  const provinceAlerts = DEMO_ALERTS.filter(
    (alert) => selectedShape && alert.province === selectedShape.th,
  ).slice(0, 3);

  function enableDemo() {
    updateSettings({ showDemoData: true });
    toast.success("เปิดข้อมูลตัวอย่างสำหรับสาธิตแล้ว", {
      description: "ข้อมูลจะแสดงเฉพาะเบราว์เซอร์นี้",
    });
  }

  if (!settings.showDemoData) {
    return (
      <PageContainer>
        <PageHeader
          eyebrow="Geographic signals"
          title="แผนที่สัญญาณทั่วประเทศ"
          description="ชั้นข้อมูลภูมิศาสตร์ของ TruthNOW ใช้ชุดตัวอย่างสำหรับสาธิต เพราะการสแกนในเครื่องไม่เก็บตำแหน่งที่ตั้งของผู้ใช้"
          actions={
            <Button variant="outline" size="sm" asChild>
              <Link href="/trends">
                <TrendingUp aria-hidden="true" /> ดูแนวโน้ม
              </Link>
            </Button>
          }
        />
        <Card className="mx-auto max-w-2xl p-6 text-center sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
            <MapPin className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-ink">ปิดข้อมูลตัวอย่างอยู่</h2>
          <p className="mx-auto mt-2 max-w-lg text-[12.5px] leading-relaxed text-muted">
            แผนที่นี้ไม่เคยใช้ตำแหน่งจริงของคุณ — เป็นชุดข้อมูลจำลองเพื่อทดลองการอ่านสัญญาณตามจังหวัด
            เปิดข้อมูลตัวอย่างเพื่อสำรวจการทำงาน หรือปิดไว้หากต้องการเห็นเฉพาะข้อมูลในเครื่อง
          </p>
          <div className="mx-auto mt-5 flex max-w-sm items-center justify-between gap-4 rounded-lg border border-border bg-subtle px-4 py-3 text-left">
            <div>
              <p className="text-[12px] font-semibold text-ink">แสดงข้อมูลตัวอย่าง</p>
              <p className="text-[10.5px] text-muted">เปลี่ยนได้ทุกเมื่อในหน้าจัดการระบบ</p>
            </div>
            <Switch
              checked={settings.showDemoData}
              onCheckedChange={enableDemo}
              aria-label="เปิดข้อมูลตัวอย่างสำหรับสาธิต"
            />
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link href="/scanner">
                <Sparkles /> เริ่มสแกนของคุณเอง
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin">ไปที่จัดการระบบ</Link>
            </Button>
          </div>
        </Card>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Geographic signals · ชุดตัวอย่าง"
        title="แผนที่สัญญาณทั่วประเทศ"
        description="สำรวจการกระจายของสัญญาณตัวอย่างตามจังหวัดและหมวดเนื้อหา คลิกจังหวัดเพื่อดูรายละเอียด — แผนที่ใช้ชุดข้อมูลสาธิต ไม่ใช่ตำแหน่งหรือเหตุการณ์จริง"
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/trends">
                <TrendingUp aria-hidden="true" /> ดูแนวโน้ม
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/scanner">
                <Sparkles aria-hidden="true" /> สแกนข้อความ
              </Link>
            </Button>
          </>
        }
      >
        <DemoBanner className="mt-5" />
      </PageHeader>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "จังหวัดในมุมมอง",
            value: summary.provinces.toLocaleString("th-TH"),
            hint: category === "all" && region === "all" ? "ทั้ง 77 จังหวัด" : "ตามตัวกรองที่เลือก",
            icon: MapPin,
            tone: "bg-secondary text-primary",
          },
          {
            label: "สัญญาณตัวอย่างรวม",
            value: summary.signals.toLocaleString("th-TH"),
            hint: "นับเฉพาะชุดข้อมูลสาธิต",
            icon: Radar,
            tone: "bg-secondary text-primary",
          },
          {
            label: "จังหวัดเสี่ยงสูง",
            value: summary.highRisk.toLocaleString("th-TH"),
            hint: "คะแนนความเสี่ยง 70 ขึ้นไป",
            icon: CircleAlert,
            tone: "bg-misleading-bg text-misleading-strong",
          },
          {
            label: "ภูมิภาคที่หนาแน่น",
            value: summary.topRegion,
            hint: `${summary.topRegionSignals} สัญญาณตัวอย่าง`,
            icon: Layers3,
            tone: "bg-unverified-bg text-unverified-strong",
          },
        ].map((stat) => (
          <Card key={stat.label} className="flex items-start gap-3 p-4">
            <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", stat.tone)}>
              <stat.icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10.5px] text-muted">{stat.label}</p>
              <p
                className={cn(
                  "num mt-0.5 font-semibold leading-tight text-ink",
                  stat.value.length > 8 ? "text-[15.5px] leading-snug" : "truncate text-[21px]",
                )}
              >
                {stat.value}
              </p>
              <p className="mt-0.5 text-[9.5px] text-muted-light">{stat.hint}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_370px]">
        <Card className="min-w-0 p-4 sm:p-5">
          <div className="flex flex-col gap-3 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
            <Segmented
              value={metric}
              onChange={setMetric}
              ariaLabel="ตัวชี้วัดบนแผนที่"
              className="h-9"
              itemClassName="h-8 text-[11.5px]"
              options={[
                { value: "risk", label: "ระดับความเสี่ยง" },
                { value: "signals", label: "จำนวนสัญญาณ" },
              ]}
            />
            <div className="flex flex-wrap gap-2">
              <Select
                value={region}
                onValueChange={(value) => {
                  setRegion(value);
                  setSelected(DEFAULT_PROVINCE);
                }}
              >
                <SelectTrigger className="h-9 w-[158px] text-[11.5px]" aria-label="กรองตามภูมิภาค">
                  <SelectValue placeholder="ทุกภูมิภาค" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกภูมิภาค</SelectItem>
                  {REGIONS.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={category}
                onValueChange={(value) => {
                  setCategory(value as Category | "all");
                  setSelected(DEFAULT_PROVINCE);
                }}
              >
                <SelectTrigger className="h-9 w-[158px] text-[11.5px]" aria-label="กรองตามหมวดเนื้อหา">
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
            </div>
          </div>

          <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_190px]">
            <div className="relative min-w-0 rounded-lg border border-border bg-gradient-to-b from-subtle to-white p-2 sm:p-4">
              <ThailandHeatmap
                data={filtered}
                metric={metric}
                selected={selectedName}
                onSelect={setSelected}
              />
              <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
                <HeatLegend metric={metric} />
                <span className="text-[9px] text-muted">
                  คลิกจังหวัดบนแผนที่ หรือเลือกจากรายการด้านขวา
                </span>
                <span className="inline-flex items-center gap-1 font-display text-[8.5px] uppercase tracking-[0.12em] text-muted-light">
                  <FlaskConical className="size-2.5" aria-hidden="true" />
                  Demo dataset
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-lg border border-border bg-subtle/70 p-3">
                <p className="text-[10px] font-medium text-muted">จังหวัดที่เลือก</p>
                {selectedShape && selectedDatum ? (
                  <>
                    <div className="mt-1 flex items-start justify-between gap-2">
                      <p className="text-[14px] font-bold leading-tight text-ink">
                        {selectedShape.th}
                      </p>
                      <Badge variant="unverified" className="px-1.5 py-0 text-[8.5px]">
                        ตัวอย่าง
                      </Badge>
                    </div>
                    <p className="text-[9.5px] text-muted">{selectedShape.region}</p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div className="rounded-md border border-border bg-white p-2">
                        <p className="text-[9px] text-muted">ความเสี่ยง</p>
                        <p className="num text-[16px] font-semibold text-ink">
                          {selectedDatum.risk}
                          <span className="text-[9px] font-normal text-muted">/100</span>
                        </p>
                      </div>
                      <div className="rounded-md border border-border bg-white p-2">
                        <p className="text-[9px] text-muted">สัญญาณ</p>
                        <p className="num text-[16px] font-semibold text-ink">
                          {selectedDatum.signals}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted">
                      <span
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: CATEGORIES[selectedDatum.category].hex }}
                        aria-hidden="true"
                      />
                      หมวดหลัก: {CATEGORIES[selectedDatum.category].label}
                    </div>
                  </>
                ) : (
                  <p className="mt-2 text-[11px] text-muted">ไม่มีจังหวัดในตัวกรองนี้</p>
                )}
              </div>

              <div className="rounded-lg border border-border bg-white p-3">
                <p className="text-[10px] font-medium text-muted">
                  อันดับตาม{metric === "risk" ? "ความเสี่ยง" : "จำนวนสัญญาณ"}
                </p>
                <ol className="mt-2 space-y-1.5">
                  {ranking.map((item, index) => (
                    <li key={item.name}>
                      <button
                        type="button"
                        onClick={() => setSelected(item.name)}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          selectedName === item.name && "bg-secondary",
                        )}
                      >
                        <span className="num w-4 shrink-0 text-[9px] text-muted-light">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[10.5px] font-medium text-ink">
                          {item.shape?.th}
                        </span>
                        <span className="num text-[10px] font-semibold text-ink">
                          {metric === "risk" ? item.datum.risk : item.datum.signals}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </Card>

        <aside className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[13px] font-bold text-ink">สัญญาณในจังหวัดที่เลือก</h2>
              <Badge variant="neutral" className="px-1.5 py-0 text-[8.5px]">
                ตัวอย่าง
              </Badge>
            </div>
            {provinceAlerts.length > 0 ? (
              <ul className="mt-2.5 divide-y divide-border/70">
                {provinceAlerts.map((alert) => (
                  <li key={alert.id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-start gap-2">
                      <span className="mt-1">
                        <VerdictBadge verdict={alert.verdict} showIcon={false} className="px-1.5 py-0 text-[8.5px]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium leading-snug text-ink">
                          {alert.title}
                        </p>
                        <p className="mt-1 text-[9.5px] text-muted">
                          {alert.channel} · {demoAgo(alert.hoursAgo)} · คะแนน {alert.riskScore}/100
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-2.5 rounded-lg border border-dashed border-border px-3 py-4 text-center">
                <BadgeInfo className="mx-auto size-4 text-muted-light" aria-hidden="true" />
                <p className="mt-1.5 text-[10.5px] text-muted">
                  ไม่มีรายการตัวอย่างในจังหวัดนี้
                </p>
              </div>
            )}
            <p className="mt-2 border-t border-border/70 pt-2 text-[9px] leading-relaxed text-muted-light">
              รายการ “ตัวอย่าง” เป็นเรื่องสมมติเพื่อทดลองหน้าจอ ไม่ใช่เหตุการณ์หรือผลตรวจจริง
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              <h2 className="text-[12.5px] font-bold text-ink">วิธีอ่านแผนที่นี้</h2>
            </div>
            <ul className="mt-2.5 space-y-2 text-[10.5px] leading-relaxed text-muted">
              <li className="flex gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                สีคือ “ระดับสัญญาณ” ที่ระบบตรวจพบ ไม่ใช่จำนวนข่าวปลอมหรือคำตัดสินรายจังหวัด
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                การสแกนในเบราว์เซอร์ไม่เก็บตำแหน่งที่ตั้ง แผนที่นี้จึงไม่สะท้อนผู้ใช้จริง
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-light" />
                จังหวัดที่มีค่าสูงควรอ่านร่วมกับหมวดเนื้อหาและบริบท ไม่ใช่ตีตราพื้นที่
              </li>
            </ul>
            <div className="mt-3 rounded-lg border border-blue-200/70 bg-secondary/60 p-2.5">
              <p className="text-[9.5px] leading-relaxed text-ink-soft">
                ระบบไม่ส่งข้อมูลตำแหน่ง ไม่ระบุตัวตน และไม่ใช้แผนที่เพื่อติดตามบุคคล
              </p>
            </div>
          </Card>

          <Card className="p-4">
            <h2 className="text-[12.5px] font-bold text-ink">สถานะผลการตรวจ</h2>
            <p className="mt-1 text-[10px] leading-relaxed text-muted">
              ใช้ชุดคำเดียวกันทั้งระบบ เพื่อไม่ให้สีสับสน
            </p>
            <StatusLegend className="mt-2.5" />
            <RegionLegend className="mt-3 border-t border-border/70 pt-2.5" />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" size="xs" asChild>
                <Link href="/evidence#verdicts">
                  นิยามสถานะ <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="ghost" size="xs" asChild>
                <Link href="/trends">
                  ดูแนวโน้ม <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Card>
        </aside>
      </div>

      <SectionHeading
        className="mt-8"
        eyebrow="Reading the map"
        title="ใช้แผนที่เป็นจุดเริ่มต้น ไม่ใช่ข้อสรุป"
        description="ค่าสูงหมายถึงควรตรวจบริบทเพิ่มขึ้น ไม่ได้หมายความว่าคนในพื้นที่นั้นแพร่ข้อมูลผิด"
      />
      <div className="grid gap-3 md:grid-cols-3">
        {[
          {
            title: "ดูหมวดที่ทำให้ค่าสูง",
            text: "เลือกหมวดเนื้อหาเพื่อดูว่าสัญญาณมาจากสุขภาพ การเงิน ภัยพิบัติ หรือหัวข้ออื่น",
            icon: Layers3,
          },
          {
            title: "เทียบกับแหล่งทางการ",
            text: "ถ้าเป็นประกาศภัยพิบัติหรือสุขภาพ ให้เปิดเว็บหน่วยงานที่เกี่ยวข้องโดยตรง",
            icon: ShieldCheck,
          },
          {
            title: "อย่าใช้ระบุตัวบุคคล",
            text: "แผนที่นี้ไม่ควรถูกใช้เพื่อตีตราหรือติดตามบุคคลหรือกลุ่มใดกลุ่มหนึ่ง",
            icon: CircleAlert,
          },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-border bg-white p-4">
            <item.icon className="size-4 text-primary" aria-hidden="true" />
            <p className="mt-2 text-[12px] font-semibold text-ink">{item.title}</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{item.text}</p>
          </div>
        ))}
      </div>
    </PageContainer>
  );
}
