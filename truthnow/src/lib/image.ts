import * as exifr from "exifr";
import type { ImageReport, ImageSignal, Sensitivity } from "@/lib/types";
import { analyzeClaim } from "@/lib/analysis";
import type { AnalysisResult } from "@/lib/types";

export const IMAGE_MAX_BYTES = 8 * 1024 * 1024;
export const IMAGE_ACCEPTED = ["image/png", "image/jpeg", "image/webp"];

export function validateImageFile(file: File): string | null {
  if (!IMAGE_ACCEPTED.includes(file.type)) {
    return "รองรับเฉพาะไฟล์ PNG, JPG และ WEBP";
  }
  if (file.size > IMAGE_MAX_BYTES) {
    return "ไฟล์ใหญ่เกิน 8 MB — ลองย่อขนาดก่อนอัปโหลด";
  }
  if (file.size === 0) {
    return "ไฟล์ว่างเปล่า กรุณาเลือกไฟล์ใหม่";
  }
  return null;
}

async function sha256(file: File): Promise<string> {
  try {
    const buffer = await file.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return "ไม่สามารถคำนวณแฮชได้ในเบราว์เซอร์นี้";
  }
}

function getDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      resolve({ width: 0, height: 0 });
      URL.revokeObjectURL(url);
    };
    image.src = url;
  });
}

const EDITORS = [
  "photoshop",
  "lightroom",
  "snapseed",
  "canva",
  "picsart",
  "pixlr",
  "affinity",
  "gimp",
  "illustrator",
];

const GENERATORS = [
  "midjourney",
  "dall-e",
  "dalle",
  "stable diffusion",
  "firefly",
  "generative fill",
  "imagen",
  "flux",
];

function asDate(value: unknown): Date | null {
  if (value instanceof Date && !Number.isNaN(value.valueOf())) return value;
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    if (!Number.isNaN(date.valueOf())) return date;
  }
  return null;
}

export interface ImageAnalysisBundle {
  report: ImageReport;
  result: AnalysisResult;
}

