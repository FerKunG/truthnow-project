"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  FileSearch,
  FlaskConical,
  Menu,
  ScanLine,
  ShieldCheck,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const MARKETING_LINKS = [
  { href: "/#capabilities", label: "ความสามารถ" },
  { href: "/#how-it-works", label: "วิธีทำงาน" },
  { href: "/#map", label: "แผนที่สัญญาณ" },
  { href: "/evidence", label: "คลังแหล่งข้อมูล" },
  { href: "/#methodology", label: "หลักการ" },
];

export function MarketingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] w-full max-w-[1280px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo href="/" />
        <nav aria-label="เมนูหลัก" className="ml-6 hidden items-center gap-1 lg:flex">
          {MARKETING_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-[12.5px] font-medium text-ink-soft transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 sm:flex">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">ศูนย์ปฏิบัติการ</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/scanner">
              <ScanLine aria-hidden="true" /> เริ่มสแกน
            </Link>
          </Button>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          className="ml-auto sm:hidden"
          onClick={() => setOpen(true)}
          aria-label="เปิดเมนู"
        >
          <Menu />
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          hideClose
          className="left-auto right-0 top-0 h-dvh max-h-dvh w-[86vw] max-w-[340px] translate-x-0 translate-y-0 content-start gap-0 rounded-none border-0 p-0 sm:hidden"
        >
          <DialogTitle className="sr-only">เมนูผลิตภัณฑ์</DialogTitle>
          <DialogDescription className="sr-only">
            เลือกหน้าที่ต้องการเปิดใน TruthNOW
          </DialogDescription>
          <div className="flex h-[68px] items-center justify-between border-b border-border px-4">
            <Logo href="/" />
            <DialogClose asChild>
              <Button variant="ghost" size="icon-sm" aria-label="ปิดเมนู">
                <X />
              </Button>
            </DialogClose>
          </div>
          <nav aria-label="เมนูมือถือ" className="p-3">
            {MARKETING_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-3 text-[13.5px] font-medium text-ink-soft transition-colors hover:bg-subtle hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 space-y-2 border-t border-border pt-3">
              <Button variant="outline" className="w-full" asChild>
                <Link href="/dashboard" onClick={() => setOpen(false)}>
                  เปิดศูนย์ปฏิบัติการ <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button className="w-full" asChild>
                <Link href="/scanner" onClick={() => setOpen(false)}>
                  <ScanLine aria-hidden="true" /> เริ่มสแกนข้อกล่าวอ้าง
                </Link>
              </Button>
            </div>
          </nav>
          <div className="mx-3 mt-auto flex items-start gap-2 rounded-lg border border-unverified-border bg-unverified-bg p-3 text-[10px] leading-relaxed text-unverified-strong">
            <FlaskConical className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            ข้อมูลบนแผนที่และแดชบอร์ดบางส่วนเป็นชุดตัวอย่างสำหรับสาธิต ไม่ใช่ข่าวจริง
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto w-full max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo href="/" />
            <p className="mt-3 max-w-xs text-[11.5px] leading-relaxed text-muted">
              พื้นที่ทำงานตรวจสอบข้อกล่าวอ้างที่อธิบายทุกสัญญาณ ทำงานในเบราว์เซอร์
              และไม่สร้างหลักฐานขึ้นเอง
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-subtle px-2 py-0.5 text-[9.5px] text-muted">
                <ShieldCheck className="size-3 text-verified" aria-hidden="true" />
                Local-first
              </span>
              <span className="rounded-full border border-border bg-subtle px-2 py-0.5 text-[9.5px] text-muted">
                Rule-based XAI
              </span>
              <span className="rounded-full border border-border bg-subtle px-2 py-0.5 text-[9.5px] text-muted">
                Phase 2
              </span>
            </div>
          </div>
          <FooterColumn
            title="ผลิตภัณฑ์"
            links={[
              { href: "/scanner", label: "สแกนข่าว" },
              { href: "/verify-image", label: "ตรวจสอบภาพ" },
              { href: "/heatmap", label: "แผนที่ความเสี่ยง" },
              { href: "/trends", label: "แนวโน้มหัวข้อ" },
            ]}
          />
          <FooterColumn
            title="หลักฐาน"
            links={[
              { href: "/evidence", label: "คลังแหล่งข้อมูล" },
              { href: "/history", label: "ประวัติการตรวจ" },
              { href: "/evidence#methodology", label: "ระเบียบวิธี SIFT" },
              { href: "/evidence#verdicts", label: "นิยามสถานะ" },
            ]}
          />
          <FooterColumn
            title="พื้นที่ทำงาน"
            links={[
              { href: "/dashboard", label: "ภาพรวม" },
              { href: "/admin", label: "จัดการระบบ" },
              { href: "/scanner?sample=health-miracle", label: "ตัวอย่าง Truth Card" },
              { href: "/#methodology", label: "ความเป็นส่วนตัว" },
            ]}
          />
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border pt-5 text-[10px] leading-relaxed text-muted sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-2xl">
            <span className="font-semibold text-ink">ข้อจำกัด:</span>{" "}
            ผลวิเคราะห์มาจากกติกาภาษาและชั้นของโดเมนในเครื่อง ไม่ได้เปิดอ่านเนื้อหาเว็บ
            และหลักฐานภายนอกจะถูกค้นเฉพาะเมื่อ deployment ตั้งค่า Fact Check API ไว้
            — คำตัดสินในบทความเป็นของผู้เผยแพร่ ไม่ใช่คำตัดสินทางกฎหมายหรือคำแนะนำทางการแพทย์
            ข้อมูลตัวอย่างทุกจุดถูกกำกับว่า “ตัวอย่าง” และไม่ใช่เหตุการณ์จริง
          </p>
          <p className="shrink-0 font-display text-[9px] uppercase tracking-[0.12em] text-muted-light">
            TruthNOW · {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
  className,
}: {
  title: string;
  links: { href: string; label: string }[];
  className?: string;
}) {
  return (
    <div className={cn(className)}>
      <p className="font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-light">
        {title}
      </p>
      <ul className="mt-2.5 space-y-1.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-[11.5px] text-ink-soft transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <MarketingHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}

export function ExternalProofLinks() {
  const items = [
    { href: "https://www.antifakenewscenter.com/", label: "ศูนย์ต่อต้านข่าวปลอม" },
    { href: "https://www.thaipbs.or.th/verify", label: "Thai PBS Verify" },
    { href: "https://www.who.int/", label: "WHO" },
    { href: "https://toolbox.google.com/factcheck/explorer", label: "Fact Check Explorer" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 text-[10px] text-white/50 transition-colors hover:text-white/80"
        >
          <FileSearch className="size-3" aria-hidden="true" />
          {item.label}
        </a>
      ))}
    </div>
  );
}
