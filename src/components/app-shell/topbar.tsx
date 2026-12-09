"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  ChevronDown,
  CircleHelp,
  Command,
  ExternalLink,
  FileText,
  History,
  LayoutDashboard,
  Menu,
  ScanLine,
  Search,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/brand";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useApp } from "@/lib/store";
import { PAGE_META } from "@/components/app-shell/nav-config";
import { DEMO_ALERTS, demoAgo } from "@/data/demo";
import { VERDICTS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Topbar({
  onOpenMobile,
  onOpenCommand,
}: {
  onOpenMobile: () => void;
  onOpenCommand: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { scans, settings, hydrated } = useApp();
  const [unread, setUnread] = useState(true);

  const pageKey = pathname.startsWith("/truth-card")
    ? "truth-card"
    : pathname.split("/")[1] || "dashboard";
  const meta = PAGE_META[pageKey] ?? PAGE_META.dashboard;

  useEffect(() => {
    setUnread(true);
  }, [pathname]);

  const localAlerts = scans.filter(
    (scan) => scan.verdict === "misleading" || scan.verdict === "unverified",
  );
  const demoAlerts = settings.showDemoData ? DEMO_ALERTS.slice(0, 3) : [];
  const hasNotifications = demoAlerts.length > 0 || localAlerts.length > 0;

  return (
    <header className="sticky top-0 z-30 flex h-[68px] items-center gap-3 border-b border-border/80 bg-white/85 px-3 backdrop-blur-xl sm:px-5 lg:px-7">
      <Button
        variant="ghost"
        size="icon-sm"
        className="lg:hidden"
        onClick={onOpenMobile}
        aria-label="เปิดเมนูหลัก"
      >
        <Menu />
      </Button>

      <div className="hidden items-center gap-2 md:flex">
        <LogoMark className="size-6 text-navy-900 lg:hidden" />
        <div className="min-w-0">
          <p className="truncate text-[14px] font-semibold leading-tight text-ink">
            {meta.title}
          </p>
          <p className="mt-0.5 hidden text-[10.5px] text-muted-light sm:block">
            TruthNOW / {meta.eyebrow}
          </p>
        </div>
      </div>
      <div className="min-w-0 md:hidden">
        <p className="truncate text-[13.5px] font-semibold text-ink">{meta.title}</p>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenCommand}
          className="hidden h-9 w-[236px] items-center gap-2.5 rounded-md border border-border bg-subtle px-3 text-left text-[12px] text-muted transition-colors hover:border-blue-200 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:flex"
          aria-label="ค้นหาและไปยังหน้าต่าง ๆ"
        >
          <Search className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="flex-1 truncate">ค้นหาหรือไปยัง…</span>
          <kbd className="flex items-center gap-0.5 rounded border border-border bg-white px-1 py-0.5 font-display text-[9.5px] text-muted-light">
            <Command className="size-2.5" aria-hidden="true" />K
          </kbd>
        </button>

        <Button
          variant="ghost"
          size="icon-sm"
          className="xl:hidden"
          onClick={onOpenCommand}
          aria-label="ค้นหาและไปยังหน้าต่าง ๆ"
        >
          <Search />
        </Button>

        <Button asChild size="sm" className="hidden sm:inline-flex">
          <Link href="/scanner">
            <ScanLine aria-hidden="true" />
            สแกนใหม่
          </Link>
        </Button>

        <DropdownMenu onOpenChange={(open) => open && setUnread(false)}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="relative"
              aria-label="การแจ้งเตือน"
            >
              <Bell />
              {unread && hasNotifications && (
                <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-misleading ring-2 ring-white" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[340px] p-0">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <p className="text-[13px] font-semibold text-ink">สัญญาณล่าสุด</p>
                <p className="text-[10.5px] text-muted">
                  {settings.showDemoData ? "รวมข้อมูลตัวอย่างสำหรับสาธิต" : "จากประวัติในเครื่อง"}
                </p>
              </div>
              <Link
                href="/heatmap"
                className="text-[11px] font-medium text-primary hover:underline"
              >
                ดูแผนที่
              </Link>
            </div>
            <div className="max-h-[340px] overflow-y-auto p-1.5">
              {localAlerts.slice(0, 2).map((scan) => (
                <DropdownMenuItem key={scan.id} asChild>
                  <Link href={`/truth-card?id=${encodeURIComponent(String(scan.id ?? ""))}`} className="items-start py-2.5">
                    <span
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full",
                        VERDICTS[scan.verdict].dot,
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium text-ink">
                        {scan.claim}
                      </span>
                      <span className="mt-0.5 block text-[10.5px] text-muted">
                        ผลตรวจในเครื่อง · {VERDICTS[scan.verdict].label}
                      </span>
                    </span>
                  </Link>
                </DropdownMenuItem>
              ))}
              {demoAlerts.map((alert) => (
                <DropdownMenuItem key={alert.id} asChild>
                  <Link href="/heatmap" className="items-start py-2.5">
                    <span
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full",
                        VERDICTS[alert.verdict].dot,
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium text-ink">
                        {alert.title}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-muted">
                        {alert.province} · {demoAgo(alert.hoursAgo)}
                        <span className="rounded bg-unverified-bg px-1 py-px text-[9px] font-medium text-unverified-strong">
                          ตัวอย่าง
                        </span>
                      </span>
                    </span>
                  </Link>
                </DropdownMenuItem>
              ))}
              {!hasNotifications && hydrated && (
                <div className="px-4 py-8 text-center">
                  <Bell className="mx-auto size-5 text-muted-light" aria-hidden="true" />
                  <p className="mt-2 text-[12px] font-medium text-ink">ยังไม่มีสัญญาณใหม่</p>
                  <p className="mt-0.5 text-[11px] text-muted">เริ่มสแกนเพื่อสร้างประวัติในเครื่อง</p>
                </div>
              )}
            </div>
            <div className="border-t border-border bg-subtle px-4 py-2 text-[10px] text-muted">
              รายการ “ตัวอย่าง” ไม่ใช่เหตุการณ์จริง
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="ml-0.5 flex items-center gap-2 rounded-full border border-border bg-white p-0.5 pr-2 transition-colors hover:border-blue-200 hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="TN — เมนูพื้นที่ทำงาน"
            >
              <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-navy-900 to-navy-700 font-display text-[10px] font-bold text-white">
                TN
              </span>
              <ChevronDown className="size-3 text-muted" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="normal-case tracking-normal">
              <span className="block text-[12px] font-semibold text-ink">เดโมเวิร์กสเปซ</span>
              <span className="mt-0.5 block text-[10.5px] font-normal text-muted">
                พื้นที่ทำงานในเบราว์เซอร์นี้
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard">
                <LayoutDashboard /> ภาพรวม
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/history">
                <History /> ประวัติการตรวจ
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/admin">
                <Settings2 /> จัดการระบบ
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/evidence">
                <CircleHelp /> วิธีอ่านผลและแหล่งข้อมูล
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/">
                <ExternalLink /> หน้าแรกผลิตภัณฑ์
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
