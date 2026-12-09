import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold leading-5",
  {
    variants: {
      variant: {
        default: "border-blue-200 bg-secondary text-secondary-foreground",
        neutral: "border-border bg-subtle text-ink-soft",
        outline: "border-border-strong bg-transparent text-ink-soft",
        verified: "border-verified-border bg-verified-bg text-verified-strong",
        misleading: "border-misleading-border bg-misleading-bg text-misleading-strong",
        unverified: "border-unverified-border bg-unverified-bg text-unverified-strong",
        insufficient:
          "border-insufficient-border bg-insufficient-bg text-insufficient-strong",
        dark: "border-white/15 bg-white/10 text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
