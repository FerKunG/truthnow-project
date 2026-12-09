"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  AUDIT_KEY,
  DEFAULT_SETTINGS,
  HISTORY_KEY,
  MAX_HISTORY_HARD_LIMIT,
  SETTINGS_KEY,
} from "@/lib/constants";
import type { AppSettings, AuditEntry, ScanRecord } from "@/lib/types";
import {
  clearPending,
  readPending,
  rememberPending,
  safeRead,
  safeRemove,
  safeWrite,
} from "@/lib/storage";
import { makeId } from "@/lib/scan";
import { RULE_META } from "@/lib/analysis";

interface AppContextValue {
  hydrated: boolean;
  scans: ScanRecord[];
  settings: AppSettings;
  audit: AuditEntry[];
  pending: ScanRecord | null;
  addScan: (scan: ScanRecord) => boolean;
  updateScan: (scan: ScanRecord) => void;
  deleteScan: (id: string) => void;
  clearScans: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleRule: (ruleId: string) => void;
  resetSettings: () => void;
  clearAudit: () => void;
  clearEverything: () => void;
  getScan: (id: string) => ScanRecord | null;
}

const AppContext = createContext<AppContextValue | null>(null);

function normaliseSettings(value: Partial<AppSettings> | null): AppSettings {
  const merged = { ...DEFAULT_SETTINGS, ...(value ?? {}) };
  const validRuleIds = new Set(RULE_META.map((rule) => rule.id));
  return {
    sensitivity: ["relaxed", "balanced", "strict"].includes(merged.sensitivity)
      ? merged.sensitivity
      : "balanced",
    saveHistory: Boolean(merged.saveHistory),
    showDemoData: Boolean(merged.showDemoData),
    evidenceLookup: Boolean(merged.evidenceLookup),
    evidenceSourceMode: ["thai-first", "thai-only", "all"].includes(
      merged.evidenceSourceMode,
    )
      ? merged.evidenceSourceMode
      : "thai-first",
    disabledRules: Array.isArray(merged.disabledRules)
      ? merged.disabledRules.filter((id) => validRuleIds.has(id))
      : [],
    maxHistory: Number.isFinite(merged.maxHistory)
      ? Math.min(MAX_HISTORY_HARD_LIMIT, Math.max(10, Math.round(merged.maxHistory)))
      : DEFAULT_SETTINGS.maxHistory,
  };
}

function normaliseScans(value: unknown): ScanRecord[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is ScanRecord =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as ScanRecord).id === "string" &&
        typeof (item as ScanRecord).createdAt === "string" &&
        typeof (item as ScanRecord).verdict === "string",
    )
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

