"use client";

import { useEffect, useState } from "react";
import { Check, Circle, RotateCcw } from "lucide-react";
import { SIFT_STEPS } from "@/lib/constants";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function SiftChecklist({ scanId }: { scanId: string }) {
  const storageKey = `truthnow.phase2.sift.${scanId}`;
  const [checked, setChecked] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setChecked(new Set(JSON.parse(raw) as string[]));
    } catch {
      // ignore malformed local state
    }
  }, [storageKey]);

  function toggle(key: string) {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...next]));
      } catch {
        // storage may be unavailable
      }
      return next;
    });
  }

  function reset() {
    setChecked(new Set());
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    toast("รีเซ็ตขั้นตอนตรวจต่อแล้ว");
  }

  const progress = (checked.size / SIFT_STEPS.length) * 100;

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="num text-[12px] font-semibold text-ink">
            {checked.size}/{SIFT_STEPS.length}
          </span>
          <span className="text-[10.5px] text-muted">ขั้นตอนที่ทำแล้ว</span>
        </div>
        {checked.size > 0 && (
          <Button type="button" variant="ghost" size="xs" onClick={reset}>
            <RotateCcw /> รีเซ็ต
          </Button>
        )}
      </div>
      <Progress
        value={progress}
        className="mt-2 h-1.5"
        aria-label="ความคืบหน้าการตรวจต่อตาม SIFT"
      />
      <ol className="mt-3 space-y-2">
        {SIFT_STEPS.map((step, index) => {
          const isDone = checked.has(step.key);
          return (
            <li key={step.key}>
              <button
                type="button"
                onClick={() => toggle(step.key)}
                aria-pressed={isDone}
                className={cn(
                  "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isDone
                    ? "border-verified-border bg-verified-bg/60"
                    : "border-border bg-white hover:bg-subtle",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border",
                    isDone
                      ? "border-verified bg-verified text-white"
                      : "border-border-strong bg-white text-muted-light",
                  )}
                >
                  {isDone ? (
                    <Check className="size-3" aria-hidden="true" />
                  ) : (
                    <Circle className="size-2" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className={cn("text-[12px] font-semibold", isDone ? "text-verified-strong" : "text-ink")}>
                      {index + 1}. {step.title}
                    </span>
                    <span className="font-display text-[9px] uppercase tracking-[0.08em] text-muted-light">
                      {step.en}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[10.5px] leading-relaxed text-muted">
                    {step.description}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