export async function analyzeImage(
  file: File,
  caption: string,
  options: { sensitivity?: Sensitivity; disabledRules?: string[]; sourceLinks?: string[] } = {},
): Promise<ImageAnalysisBundle> {
  const [{ width, height }, hash] = await Promise.all([
    getDimensions(file),
    sha256(file),
  ]);

  let exif: Record<string, unknown> | null = null;
  try {
    exif = (await exifr.parse(file, {
      tiff: true,
      exif: true,
      gps: true,
      xmp: true,
      iptc: true,
      icc: false,
    })) as Record<string, unknown> | null;
  } catch {
    exif = null;
  }

  const make = typeof exif?.Make === "string" ? exif.Make : undefined;
  const model = typeof exif?.Model === "string" ? exif.Model : undefined;
  const software = typeof exif?.Software === "string" ? exif.Software : undefined;
  const digitalSource =
    typeof exif?.DigitalSourceType === "string"
      ? exif.DigitalSourceType
      : typeof exif?.digitalSourceType === "string"
        ? String(exif.digitalSourceType)
        : undefined;
  const captured =
    asDate(exif?.DateTimeOriginal) ??
    asDate(exif?.CreateDate) ??
    asDate(exif?.ModifyDate);
  const gps =
    typeof exif?.latitude === "number" && typeof exif?.longitude === "number"
      ? { lat: exif.latitude as number, lng: exif.longitude as number }
      : null;

  const metadataFound = Boolean(exif && Object.keys(exif).length > 0);
  const exifFound = Boolean(
    make ||
      model ||
      software ||
      captured ||
      gps ||
      digitalSource ||
      (exif &&
        [
          "DateTimeOriginal",
          "CreateDate",
          "ModifyDate",
          "ExposureTime",
          "FNumber",
          "ISO",
          "ISOSpeedRatings",
          "FocalLength",
          "LensModel",
          "Orientation",
          "ImageDescription",
          "Artist",
          "Copyright",
          "UserComment",
        ].some((key) => exif[key] != null)),
  );
  const camera = [make, model].filter(Boolean).join(" ") || undefined;
  const softwareLower = software?.toLowerCase() ?? "";
  const sourceLower = digitalSource?.toLowerCase() ?? "";
  const isEditor = EDITORS.some((editor) => softwareLower.includes(editor));
  const isGenerator =
    GENERATORS.some((generator) => softwareLower.includes(generator)) ||
    sourceLower.includes("trainedalgorithmicmedia") ||
    sourceLower.includes("compositewithtrainedalgorithmicmedia");

  const signals: ImageSignal[] = [];

  signals.push({
    id: "hash",
    label: "ลายนิ้วมือไฟล์ (SHA-256)",
    status: "neutral",
    detail: hash.startsWith("ไม่")
      ? hash
      : `${hash.slice(0, 20)}… — ใช้เทียบว่าไฟล์เดียวกันถูกส่งต่อหรือไม่ ไม่ได้ยืนยันเนื้อหา`,
  });

  if (exifFound) {
    if (camera) {
      signals.push({
        id: "camera",
        label: "พบข้อมูลอุปกรณ์ถ่ายภาพ",
        status: "positive",
        detail: `${camera} — metadata บอกอุปกรณ์ที่บันทึก แต่แก้ไขหรือปลอมแปลงได้`,
      });
    } else {
      signals.push({
        id: "exif-partial",
        label: "พบ EXIF บางส่วน",
        status: "neutral",
        detail: "ไฟล์มีข้อมูลกำกับ แต่ไม่มีข้อมูลรุ่นกล้องที่อ่านได้ชัดเจน",
      });
    }
  } else if (metadataFound) {
    signals.push({
      id: "metadata-only",
      label: "พบ metadata ของไฟล์ แต่ไม่พบ EXIF ของกล้อง",
      status: "neutral",
      detail:
        "พบข้อมูลระดับไฟล์ เช่น มิติหรือชนิดภาพ แต่ไม่พบข้อมูลอุปกรณ์ วันเวลาถ่าย หรือพิกัด — ไม่ได้ยืนยันว่าใครถ่ายหรือถ่ายเมื่อไร",
    });
  } else {
    signals.push({
      id: "no-exif",
      label: "ไม่พบ EXIF หรือ metadata ที่อ่านได้",
      status: "attention",
      detail:
        "แอปแชท แพลตฟอร์มโซเชียล และภาพแคปหน้าจอมักลบ metadata ออก — การไม่มี EXIF ไม่ได้แปลว่าภาพถูกตัดต่อ",
    });
  }

  if (isGenerator) {
    signals.push({
      id: "ai-metadata",
      label: "Metadata เชื่อมโยงกับเครื่องมือสร้างภาพ",
      status: "attention",
      detail: `พบข้อมูล “${software ?? digitalSource}” — ควรตรวจที่มาและหาภาพต้นฉบับยืนยันก่อนเชื่อ`,
    });
  }

  if (isEditor) {
    signals.push({
      id: "editor",
      label: "พบซอฟต์แวร์แก้ไขภาพ",
      status: "attention",
      detail: `Software: ${software} — การแก้ไขภาพเป็นเรื่องปกติ แต่ควรตรวจว่ามีการตัดต่อเนื้อหาให้เข้าใจผิดหรือไม่`,
    });
  }

  if (width > 0 && height > 0 && (width < 600 || height < 600)) {
    signals.push({
      id: "low-res",
      label: "ความละเอียดต่ำ",
      status: "attention",
      detail: `${width} × ${height} px — ภาพความละเอียดต่ำตรวจร่องรอยการตัดต่อได้ยากขึ้น`,
    });
  }

  if (gps) {
    signals.push({
      id: "gps",
      label: "มีพิกัดในไฟล์",
      status: "attention",
      detail: `พบพิกัดประมาณ ${gps.lat.toFixed(3)}, ${gps.lng.toFixed(3)} — อย่าแชร์ภาพพร้อมพิกัดหากเป็นข้อมูลส่วนตัว`,
    });
  }

  if (captured && captured.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
    signals.push({
      id: "future-date",
      label: "วันที่ในไฟล์อยู่ในอนาคต",
      status: "attention",
      detail: "วันที่ถ่ายหรือแก้ไขไม่สอดคล้องกับเวลาปัจจุบัน ควรตรวจเวลาของอุปกรณ์และต้นฉบับ",
    });
  }

  const expectedExtension = file.name.split(".").pop()?.toLowerCase();
  const mimeExtension =
    file.type === "image/png" ? "png" : file.type === "image/jpeg" ? "jpg" : "webp";
  if (
    expectedExtension &&
    !["jpeg", "jpg"].includes(expectedExtension) &&
    expectedExtension !== mimeExtension
  ) {
    signals.push({
      id: "extension-mismatch",
      label: "นามสกุลไฟล์ไม่ตรงกับชนิดไฟล์",
      status: "attention",
      detail: `ชื่อไฟล์ลงท้าย .${expectedExtension} แต่ชนิดจริงคือ ${file.type}`,
    });
  }

  const notes = [
    "ระบบตรวจได้เฉพาะข้อมูลไฟล์และ metadata ภายในเบราว์เซอร์",
    "ไม่มีการค้นภาพย้อนกลับ ไม่ได้ระบุว่าภาพนี้มาจากเหตุการณ์ใด และไม่ยืนยันความถูกต้องของเนื้อหา",
    isGenerator
      ? "พบสัญญาณ metadata ที่เกี่ยวกับการสร้างภาพด้วย AI — ควรตรวจต้นฉบับก่อนแชร์"
      : exifFound
        ? "EXIF ในไฟล์แก้ไขหรือปลอมแปลงได้ — ควรเทียบกับต้นฉบับและบริบทแรกที่ภาพปรากฏ"
        : "ไม่พบ EXIF ของกล้อง — ควรขอไฟล์ต้นฉบับหรือตรวจภาพย้อนกลับด้วยเครื่องมือภายนอก",
  ].join(" · ");

  const report: ImageReport = {
    fileName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    width,
    height,
    hash,
    exifFound,
    metadataFound,
    capturedAt: captured?.toISOString(),
    camera,
    software,
    hasGps: Boolean(gps),
    signals,
    notes,
  };

  const trimmedCaption = caption.trim();
  let result = analyzeClaim(trimmedCaption, {
    sensitivity: options.sensitivity,
    disabledRules: options.disabledRules,
    links: options.sourceLinks,
  });

  if (trimmedCaption.length < 24) {
    result = {
      ...result,
      verdict: "insufficient",
      riskScore: 0,
      confidence: 42,
      claim: trimmedCaption || `ตรวจไฟล์ภาพ ${file.name}`,
      summary:
        "วิเคราะห์ metadata ของไฟล์แล้ว แต่ไม่มีข้อกล่าวอ้างหรือบริบทที่ตรวจสอบได้จากข้อความ — ไฟล์ภาพเพียงอย่างเดียวไม่พอที่จะยืนยันว่าเป็นภาพจริงจากเหตุการณ์ใด",
    };
  } else {
    result = {
      ...result,
      summary: `${result.summary} อย่างไรก็ดี ผลนี้ไม่ได้ยืนยันความถูกต้องของไฟล์ภาพหรือบริบทของภาพ`,
    };
  }

  return { report, result };
}

export function formatImageBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
