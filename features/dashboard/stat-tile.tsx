import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Плитка ключевого показателя: подпись, крупное число, пояснение. */
export function StatTile({
  icon: Icon,
  label,
  value,
  hint,
  accent,
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  accent?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("rounded-lg border border-border bg-surface px-4 py-3.5 shadow-xs", className)}>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className={cn("size-3.5", accent && "text-primary")} strokeWidth={2} />
        <span className="truncate">{label}</span>
      </div>
      <p className="mt-2 text-[22px] font-semibold leading-none tracking-tight tabular">{value}</p>
      {hint && <p className="mt-1.5 truncate text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}
