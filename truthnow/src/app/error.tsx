"use client";

import { useEffect } from "react";
import { CircleAlert, RefreshCw, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Keep the error in the console for local debugging. No data leaves the browser.
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-dvh place-items-center bg-background px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 text-center shadow-card sm:p-8">
        <div className="flex justify-center">
          <Logo href="/" />
        </div>
        <span className="mx-auto mt-6 grid size-12 place-items-center rounded-xl bg-misleading-bg text-misleading-strong">
          <CircleAlert className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-[20px] font-bold tracking-[-0.02em] text-ink">
          เกิดข้อผิดพลาดในหน้านี้
        </h1>
        <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
          ข้อมูลในเบราว์เซอร์ของคุณยังอยู่ครบ ลองโหลดหน้านี้ใหม่
          หรือกลับไปเริ่มจากศูนย์ปฏิบัติการ
        </p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <Button onClick={reset}>
            <RefreshCw aria-hidden="true" /> ลองใหม่
          </Button>
          <Button variant="outline" asChild>
            <a href="/dashboard">
              <Undo2 aria-hidden="true" /> กลับศูนย์ปฏิบัติการ
            </a>
          </Button>
        </div>
        {error.digest && (
          <p className="mt-4 font-display text-[9px] uppercase tracking-[0.1em] text-muted-light">
            digest · {error.digest}
          </p>
        )}
        <p className="mt-4 border-t border-border pt-3 text-[9.5px] leading-relaxed text-muted-light">
          ข้อผิดพลาดนี้ไม่ถูกส่งออกจากเครื่อง TruthNOW ไม่มีการเก็บข้อมูลวิเคราะห์บนเซิร์ฟเวอร์
        </p>
      </div>
    </div>
  );
}
