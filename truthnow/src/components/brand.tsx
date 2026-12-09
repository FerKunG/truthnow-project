import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      role="img"
      aria-label="TruthNOW"
      className={cn("size-9", className)}
    >
      <defs>
        <linearGradient id="tn-mark-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3D8EFF" />
          <stop offset="1" stopColor="#1677FF" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="currentColor" />
      <path
        d="M11 17v-5h5M29 17v-5h-5M11 23v5h5M29 23v5h-5"
        fill="none"
        stroke="url(#tn-mark-blue)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M14.5 20.2l3.8 3.8 7.4-8.2"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({
  className,
  dark = false,
  href = "/",
}: {
  className?: string;
  dark?: boolean;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2",
        className,
      )}
      aria-label="TruthNOW หน้าแรก"
    >
      <LogoMark
        className={cn(
          "size-9 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5",
          dark ? "text-white/10" : "text-navy-900",
        )}
      />
      <span
        className={cn(
          "font-display text-[20px] font-bold leading-none tracking-[-0.04em]",
          dark ? "text-white" : "text-navy-900",
        )}
      >
        Truth<span className={dark ? "text-blue-300" : "text-blue-600"}>NOW</span>
      </span>
    </Link>
  );
}
