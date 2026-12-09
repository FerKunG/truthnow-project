"use client";

import Link from "next/link";
import { ArrowRight, Clock3, History } from "lucide-react";
import { VerdictBadge } from "@/components/verdict";
import { TimeAgo } from "@/components/time-ago";
import { useApp } from "@/lib/store";
import { Skeleton } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export function RecentScansRail({
  limit = 3,
  className,
  title = "ตรวจล่าสุดของคุณ",
}: {
  limit?: number;
  className?: string;
  title?: string;
}) {
  const { scans, hydrated } = useApp();
  const recent = scans.slice(0, limit);

  return (
    <div className={cn("rounded-xl border border-border bg-white p-4 shadow-card", className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock3 className="size-3.5 text-muted" aria-hidden="true" />
          <h2 className="text-[12.5px] font-semibold text-ink">{title}</h2>
        </div>
        <Link
          href="/history"
          className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-primary hover:underline"
        >
          ทั้งหมด <ArrowRight className="size-3" aria-hidden="true" />
        </Link>
      </div>

      {!hydrated ? (
        <div className="mt-3 space-y-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : recent.length === 0 ? (
        <div className="mt-3 rounded-lg border border-dashed border-border bg-subtle/60 px-3 py-5 text-center">
          <History className="mx-auto size-4 text-muted-light" aria-hidden="true" />
          <p className="mt-2 text-[11px] font-medium text-ink">ยังไม่มีประวัติ</p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
            ผลการสแกนจะถูกเก็บไว้ในเบราว์เซอร์นี้
          </p>
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-border/70">
          {recent.map((scan) => (
            <li key={scan.id}>
              <Link
                href={`/truth-card?id=${encodeURIComponent(String(scan.id ?? ""))}`}
                className="group flex flex-col gap-1 rounded-md py-2.5 transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="line-clamp-2 text-[11.5px] font-medium leading-snug text-ink group-hover:text-primary">
                  {scan.claim}
                </span>
                <span className="flex flex-wrap items-center gap-1.5">
                  <VerdictBadge verdict={scan.verdict} />
                  <TimeAgo date={scan.createdAt} className="text-[9.5px] text-muted" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
