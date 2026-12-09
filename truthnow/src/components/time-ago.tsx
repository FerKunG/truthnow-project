"use client";

import { useEffect, useState } from "react";
import { formatRelativeThai, formatThaiDate, formatThaiTime } from "@/lib/constants";

export function TimeAgo({
  date,
  className,
  withTime = false,
}: {
  date: string;
  className?: string;
  withTime?: boolean;
}) {
  const [label, setLabel] = useState(() => formatThaiDate(date));
  const [title, setTitle] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const update = () => setLabel(formatRelativeThai(date));
    update();
    setTitle(`${formatThaiDate(date)} ${formatThaiTime(date)}`);
    const interval = window.setInterval(update, 60_000);
    return () => window.clearInterval(interval);
  }, [date]);

  return (
    <time
      dateTime={date}
      title={title || undefined}
      className={className}
      suppressHydrationWarning
    >
      {mounted ? label : formatThaiDate(date)}
      {withTime && mounted ? ` · ${formatThaiTime(date)}` : ""}
    </time>
  );
}
