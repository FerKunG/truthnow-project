"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CornerDownLeft,
  Search,
  ScanLine,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApp } from "@/lib/store";
import { SAMPLE_CLAIMS } from "@/data/demo";
import { NAV_GROUPS } from "@/components/app-shell/nav-config";
import { cn } from "@/lib/utils";
import { VerdictIcon } from "@/components/verdict";

interface Entry {
  id: string;
  group: string;
  label: string;
  hint?: string;
  href: string;
  icon: LucideIcon;
  verdict?: "verified" | "misleading" | "unverified" | "insufficient";
  keywords?: string;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { scans } = useApp();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setSelected(0);
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  const entries = useMemo<Entry[]>(() => {
    const nav = NAV_GROUPS.flatMap((group) =>
      group.items.map((item) => ({
        id: `nav-${item.key}`,
        group: "ไปที่",
        label: item.label,
        hint: item.description,
        href: item.href,
        icon: item.icon,
        keywords: item.description,
      })),
    );

    const samples = SAMPLE_CLAIMS.map((sample) => ({
      id: `sample-${sample.id}`,
      group: "ลองข้อความตัวอย่าง",
      label: sample.text,
      hint: `${sample.label} · เปิดในสแกนเนอร์`,
      href: `/scanner?sample=${sample.id}`,
      icon: Sparkles,
      keywords: sample.label,
    }));

    const recent = scans.slice(0, 4).map((scan) => ({
      id: `recent-${scan.id}`,
      group: "ตรวจล่าสุด",
      label: scan.claim,
      hint: `${scan.type === "image" ? "ภาพ" : scan.type === "url" ? "ลิงก์" : "ข้อความ"} · ${new Date(scan.createdAt).toLocaleDateString("th-TH")}`,
      href: `/truth-card?id=${encodeURIComponent(String(scan.id ?? ""))}`,
      icon: ScanLine,
      verdict: scan.verdict,
    }));

    return [...nav, ...samples, ...recent];
  }, [scans]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return entries.slice(0, 12);
    return entries
      .filter((entry) =>
        `${entry.label} ${entry.hint ?? ""} ${entry.keywords ?? ""}`
          .toLowerCase()
          .includes(needle),
      )
      .slice(0, 12);
  }, [entries, query]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  function go(entry: Entry | undefined) {
    if (!entry) return;
    onOpenChange(false);
    router.push(entry.href);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelected((current) => (current + 1) % Math.max(1, filtered.length));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelected(
        (current) => (current - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length),
      );
    }
    if (event.key === "Enter") {
      event.preventDefault();
      go(filtered[selected]);
    }
  }

  let lastGroup = "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        className="top-[12%] max-w-xl translate-y-0 gap-0 overflow-hidden p-0 sm:top-[16%]"
      >
        <DialogTitle className="sr-only">ค้นหาและไปยังหน้าต่าง ๆ</DialogTitle>
        <DialogDescription className="sr-only">
          พิมพ์เพื่อค้นหาหน้า ข้อความตัวอย่าง หรือผลการตรวจล่าสุด
        </DialogDescription>
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="ค้นหาหน้า ข้อความตัวอย่าง หรือผลลัพธ์…"
            className="h-14 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted-light"
            aria-label="ค้นหาคำสั่ง"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
            aria-activedescendant={filtered[selected] ? `command-${filtered[selected].id}` : undefined}
          />
          <kbd className="hidden rounded border border-border bg-subtle px-1.5 py-0.5 font-display text-[10px] text-muted sm:inline">
            ESC
          </kbd>
        </div>

        <div
          id="command-results"
          role="listbox"
          aria-label="ผลการค้นหา"
          className="scrollbar-slim max-h-[52vh] overflow-y-auto p-2"
        >
          {filtered.length === 0 && (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-semibold text-ink">ไม่พบผลลัพธ์</p>
              <p className="mt-1 text-xs text-muted">ลองค้นด้วยคำสั้นลง หรือเปิดหน้าสแกนข่าว</p>
            </div>
          )}
          {filtered.map((entry, index) => {
            const isNewGroup = entry.group !== lastGroup;
            lastGroup = entry.group;
            const Icon = entry.icon;
            return (
              <div key={entry.id}>
                {isNewGroup && (
                  <p className="px-2.5 pb-1 pt-3 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-light">
                    {entry.group}
                  </p>
                )}
                <button
                  type="button"
                  id={`command-${entry.id}`}
                  role="option"
                  aria-selected={selected === index}
                  onMouseEnter={() => setSelected(index)}
                  onClick={() => go(entry)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                    selected === index ? "bg-secondary" : "hover:bg-subtle",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-md border",
                      selected === index
                        ? "border-blue-200 bg-white text-primary"
                        : "border-border bg-white text-muted",
                    )}
                  >
                    {entry.verdict ? (
                      <VerdictIcon verdict={entry.verdict} className="size-4" />
                    ) : (
                      <Icon className="size-4" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink">
                      {entry.label}
                    </span>
                    {entry.hint && (
                      <span className="mt-0.5 block truncate text-[11px] text-muted">
                        {entry.hint}
                      </span>
                    )}
                  </span>
                  {selected === index ? (
                    <CornerDownLeft className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="size-3.5 shrink-0 text-muted-light opacity-0" aria-hidden="true" />
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-subtle px-4 py-2.5 text-[11px] text-muted">
          <span className="flex items-center gap-1.5">
            <Sparkles className="size-3.5" aria-hidden="true" />
            ประมวลผลในเครื่อง · ค้นหลักฐานแบบเลือกได้
          </span>
          <span className="hidden items-center gap-1 sm:flex">
            <kbd className="rounded border border-border bg-white px-1 font-display">↑</kbd>
            <kbd className="rounded border border-border bg-white px-1 font-display">↓</kbd>
            เลือก
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
