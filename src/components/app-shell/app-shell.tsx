"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";
import { Sidebar } from "@/components/app-shell/sidebar";
import { Topbar } from "@/components/app-shell/topbar";
import { CommandPalette } from "@/components/app-shell/command-palette";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setCommandOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <div className="min-h-dvh bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-white/[0.06] lg:block">
        <Sidebar />
      </aside>

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent
          hideClose
          className="left-0 top-0 h-dvh max-h-dvh w-[86vw] max-w-[320px] translate-x-0 translate-y-0 gap-0 rounded-none border-0 p-0 data-[state=open]:animate-fade-in"
        >
          <DialogTitle className="sr-only">เมนูหลัก</DialogTitle>
          <DialogDescription className="sr-only">
            เลือกหน้าที่ต้องการเปิดใน TruthNOW
          </DialogDescription>
          <Sidebar mobile onNavigate={() => setMobileOpen(false)} />
          <DialogClose asChild>
            <button
              type="button"
              className="absolute right-3 top-4 grid size-9 place-items-center rounded-md bg-white/[0.08] text-white/70 transition-colors hover:bg-white/[0.14] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              aria-label="ปิดเมนูหลัก"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </DialogClose>
        </DialogContent>
      </Dialog>

      <div className="flex min-h-dvh flex-col lg:pl-[264px]">
        <Topbar
          onOpenMobile={() => setMobileOpen(true)}
          onOpenCommand={() => setCommandOpen(true)}
        />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <footer className="mt-auto border-t border-border/70 px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1560px] flex-col gap-2 text-[10.5px] leading-relaxed text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-display font-semibold tracking-tight text-ink">TruthNOW</span>
              <span className="mx-1.5 text-border-strong">·</span>
              ผลวิเคราะห์คือสัญญาณภาษาและข้อมูลไฟล์ ไม่ใช่คำตัดสินข้อเท็จจริง
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Link href="/#methodology" className="transition-colors hover:text-ink">
                ระเบียบวิธี
              </Link>
              <Link href="/evidence" className="transition-colors hover:text-ink">
                แหล่งข้อมูล
              </Link>
              <Link href="/admin" className="transition-colors hover:text-ink">
                ความเป็นส่วนตัว
              </Link>
              <span className="font-display text-[9.5px] uppercase tracking-[0.12em] text-muted-light">
                Local-first · Phase 2
              </span>
            </div>
          </div>
        </footer>
      </div>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}
