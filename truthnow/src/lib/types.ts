export type Verdict = "verified" | "misleading" | "unverified" | "insufficient";

export type ClaimContext = "claim" | "debunk";

export type ResultBasis =
  | "language"
  | "evidence"
  | "mixed"
  | "context"
  | "insufficient";

export type EvidenceStatus = "found" | "none" | "unconfigured" | "error";

export type EvidenceRating = "refutes" | "supports" | "mixed" | "unrated";

export type EvidenceProvider = "google-factcheck";

/**
 * Which allow-list a publisher belongs to. Used for ranking and disclosure —
 * never as proof that a claim is true.
 */
export type PublisherTier =
  | "thai-factcheck"
  | "thai-media"
  | "thai-official"
  | "intl-factcheck"
  | "other";

export type EvidenceSourceMode = "thai-first" | "thai-only" | "all";

export type Category =
  | "health"
  | "disaster"
  | "finance"
  | "politics"
  | "social"
  | "technology"
  | "other";

export type ScanType = "text" | "url" | "image";

export type SourceTier = "official" | "factcheck" | "media" | "social" | "unknown";

export type Sensitivity = "relaxed" | "balanced" | "strict";

export interface SourceRef {
  url: string;
  domain: string;
  tier: SourceTier;
  label: string;
  note: string;
}

export interface Signal {
  id: string;
  ruleId: string;
  label: string;
  detail: string;
  weight: number;
  direction: "risk" | "support";
  excerpt?: string;
  origin?: "rule" | "context" | "evidence";
}

export interface EvidenceItem {
  id: string;
  claimReviewed: string;
  claimant?: string;
  rating: string;
  ratingGroup: EvidenceRating;
  publisher: string;
  publisherSite?: string;
  url: string;
  title: string;
  reviewDate?: string;
  languageCode?: string;
  similarity: number;
  publisherTier?: PublisherTier;
  preferred?: boolean;
}

export interface EvidenceBundle {
  status: EvidenceStatus;
  provider: EvidenceProvider;
  query: string;
  language: string;
  items: EvidenceItem[];
  fetchedAt: string;
  note: string;
  error?: string;
}

export interface ImageSignal {
  id: string;
  label: string;
  status: "attention" | "neutral" | "positive";
  detail: string;
}

export interface ImageReport {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  hash: string;
  exifFound: boolean;
  metadataFound?: boolean;
  capturedAt?: string;
  camera?: string;
  software?: string;
  hasGps: boolean;
  signals: ImageSignal[];
  notes: string;
}

export interface AnalysisResult {
  category: Category;
  verdict: Verdict;
  riskScore: number;
  confidence: number;
  claim: string;
  summary: string;
  signals: Signal[];
  sources: SourceRef[];
  engineVersion: string;
  sensitivity: Sensitivity;
  context?: ClaimContext;
  basis?: ResultBasis;
  evidence?: EvidenceBundle;
}

export interface ScanRecord extends AnalysisResult {
  id: string;
  createdAt: string;
  type: ScanType;
  input: string;
  inputPreview: string;
  image?: ImageReport;
}

export interface AppSettings {
  sensitivity: Sensitivity;
  saveHistory: boolean;
  showDemoData: boolean;
  evidenceLookup: boolean;
  evidenceSourceMode: EvidenceSourceMode;
  disabledRules: string[];
  maxHistory: number;
}

export interface AuditEntry {
  id: string;
  at: string;
  action: string;
  detail: string;
  tone: "neutral" | "positive" | "warning";
}

export interface DemoAlert {
  id: string;
  province: string;
  provinceEn: string;
  region: string;
  category: Category;
  verdict: Verdict;
  riskScore: number;
  hoursAgo: number;
  title: string;
  channel: string;
}

export interface SourceLibraryItem {
  id: string;
  name: string;
  nameEn: string;
  url: string;
  category: "factcheck" | "official" | "literacy" | "data";
  description: string;
  tags: string[];
  tier: SourceTier;
  language: "th" | "en" | "multi";
}

export interface ProvinceShape {
  name: string;
  th: string;
  region: string;
  d: string;
  cx: number;
  cy: number;
}
