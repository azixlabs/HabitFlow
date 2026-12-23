"use client";

import { AnimatePresence, motion } from "framer-motion";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Круглая кнопка отметки. Внутри — кольцо прогресса (для количественных целей)
 * и анимированная «прорисовка» галочки при выполнении.
 */
type NativeProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onAnimationStart" | "onAnimationEnd" | "onDrag" | "onDragStart" | "onDragEnd" | "style" | "color"
>;

export const CheckButton = forwardRef<
  HTMLButtonElement,
  NativeProps & { progress: number; completed: boolean; color: string; label: string; size?: number }
>(function CheckButton({ progress, completed, color, disabled, label, size = 36, className, ...rest }, ref) {
  const stroke = 3;
  const r = (size - stroke) / 2 - 1;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress));

  return (
    <motion.button
      ref={ref}
      type="button"
      {...rest}
      disabled={disabled}
      aria-label={label}
      aria-pressed={completed}
      whileTap={disabled ? undefined : { scale: 0.86 }}
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {/* Вспышка при выполнении */}
      <AnimatePresence>
        {completed && (
          <motion.span
            key="burst"
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: color }}
            initial={{ scale: 0.8, opacity: 0.45 }}
            animate={{ scale: 1.9, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>

      <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border-strong)" strokeWidth={stroke - 1} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - p) }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </svg>

      <motion.span
        className="absolute rounded-full"
        style={{ inset: stroke + 1, backgroundColor: color }}
        initial={false}
        animate={{ scale: completed ? 1 : 0, opacity: completed ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 22 }}
      />

      <svg viewBox="0 0 24 24" className="relative size-[46%]" aria-hidden>
        <motion.path
          d="M5 12.5l4.2 4.2L19 7"
          fill="none"
          stroke="white"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: completed ? 1 : 0, opacity: completed ? 1 : 0 }}
          transition={{ duration: 0.32, delay: completed ? 0.08 : 0, ease: "easeOut" }}
        />
      </svg>
    </motion.button>
  );
});
