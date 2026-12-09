"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Info, TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

function useContainerWidth<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(720);

  useEffect(() => {
    if (!ref.current) return;
    const element = ref.current;
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width;
      if (next && next > 0) setWidth(next);
    });
    observer.observe(element);
    setWidth(element.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, []);

  return { ref, width };
}

function smoothPath(points: [number, number][]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0][0]},${points[0][1]}`;
  let path = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length; i += 1) {
    const previous = points[i - 1];
    const current = points[i];
    const midX = (previous[0] + current[0]) / 2;
    path += ` C${midX},${previous[1]} ${midX},${current[1]} ${current[0]},${current[1]}`;
  }
  return path;
}

export interface TrendDatum {
  label: string;
  scanned: number;
  risky: number;
  sourced?: number;
}

export function TrendChart({
  data,
  height = 270,
  className,
  ariaLabel = "แนวโน้มจำนวนการตรวจและสัญญาณเสี่ยง",
}: {
  data: TrendDatum[];
  height?: number;
  className?: string;
  ariaLabel?: string;
}) {
  const { ref, width } = useContainerWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const gradientId = `tn-area-${useId().replace(/:/g, "")}`;

  const padding = {
    left: width < 480 ? 28 : 36,
    right: 12,
    top: 16,
    bottom: 28,
  };
  const plotWidth = Math.max(10, width - padding.left - padding.right);
  const plotHeight = Math.max(10, height - padding.top - padding.bottom);
  const maxValue = Math.max(...data.map((item) => item.scanned), 10);
  const step = plotWidth / Math.max(1, data.length - 1);
  const yMax = Math.ceil((maxValue * 1.12) / 50) * 50;
  const x = (index: number) => padding.left + index * step;
  const y = (value: number) =>
    padding.top + plotHeight - (value / yMax) * plotHeight;

  const scannedPoints = data.map((item, index) => [x(index), y(item.scanned)] as [number, number]);
  const riskyPoints = data.map((item, index) => [x(index), y(item.risky)] as [number, number]);
  const scannedLine = smoothPath(scannedPoints);
  const riskyLine = smoothPath(riskyPoints);
  const areaPath = scannedLine
    ? `${scannedLine} L${x(data.length - 1)},${padding.top + plotHeight} L${x(0)},${padding.top + plotHeight} Z`
    : "";
  const labelStep = width < 520 ? Math.ceil(data.length / 4) : Math.ceil(data.length / 7);
  const activeItem = active !== null ? data[active] : null;
  const tooltipWidth = 142;
  const tooltipX =
    active !== null
      ? Math.min(Math.max(x(active) - tooltipWidth / 2, 4), width - tooltipWidth - 4)
      : 0;

  return (
    <div ref={ref} className={cn("relative w-full", className)}>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`${ariaLabel} มี ${data.length} ช่วงเวลา สูงสุด ${maxValue} รายการ`}
        className="block overflow-visible"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1677FF" stopOpacity="0.22" />
            <stop offset="88%" stopColor="#1677FF" stopOpacity="0.015" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((ratio) => {
          const value = Math.round(yMax * ratio);
          const lineY = padding.top + plotHeight - ratio * plotHeight;
          return (
            <g key={ratio}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={lineY}
                y2={lineY}
                stroke="#E1E8F2"
                strokeDasharray={ratio === 0 ? undefined : "3 5"}
                strokeWidth="1"
              />
              <text
                x={padding.left - 8}
                y={lineY + 3.5}
                textAnchor="end"
                fontSize="9.5"
                fill="#7D8BA0"
                fontFamily="var(--font-space-grotesk), sans-serif"
              >
                {value}
              </text>
            </g>
          );
        })}

        {data.map((item, index) => {
          if (index % labelStep !== 0 && index !== data.length - 1) return null;
          return (
            <text
              key={item.label}
              x={x(index)}
              y={height - 8}
              textAnchor={index === 0 ? "start" : index === data.length - 1 ? "end" : "middle"}
              fontSize="9.5"
              fill="#7D8BA0"
            >
              {item.label}
            </text>
          );
        })}

        {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}
        <path
          d={scannedLine}
          fill="none"
          stroke="#1677FF"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={riskyLine}
          fill="none"
          stroke="#D92D3A"
          strokeWidth="1.9"
          strokeDasharray="1 0"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {active !== null && (
          <g>
            <line
              x1={x(active)}
              x2={x(active)}
              y1={padding.top}
              y2={padding.top + plotHeight}
              stroke="#A9CBFF"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <circle cx={x(active)} cy={y(data[active].scanned)} r="4" fill="#1677FF" stroke="#fff" strokeWidth="2" />
            <circle cx={x(active)} cy={y(data[active].risky)} r="4" fill="#D92D3A" stroke="#fff" strokeWidth="2" />
          </g>
        )}

        {data.map((item, index) => (
          <rect
            key={`hit-${item.label}`}
            x={x(index) - step / 2}
            y={padding.top}
            width={step}
            height={plotHeight}
            fill="transparent"
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
          />
        ))}

        {activeItem && (
          <g transform={`translate(${tooltipX}, ${Math.max(2, padding.top + 2)})`} pointerEvents="none">
            <rect
              width={tooltipWidth}
              height="62"
              rx="8"
              fill="#07152B"
              opacity="0.96"
            />
            <text x="11" y="17" fontSize="9.5" fill="#A9CBFF" fontFamily="var(--font-space-grotesk), sans-serif">
              {activeItem.label}
            </text>
            <circle cx="13" cy="31" r="3" fill="#1677FF" />
            <text x="21" y="34" fontSize="10" fill="#fff">
              ตรวจทั้งหมด {activeItem.scanned}
            </text>
            <circle cx="13" cy="47" r="3" fill="#D92D3A" />
            <text x="21" y="50" fontSize="10" fill="#fff">
              สัญญาณเสี่ยง {activeItem.risky}
            </text>
          </g>
        )}
      </svg>
      <div className="sr-only">
        <table>
          <caption>{ariaLabel}</caption>
          <thead>
            <tr>
              <th scope="col">ช่วงเวลา</th>
              <th scope="col">ตรวจทั้งหมด</th>
              <th scope="col">สัญญาณเสี่ยง</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.label}>
                <th scope="row">{item.label}</th>
                <td>{item.scanned}</td>
                <td>{item.risky}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Sparkline({
  values,
  color = "#1677FF",
  className,
  height = 34,
}: {
  values: number[];
  color?: string;
  className?: string;
  height?: number;
}) {
  const width = 104;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const points: [number, number][] = values.map((value, index) => [
    (index / Math.max(1, values.length - 1)) * width,
    height - 2 - ((value - min) / range) * (height - 4),
  ]);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn("h-auto w-full", className)}
      aria-hidden="true"
    >
      <path
        d={smoothPath(points)}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StatCard({
  label,
  value,
  unit,
  hint,
  icon: Icon,
  tone = "blue",
  delta,
  sparkline,
  className,
}: {
  label: string;
  value: string;
  unit?: string;
  hint: string;
  icon: LucideIcon;
  tone?: "blue" | "red" | "green" | "amber" | "navy";
  delta?: { value: string; positive?: boolean; label?: string };
  sparkline?: number[];
  className?: string;
}) {
  const tones = {
    blue: "bg-secondary text-primary border-blue-100",
    red: "bg-misleading-bg text-misleading border-misleading-border/60",
    green: "bg-verified-bg text-verified-strong border-verified-border/60",
    amber: "bg-unverified-bg text-unverified-strong border-unverified-border/60",
    navy: "bg-navy-900 text-white border-navy-700",
  };
  return (
    <Card className={cn("relative overflow-hidden p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-[12px] font-medium text-muted">{label}</p>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="rounded-full text-muted-light transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`คำอธิบาย: ${label}`}
                >
                  <Info className="size-3.5" aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent>{hint}</TooltipContent>
            </Tooltip>
          </div>
          <p className="mt-2.5 flex items-baseline gap-1">
            <span className="num text-[30px] font-semibold leading-none tracking-[-0.04em] text-ink">
              {value}
            </span>
            {unit && <span className="text-[12px] font-medium text-muted">{unit}</span>}
          </p>
          <div className="mt-2 flex items-center gap-2">
            {delta && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 text-[10.5px] font-semibold",
                  delta.positive ? "text-verified-strong" : "text-misleading-strong",
                )}
              >
                {delta.positive ? (
                  <TrendingUp className="size-3" aria-hidden="true" />
                ) : (
                  <TrendingDown className="size-3" aria-hidden="true" />
                )}
                {delta.value}
              </span>
            )}
            {delta?.label && <span className="text-[10.5px] text-muted">{delta.label}</span>}
          </div>
        </div>
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-lg border",
            tones[tone],
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      {sparkline && sparkline.length > 1 && (
        <div className="mt-4 h-8 opacity-80">
          <Sparkline values={sparkline} color={tone === "red" ? "#D92D3A" : "#1677FF"} height={32} />
        </div>
      )}
    </Card>
  );
}

export function DonutChart({
  segments,
  totalLabel,
  centerValue,
  centerLabel,
  size = 150,
  stroke = 15,
}: {
  segments: { label: string; value: number; color: string }[];
  totalLabel: string;
  centerValue: string;
  centerLabel: string;
  size?: number;
  stroke?: number;
}) {
  const total = Math.max(
    1,
    segments.reduce((sum, segment) => sum + segment.value, 0),
  );
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`${totalLabel}: ${segments.map((segment) => `${segment.label} ${segment.value}`).join(", ")}`}
          className="-rotate-90"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EEF3FA"
            strokeWidth={stroke}
          />
          {segments.map((segment) => {
            const length = (segment.value / total) * circumference;
            const circle = (
              <circle
                key={segment.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={stroke}
                strokeDasharray={`${Math.max(0, length - 2)} ${circumference - Math.max(0, length - 2)}`}
                strokeDashoffset={-offset}
                strokeLinecap="round"
              />
            );
            offset += length;
            return circle;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="num text-[26px] font-semibold leading-none text-ink">
            {centerValue}
          </span>
          <span className="mt-1 text-[10.5px] text-muted">{centerLabel}</span>
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-2.5">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2.5 text-[12px]">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: segment.color }}
              aria-hidden="true"
            />
            <span className="flex-1 truncate text-muted">{segment.label}</span>
            <span className="num text-[11.5px] font-medium text-ink">
              {Math.round((segment.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RiskGauge({
  score,
  size = 156,
  label = "คะแนนสัญญาณ",
}: {
  score: number;
  size?: number;
  label?: string;
}) {
  const stroke = 11;
  const radius = (size - stroke) / 2;
  const circumference = Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const color = clamped >= 70 ? "#D92D3A" : clamped >= 50 ? "#F59E0B" : clamped >= 28 ? "#B45309" : "#0E9F6E";
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size / 2 + 26 }}
      role="img"
      aria-label={`${label} ${score} จาก 100`}
    >
      <svg width={size} height={size / 2 + 14} viewBox={`0 0 ${size} ${size / 2 + 14}`}>
        <path
          d={`M${stroke / 2},${size / 2} A${radius},${radius} 0 0 1 ${size - stroke / 2},${size / 2}`}
          fill="none"
          stroke="#EEF3FA"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d={`M${stroke / 2},${size / 2} A${radius},${radius} 0 0 1 ${size - stroke / 2},${size / 2}`}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(clamped / 100) * circumference} ${circumference}`}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-1 flex flex-col items-center">
        <span className="num text-[30px] font-semibold leading-none text-ink">
          {clamped}
        </span>
        <span className="mt-1 text-[9.5px] text-muted">จาก 100 · {label}</span>
      </div>
    </div>
  );
}
