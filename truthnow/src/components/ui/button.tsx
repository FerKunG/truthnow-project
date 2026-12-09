import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-[background-color,color,border-color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 active:translate-y-px",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary-hover",
        navy: "bg-navy-900 text-white shadow-xs hover:bg-navy-800",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-blue-100",
        outline:
          "border border-border-strong bg-white text-foreground shadow-xs hover:border-blue-300 hover:bg-secondary",
        ghost: "text-ink-soft hover:bg-surface-muted hover:text-ink",
        destructive:
          "bg-misleading text-white shadow-xs hover:bg-misleading-strong",
        "destructive-ghost":
          "border border-transparent text-misleading-strong hover:border-misleading-border hover:bg-misleading-bg",
        link: "text-primary underline-offset-4 hover:underline",
        success:
          "bg-verified text-white shadow-xs hover:bg-verified-strong",
      },
      size: {
        default: "h-10 px-4 [&_svg]:size-4",
        sm: "h-9 rounded-md px-3 text-[13px] [&_svg]:size-4",
        xs: "h-8 rounded-sm px-2.5 text-xs [&_svg]:size-3.5",
        lg: "h-11 rounded-lg px-5 text-[15px] [&_svg]:size-[18px]",
        icon: "size-10 [&_svg]:size-[18px]",
        "icon-sm": "size-9 [&_svg]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, asChild = false, loading = false, children, disabled, ...props },
    ref,
  ) => {
    if (asChild) {
      return (
        <Slot
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Slot>
      );
    }
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
