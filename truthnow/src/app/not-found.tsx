import Link from "next/link";
import { ArrowLeft, Compass, FileSearch, ScanLine } from "lucide-react";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main-content" className="grid min-h-dvh place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="flex justify-center">
          <Logo href="/" />
        </div>
        <div className="mt-6 rounded-2xl border border-border bg-white p-6 text-center shadow-card sm:p-8">
          <p className="font-display text-[54px] font-bold leading-none tracking-[-0.06em] text-blue-500">
            404
          </p>
          <h1 className="mt-3 text-[21px] font-bold tracking-[-0.02em] text-ink">
            ไม่พบหน้าที่คุณกำลังมองหา
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-[11.5px] leading-relaxed text-muted">
            ลิงก์อาจถูกพิมพ์ผิด หรือหน้านี้ยังไม่ได้อยู่ในพื้นที่ทำงาน Phase 2
            — ผลการตรวจของคุณยังอยู่ในเบราว์เซอร์และไม่ถูกลบ
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <Button asChild>
              <Link href="/dashboard">
                <Compass aria-hidden="true" /> ไปศูนย์ปฏิบัติการ
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/scanner">
                <ScanLine aria-hidden="true" /> สแกนข้อความ
              </Link>
            </Button>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] text-muted">
          <Link href="/" className="inline-flex items-center gap-1 transition-colors hover:text-primary">
            <ArrowLeft className="size-3" aria-hidden="true" /> หน้าแรก
          </Link>
          <Link href="/evidence" className="inline-flex items-center gap-1 transition-colors hover:text-primary">
            <FileSearch className="size-3" aria-hidden="true" /> คลังแหล่งข้อมูล
          </Link>
          <Link href="/history" className="inline-flex items-center gap-1 transition-colors hover:text-primary">
            ประวัติการตรวจ
          </Link>
        </div>
      </div>
    </main>
  );
}
