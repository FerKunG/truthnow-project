import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  FileSearch,
  Info,
  Layers3,
  LockKeyhole,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PageContainer, PageHeader } from "@/components/page";
import { ScanComposer } from "@/components/scanner/scan-composer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AnalysisDisclaimer } from "@/components/shared";
import { VerdictIcon } from "@/components/verdict";
import { RecentScansRail } from "@/components/recent-scans";
import { SAMPLE_CLAIMS } from "@/data/demo";
import { VERDICTS } from "@/lib/constants";
import type { Verdict } from "@/lib/types";
import { ENGINE_VERSION } from "@/lib/constants";

export const metadata: Metadata = {
  title: "สแกนข้อความและลิงก์",
  description:
    "วิเคราะห์ข้อกล่าวอ้างด้วยกติกาที่อธิบายได้ในเบราว์เซอร์ พร้อมค้นบทความ Fact Check ที่เกี่ยวข้องเมื่อเชื่อมต่อฐานข้อมูล",
};

export default async function ScannerPage({
  searchParams,
}: {
  searchParams: Promise<{ sample?: string | string[] }>;
}) {
  const params = await searchParams;
  const sampleId = Array.isArray(params.sample) ? params.sample[0] : params.sample;
  const sample = SAMPLE_CLAIMS.find((item) => item.id === sampleId);

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Smart capture · วิเคราะห์ในเครื่อง"
        title={
          <>
            ตรวจข้อกล่าวอ้าง
            <span className="text-gradient-blue"> อย่างมีคำอธิบาย</span>
          </>
        }
        description="วางข้อความ ลิงก์ หรือแคปชันที่ต้องการตรวจ ระบบจะแยกข้อกล่าวอ้าง ตรวจสัญญาณชี้นำ จำแนกชั้นของแหล่งอ้างอิง และค้นบทความ Fact Check ที่เกี่ยวข้องเมื่อฐานข้อมูลถูกเชื่อมต่อ"
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/history">
                <Layers3 aria-hidden="true" /> ประวัติการตรวจ
              </Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/evidence">
                <FileSearch aria-hidden="true" /> แหล่งข้อมูล
              </Link>
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[
          { icon: LockKeyhole, label: "วิเคราะห์ข้อความในเครื่อง" },
          { icon: Sparkles, label: "อธิบายทุกสัญญาณ" },
          { icon: ShieldCheck, label: "ไม่สร้างหลักฐานขึ้นเอง" },
        ].map((item) => (
          <span
            key={item.label}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1 text-[10.5px] font-medium text-muted"
          >
            <item.icon className="size-3 text-primary" aria-hidden="true" />
            {item.label}
          </span>
        ))}
        <span className="ml-auto hidden font-display text-[9.5px] uppercase tracking-[0.12em] text-muted-light sm:block">
          Engine {ENGINE_VERSION}
        </span>
      </div>

      {sample && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-blue-200 bg-secondary/60 px-3.5 py-2.5 text-[11.5px] text-secondary-foreground">
          <Badge variant="unverified" className="px-1.5 py-0">
            ข้อความตัวอย่าง
          </Badge>
          <span className="font-medium">โหลดตัวอย่าง “{sample.label}” แล้ว</span>
          <span className="text-muted">— แก้ไขข้อความหรือกดวิเคราะห์ได้เลย</span>
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          <ScanComposer
            key={sample?.id ?? "blank"}
            initialText={sample?.text ?? ""}
            className="min-w-0"
          />
          <AnalysisDisclaimer />
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: ScanSearch,
                title: "1 · แยกข้อกล่าวอ้าง",
                text: "ค้นประโยคที่สามารถตรวจสอบได้ ไม่วิเคราะห์ทั้งหน้าเว็บ",
              },
              {
                icon: ShieldCheck,
                title: "2 · ตรวจสัญญาณ",
                text: "เทียบกับกติกาภาษาและชั้นของโดเมนที่คุณให้มา",
              },
              {
                icon: FileSearch,
                title: "3 · เปิดทางตรวจต่อ",
                text: "แสดงแหล่งค้นหาจริงและขั้นตอน SIFT โดยไม่แต่งหลักฐาน",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-lg border border-border bg-white/70 p-3.5">
                <item.icon className="size-4 text-primary" aria-hidden="true" />
                <p className="mt-2 text-[12px] font-semibold text-ink">{item.title}</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[12.5px] font-semibold text-ink">สถานะที่ระบบใช้</h2>
              <Info className="size-3.5 text-muted" aria-hidden="true" />
            </div>
            <ul className="mt-3 space-y-2.5">
              {(Object.keys(VERDICTS) as Verdict[]).map((verdict) => (
                <li key={verdict} className="flex gap-2.5">
                  <span className="mt-0.5 shrink-0">
                    <span className={`inline-flex size-5 items-center justify-center rounded-full ${VERDICTS[verdict].surface} ${VERDICTS[verdict].text}`}>
                      <VerdictIcon verdict={verdict} className="size-3" />
                    </span>
                  </span>
                  <span className="min-w-0">
                    <span className={`text-[11.5px] font-semibold ${VERDICTS[verdict].text}`}>
                      {VERDICTS[verdict].label}
                    </span>
                    <span className="mt-0.5 block text-[10px] leading-relaxed text-muted">
                      {VERDICTS[verdict].description}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/evidence#verdicts"
              className="mt-3 inline-flex items-center gap-0.5 text-[10.5px] font-medium text-primary hover:underline"
            >
              อ่านนิยามฉบับเต็ม <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          </Card>

          <Card className="p-4">
            <h2 className="text-[12.5px] font-semibold text-ink">ขอบเขตที่ควรรู้</h2>
            <ul className="mt-2.5 space-y-2 text-[10.5px] leading-relaxed text-muted">
              <li className="flex gap-2">
                <span className="mt-1 size-1 shrink-0 rounded-full bg-muted-light" />
                ไม่ดึงเนื้อหาจากเว็บหรือโซเชียล และไม่ตรวจว่าลิงก์นั้นเปิดได้จริง
              </li>
              <li className="flex gap-2">
                <span className="mt-1 size-1 shrink-0 rounded-full bg-muted-light" />
                คะแนนคือ “สัญญาณชี้นำ” ไม่ใช่ความน่าจะเป็นของความจริง
              </li>
              <li className="flex gap-2">
                <span className="mt-1 size-1 shrink-0 rounded-full bg-muted-light" />
                โดเมนทางการยืนยันเพียงที่อยู่เว็บ ไม่ได้ยืนยันเนื้อหาปลายทาง
              </li>
            </ul>
          </Card>

          <RecentScansRail />
        </aside>
      </div>
    </PageContainer>
  );
}
