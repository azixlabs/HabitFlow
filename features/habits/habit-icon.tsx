import { DynamicIcon } from "@/lib/icons";
import { cn, withAlpha } from "@/lib/utils";

/** Плитка иконки привычки в её цвете (мягкий фон + насыщенная иконка). */
export function HabitIcon({ icon, color, size = "md", className }: { icon: string; color: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const box = { sm: "size-7 rounded-md", md: "size-9 rounded-md", lg: "size-11 rounded-lg" }[size];
  const glyph = { sm: "size-3.5", md: "size-[18px]", lg: "size-5" }[size];
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center", box, className)}
      style={{ backgroundColor: withAlpha(color, 0.14), color }}
    >
      <DynamicIcon name={icon} className={glyph} strokeWidth={1.9} />
    </span>
  );
}
