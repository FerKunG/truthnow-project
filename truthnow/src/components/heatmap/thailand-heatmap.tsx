"use client";

import { useMemo, useState } from "react";
import { THAILAND_PROVINCES, THAILAND_VIEWBOX } from "@/data/thailand-map";
import type { Category } from "@/lib/types";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface ProvinceDatum {
  signals: number;
  risk: number;
  category: Category;
}

export type HeatMetric = "risk" | "signals";

const RISK_BINS = [
  { min: 0, max: 39, color: "#DCEBFA", label: "ต่ำ (0–39)" },
  { min: 40, max: 54, color: "#A9CBFF", label: "ปานกลาง (40–54)" },
  { min: 55, max: 69, color: "#5EA0FF", label: "สูง (55–69)" },
  { min: 70, max: 84, color: "#F2A93B", label: "สูงมาก (70–84)" },
  { min: 85, max: 100, color: "#D92D3A", label: "วิกฤต (85–100)" },
];

export function heatColor(metric: HeatMetric, datum?: ProvinceDatum): string {
  if (!datum) return "#EDF2F8";
  if (metric === "signals") {
    if (datum.signals >= 24) return "#1677FF";
    if (datum.signals >= 18) return "#5EA0FF";
    if (datum.signals >= 12) return "#A9CBFF";
    if (datum.signals >= 7) return "#D7E7FF";
    return "#EAF2FF";
  }
  const bin = RISK_BINS.find(
    (item) => datum.risk >= item.min && datum.risk <= item.max,
  );
  return bin?.color ?? "#DCEBFA";
}

export function HeatLegend({
  metric,
  className,
}: {
  metric: HeatMetric;
  className?: string;
}) {
  const bins =
    metric === "risk"
      ? RISK_BINS
      : [
          { min: 0, max: 6, color: "#EAF2FF", label: "1–6" },
          { min: 7, max: 11, color: "#D7E7FF", label: "7–11" },
          { min: 12, max: 17, color: "#A9CBFF", label: "12–17" },
          { min: 18, max: 23, color: "#5EA0FF", label: "18–23" },
          { min: 24, max: 99, color: "#1677FF", label: "24+" },
        ];
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5", className)}>
      {bins.map((bin) => (
        <span key={bin.label} className="inline-flex items-center gap-1.5 text-[10px] text-muted">
          <span
            className="size-2.5 rounded-[3px] border border-black/5"
            style={{ backgroundColor: bin.color }}
            aria-hidden="true"
          />
          {bin.label}
        </span>
      ))}
    </div>
  );
}

export function ThailandHeatmap({
  data,
  metric = "risk",
  selected,
  onSelect,
  className,
  compact = false,
}: {
  data: Record<string, ProvinceDatum>;
  metric?: HeatMetric;
  selected?: string | null;
  onSelect?: (provinceName: string) => void;
  className?: string;
  compact?: boolean;
}) {
  const [hovered, setHovered] = useState<string | null>(null);

  const lookup = useMemo(
    () => new Map(THAILAND_PROVINCES.map((province) => [province.name, province])),
    [],
  );

  const tooltipProvince = hovered ?? selected ?? null;
  const tooltipDatum = tooltipProvince ? data[tooltipProvince] : undefined;
  const tooltipShape = tooltipProvince ? lookup.get(tooltipProvince) : undefined;

  const tooltipX = tooltipShape ? (tooltipShape.cx / 491) * 100 : 0;
  const tooltipY = tooltipShape ? (tooltipShape.cy / 880) * 100 : 0;

  return (
    <div className={cn("relative", className)}>
      <svg
        viewBox={THAILAND_VIEWBOX}
        role="img"
        aria-label={`แผนที่ประเทศไทยแสดง${metric === "risk" ? "ระดับความเสี่ยงของสัญญาณ" : "จำนวนสัญญาณ"}รายจังหวัด จากชุดข้อมูลตัวอย่างสำหรับสาธิต`}
        className="h-auto w-full overflow-visible"
      >
        <defs>
          <filter id="tn-map-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0B1F3A" floodOpacity="0.12" />
          </filter>
        </defs>
        <g filter="url(#tn-map-shadow)" aria-hidden="true">
          {THAILAND_PROVINCES.map((province) => {
            const datum = data[province.name];
            const isSelected = selected === province.name;
            const isHovered = hovered === province.name;
            const fill = heatColor(metric, datum);
            const stroke = isSelected ? "#0B1F3A" : isHovered ? "#1677FF" : "#FFFFFF";
            return (
              <path
                key={province.name}
                d={province.d}
                fill={fill}
                stroke={stroke}
                strokeWidth={isSelected ? 1.6 : isHovered ? 1.2 : 0.7}
                strokeLinejoin="round"
                className={cn(
                  "transition-[fill,stroke] duration-150",
                  onSelect && "cursor-pointer",
                )}
                onMouseEnter={() => setHovered(province.name)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelect?.(province.name)}
              />
            );
          })}
        </g>
      </svg>

      {tooltipShape && tooltipDatum && (
        <div
          className={cn(
            "pointer-events-none absolute z-10 w-[178px] -translate-x-1/2 -translate-y-[calc(100%+14px)] rounded-lg border border-white/10 bg-navy-950/95 px-3 py-2.5 text-white shadow-lg backdrop-blur",
            compact && "w-[154px] px-2.5 py-2",
          )}
          style={{ left: `${tooltipX}%`, top: `${tooltipY}%` }}
          role="tooltip"
        >
          <p className="text-[11.5px] font-semibold leading-tight">{tooltipShape.th}</p>
          <p className="mt-0.5 text-[9px] text-white/50">{tooltipShape.region}</p>
          <div className="mt-1.5 grid grid-cols-2 gap-2 border-t border-white/10 pt-1.5 text-[9.5px]">
            <span>
              <span className="block text-white/45">สัญญาณ</span>
              <span className="num font-semibold">{tooltipDatum.signals}</span>
            </span>
            <span>
              <span className="block text-white/45">ความเสี่ยง</span>
              <span className="num font-semibold">{tooltipDatum.risk}/100</span>
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1 text-[9px] text-white/55">
            <span
              className="size-1.5 rounded-full"
              style={{ backgroundColor: CATEGORIES[tooltipDatum.category].hex }}
              aria-hidden="true"
            />
            {CATEGORIES[tooltipDatum.category].short} · ข้อมูลตัวอย่าง
          </p>
        </div>
      )}
    </div>
  );
}

export function RegionLegend({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5", className)}>
      {(Object.keys(CATEGORIES) as Category[]).map((category) => (
        <span
          key={category}
          className="inline-flex items-center gap-1.5 text-[10px] text-muted"
        >
          <span
            className="size-1.5 rounded-full"
            style={{ backgroundColor: CATEGORIES[category].hex }}
            aria-hidden="true"
          />
          {CATEGORIES[category].short}
        </span>
      ))}
    </div>
  );
}