function normaliseAudit(value: unknown): AuditEntry[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is AuditEntry =>
        Boolean(item) && typeof item === "object" && typeof (item as AuditEntry).id === "string",
    )
    .slice(0, 100);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [pending, setPending] = useState<ScanRecord | null>(null);

  useEffect(() => {
    const storedSettings = safeRead<Partial<AppSettings> | null>(
      "local",
      SETTINGS_KEY,
      null,
    );
    setSettings(normaliseSettings(storedSettings));
    setScans(normaliseScans(safeRead<unknown>("local", HISTORY_KEY, [])));
    setAudit(normaliseAudit(safeRead<unknown>("local", AUDIT_KEY, [])));
    setPending(readPending());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite("local", SETTINGS_KEY, settings);
  }, [settings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite("local", HISTORY_KEY, scans);
  }, [scans, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite("local", AUDIT_KEY, audit);
  }, [audit, hydrated]);

  const pushAudit = useCallback(
    (action: string, detail: string, tone: AuditEntry["tone"] = "neutral") => {
      setAudit((current) =>
        [
          {
            id: makeId("audit"),
            at: new Date().toISOString(),
            action,
            detail,
            tone,
          },
          ...current,
        ].slice(0, 100),
      );
    },
    [],
  );

  const addScan = useCallback(
    (scan: ScanRecord) => {
      rememberPending(scan);
      setPending(scan);
      if (!settings.saveHistory) {
        pushAudit(
          "ตรวจโดยไม่บันทึกประวัติ",
          `ผล ${scan.type === "image" ? "ภาพ" : "ข้อความ"} ถูกเก็บไว้ชั่วคราวในแท็บนี้`,
        );
        return false;
      }
      setScans((current) => {
        const next = [scan, ...current.filter((item) => item.id !== scan.id)].slice(
          0,
          settings.maxHistory,
        );
        return next;
      });
      pushAudit(
        "บันทึกผลการตรวจ",
        `${scan.type === "image" ? "ภาพ" : "ข้อความ"} · ${scan.claim.slice(0, 70)}`,
        scan.verdict === "misleading" ? "warning" : "positive",
      );
      return true;
    },
    [settings.saveHistory, settings.maxHistory, pushAudit],
  );

  const updateScan = useCallback((scan: ScanRecord) => {
    setScans((current) =>
      current.map((item) => (item.id === scan.id ? scan : item)),
    );
    setPending((current) => {
      if (current?.id !== scan.id) return current;
      rememberPending(scan);
      return scan;
    });
  }, []);

  const deleteScan = useCallback(
    (id: string) => {
      setScans((current) => current.filter((scan) => scan.id !== id));
      setPending((current) => (current?.id === id ? null : current));
      pushAudit("ลบผลการตรวจ", "ลบรายการออกจากประวัติในเครื่อง", "warning");
    },
    [pushAudit],
  );

  const clearScans = useCallback(() => {
    setScans([]);
    setPending(null);
    clearPending();
    pushAudit("ล้างประวัติ", "ลบผลการตรวจทั้งหมดในเบราว์เซอร์นี้", "warning");
  }, [pushAudit]);

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setSettings((current) => {
        const next = normaliseSettings({ ...current, ...patch });
        return next;
      });
      pushAudit(
        "เปลี่ยนการตั้งค่า",
        Object.keys(patch)
          .map((key) => {
            const labels: Record<string, string> = {
              sensitivity: "ระดับความไว",
              saveHistory: "บันทึกประวัติ",
              showDemoData: "ข้อมูลตัวอย่าง",
              evidenceLookup: "ค้นหลักฐาน Fact Check",
              maxHistory: "จำนวนประวัติสูงสุด",
              disabledRules: "กติกาที่เปิดใช้",
            };
            return labels[key] ?? key;
          })
          .join(", "),
      );
    },
    [pushAudit],
  );

  const toggleRule = useCallback(
    (ruleId: string) => {
      setSettings((current) => {
        const disabled = new Set(current.disabledRules);
        if (disabled.has(ruleId)) disabled.delete(ruleId);
        else disabled.add(ruleId);
        return { ...current, disabledRules: [...disabled] };
      });
      pushAudit("ปรับกติกาการวิเคราะห์", `สลับสถานะกติกา ${ruleId}`);
    },
    [pushAudit],
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    pushAudit("คืนค่าการตั้งค่า", "กลับไปใช้ค่าสมดุลและเปิดกติกาทั้งหมด");
  }, [pushAudit]);

  const clearAudit = useCallback(() => {
    setAudit([]);
    safeRemove("local", AUDIT_KEY);
  }, []);

  const clearEverything = useCallback(() => {
    setScans([]);
    setAudit([]);
    setSettings(DEFAULT_SETTINGS);
    setPending(null);
    safeRemove("local", HISTORY_KEY);
    safeRemove("local", SETTINGS_KEY);
    safeRemove("local", AUDIT_KEY);
    clearPending();
  }, []);

  const getScan = useCallback(
    (id: string) => {
      if (pending?.id === id) return pending;
      return scans.find((scan) => scan.id === id) ?? null;
    },
    [scans, pending],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      scans,
      settings,
      audit,
      pending,
      addScan,
      updateScan,
      deleteScan,
      clearScans,
      updateSettings,
      toggleRule,
      resetSettings,
      clearAudit,
      clearEverything,
      getScan,
    }),
    [
      hydrated,
      scans,
      settings,
      audit,
      pending,
      addScan,
      updateScan,
      deleteScan,
      clearScans,
      updateSettings,
      toggleRule,
      resetSettings,
      clearAudit,
      clearEverything,
      getScan,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return context;
}
