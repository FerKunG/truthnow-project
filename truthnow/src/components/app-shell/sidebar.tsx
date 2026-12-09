"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  CircleDot,
  LockKeyhole,
  Settings2,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { NAV_GROUPS } from "@/components/app-shell/nav-config";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

export function Sidebar({
  onNavigate,
  mobile = false,
}: {
  onNavigate?: () => void;
  mobile?: boolean;
}) {
  const pathname = usePathname();
  const { scans, settings } = useApp();

  return (
    <div className="flex h-full flex-col bg-navy-950 text-white">
      <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-white/[0.07] px-5">
        <Logo dark href="/dashboard" />
        {mobile ? null : (
          <span className="rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 font-display text-[9.5px] font-medium uppercase tracking-[0.14em] text-white/55">
            beta
          </span>
        )}
      </div>

      <nav
        aria-label="เมนูหลัก"
        className="scrollbar-slim flex-1 overflow-y-auto px-3 py-5"
      >
        <div className="space-y-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
                  const Icon = item.icon;
                  return (
                    <li key={item.key}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group relative flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-[13px] font-medium transition-colors",
                          active
                            ? "bg-white/[0.09] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]"
                            : "text-white/60 hover:bg-white/[0.05] hover:text-white",
                        )}
                      >
                        {active && (
                          <span className="absolute inset-y-2 left-0 w-[2.5px] rounded-full bg-blue-400" />
                        )}
                        <Icon
                          className={cn(
                            "size-[17px] shrink-0 transition-colors",
                            active ? "text-blue-300" : "text-white/40 group-hover:text-white/75",
                          )}
                          aria-hidden="true"
                        />
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.key === "history" && scans.length > 0 && (
                          <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-display text-[10px] tabular-nums text-white/60">
                            {scans.length}
                          </span>
                        )}
                        {active && (
                          <span className="size-1 rounded-full bg-blue-300" aria-hidden="true" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-lg border border-white/[0.07] bg-white/[0.035] p-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-blue-500/15 text-blue-300">
              <LockKeyhole className="size-3.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11.5px] font-semibold text-white/85">ข้อมูลอยู่ในเครื่องคุณ</p>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-white/45">
                ข้อความและภาพไม่ถูกส่งออกจากเบราว์เซอร์
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 border-t border-white/[0.07] pt-2.5 text-[10px] text-white/40">
            <CircleDot className="size-3 text-emerald-400" aria-hidden="true" />
            เอนจินทำงานในเครื่อง · {settings.showDemoData ? "เปิดข้อมูลตัวอย่าง" : "ข้อมูลของคุณเท่านั้น"}
          </div>
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/[0.07] p-3">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-white/[0.05]"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-gradient-to-br from-blue-500 to-blue-700 font-display text-[12px] font-bold text-white shadow-[0_0_0_1px_rgba(255,255,255,.1)]">
            TN
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <span className="truncate text-[12.5px] font-semibold text-white/90">
                เดโมเวิร์กสเปซ
              </span>
              <Sparkles className="size-3 text-blue-300" aria-hidden="true" />
            </span>
            <span className="mt-0.5 block truncate text-[10.5px] text-white/40">
              Local-first · ผู้ดูแลเครื่องนี้
            </span>
          </span>
          <Settings2
            className="size-4 text-white/30 transition-colors group-hover:text-white/70"
            aria-hidden="true"
          />
        </Link>
        <p className="mt-2 px-2 font-display text-[9px] uppercase tracking-[0.13em] text-white/25">
          TruthNOW Phase 2 · {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
