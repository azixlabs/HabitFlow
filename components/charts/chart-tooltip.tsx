import { cn } from "@/lib/utils";

/** Единый стиль всплывающих подсказок графиков (текст — токенами текста, цвет серии — маркером). */
export function ChartTooltipBox({ title, rows, className }: {
  title: React.ReactNode;
  rows: { label: React.ReactNode; value: React.ReactNode; color?: string }[];
  className?: string;
}) {
  return (
    <div className={cn("min-w-36 rounded-md border border-border bg-surface px-3 py-2 text-xs shadow-card", className)}>
      <p className="mb-1.5 font-medium text-foreground">{title}</p>
      <div className="space-y-1">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              {r.color && <span className="size-2 rounded-[2px]" style={{ backgroundColor: r.color }} />}
              {r.label}
            </span>
            <span className="font-medium text-foreground tabular">{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Общие настройки осей Recharts: приглушённая сетка, мелкий текст. */
export const axisProps = {
  tick: { fill: "var(--muted-foreground)", fontSize: 11 },
  tickLine: false,
  axisLine: false,
} as const;
