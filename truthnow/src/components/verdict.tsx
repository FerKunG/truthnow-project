import {
  BadgeCheck,
  CircleHelp,
  CircleSlash2,
  SearchX,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { VERDICTS } from "@/lib/constants";
import type { Verdict } from "@/lib/types";
import { cn } from "@/lib/utils";

export const VERDICT_ICONS: Record<Verdict, LucideIcon> = {
  verified: BadgeCheck,
  misleading: ShieldAlert,
  unverified: SearchX,
  insufficient: CircleSlash2,
};

export function VerdictIcon({
  verdict,
  className,
}: {
  verdict: Verdict;
  className?: string;
}) {
  const Icon = VERDICT_ICONS[verdict] ?? CircleHelp;
  return <Icon aria-hidden="true" className={cn("size-4", className)} />;
}

export function VerdictBadge({
  verdict,
  className,
  showIcon = true,
  size = "default",
}: {
  verdict: Verdict;
  className?: string;
  showIcon?: boolean;
  size?: "default" | "lg";
}) {
  const meta = VERDICTS[verdict];
  return (
    <Badge
      variant={verdict}
      className={cn(
        size === "lg" && "px-3 py-1 text-[12.5px]",
        className,
      )}
      title={meta.caution}
    >
      {showIcon && <VerdictIcon verdict={verdict} className={size === "lg" ? "size-4" : "size-3.5"} />}
      {meta.label}
    </Badge>
  );
}

export function VerdictDefinition({
  verdict,
  className,
}: {
  verdict: Verdict;
  className?: string;
}) {
  const meta = VERDICTS[verdict];
  const Icon = VERDICT_ICONS[verdict];
  return (
    <div
      className={cn(
        "rounded-lg border p-4",
        meta.border,
        meta.surface,
        className,
      )}
    >
      <div className={cn("flex items-center gap-2 text-sm font-bold", meta.text)}>
        <Icon className="size-4" aria-hidden="true" />
        {meta.label}
      </div>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">
        {meta.description}
      </p>
      <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{meta.caution}</p>
    </div>
  );
}
