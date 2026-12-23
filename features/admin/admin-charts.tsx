"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltipBox, axisProps } from "@/components/charts/chart-tooltip";
import { fmt } from "@/lib/dates";
import type { AdminSeriesPoint } from "@/types";

type Metric = "registrations" | "completions" | "active_users" | "users_total";

const LABELS: Record<Metric, string> = {
  registrations: "Регистрации",
  completions: "Выполнения",
  active_users: "Активные пользователи",
  users_total: "Всего пользователей",
};

/** Один показатель — один график (без двойных осей). */
export function AdminSeriesChart({ data, metric, kind = "bar", height = 220 }: { data: AdminSeriesPoint[]; metric: Metric; kind?: "bar" | "area"; height?: number }) {
  const tooltip = (
    <Tooltip
      cursor={kind === "bar" ? { fill: "var(--muted)", opacity: 0.7 } : { stroke: "var(--border-strong)" }}
      content={({ active, payload }) => {
        const p = payload?.[0]?.payload as AdminSeriesPoint | undefined;
        if (!active || !p) return null;
        return <ChartTooltipBox title={fmt(p.date, "d MMMM yyyy")} rows={[{ label: LABELS[metric], value: p[metric], color: "var(--primary)" }]} />;
      }}
    />
  );
  const x = <XAxis dataKey="date" {...axisProps} tickFormatter={(v: string) => fmt(v, "d MMM")} minTickGap={28} />;
  const y = <YAxis {...axisProps} width={32} allowDecimals={false} />;
  const grid = <CartesianGrid vertical={false} stroke="var(--chart-grid)" />;

  return (
    <div className="-ml-2" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {kind === "bar" ? (
          <BarChart data={data} barCategoryGap="20%" margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            {grid}{x}{y}{tooltip}
            <Bar dataKey={metric} fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={24} />
          </BarChart>
        ) : (
          <AreaChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`fill-${metric}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.18} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            {grid}{x}{y}{tooltip}
            <Area type="monotone" dataKey={metric} stroke="var(--primary)" strokeWidth={2} fill={`url(#fill-${metric})`} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--surface)" }} />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

/** Горизонтальные полосы с подписью: идентичность — текстом и точкой, величина — длиной. */
export function LabeledBars({ rows, valueLabel }: { rows: { key: string | number; label: string; color?: string; value: number; extra?: string }[]; valueLabel?: string }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <div className="space-y-2.5">
      {rows.map((r) => (
        <div key={r.key} className="grid grid-cols-[minmax(0,130px)_1fr_auto] items-center gap-3 text-[13px]">
          <span className="flex min-w-0 items-center gap-2">
            {r.color && <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: r.color }} />}
            <span className="truncate">{r.label}</span>
          </span>
          <span className="h-2 overflow-hidden rounded-full bg-muted">
            <span className="block h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
          <span className="min-w-16 text-right text-xs tabular">
            <span className="font-semibold">{r.value}</span>
            {r.extra && <span className="text-muted-foreground"> · {r.extra}</span>}
          </span>
        </div>
      ))}
      {rows.length === 0 && <p className="text-xs text-muted-foreground">Нет данных{valueLabel ? ` (${valueLabel})` : ""}</p>}
    </div>
  );
}
