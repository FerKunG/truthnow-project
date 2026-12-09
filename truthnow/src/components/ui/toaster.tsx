"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      offset={20}
      mobileOffset={16}
      closeButton
      richColors
      toastOptions={{
        style: {
          fontFamily: "var(--font-thai), sans-serif",
          borderRadius: "12px",
        },
      }}
    />
  );
}
