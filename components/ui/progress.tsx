"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Линейный индикатор прогресса с плавной анимацией заполнения. */
export function Progress({
  value,
  className,
  barClassName,
  color,
  label,
}: {
  value: number;
  className?: string;
  barClassName?: string;
  color?: string;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      aria-label={label}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <motion.div
        className={cn("h-full rounded-full bg-primary", barClassName)}
        style={color ? { backgroundColor: color } : undefined}
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ type: "spring", stiffness: 140, damping: 22 }}
      />
    </div>
  );
}
