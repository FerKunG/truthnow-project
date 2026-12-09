"use client";

import { useSearchParams } from "next/navigation";
import { TruthCardView } from "@/components/truth-card/truth-card-view";

export function TruthCardPageClient() {
  const searchParams = useSearchParams();
  return <TruthCardView id={searchParams.get("id") ?? ""} />;
}