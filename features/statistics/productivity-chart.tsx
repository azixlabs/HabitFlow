"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltipBox, axisProps } from "@/components/charts/chart-tooltip";
import { fmt } from "@/lib/dates";
import { formatPercent } from "@/lib/utils";
import type { DailyPoint } from "@/types";

/** Столбчатый график выполнения по дням: одна серия, высота — доля выполненных привычек. */
export function ProductivityChart({ data, height = 200, labelFormat = "d MMM" }: { data: DailyPoint[]; height?: number; labelFormat?: string }) {
  const rows = data.map((d) => ({ ...d, pct: d.rate === null ? 0 : Math.round(d.rate * 100) }));
  return (
    <div style={{ height }} className="-ml-2">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} barCategoryGap="22%" margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis
            dataKey="date"
            {...axisProps}
            tickFormatter={(v: string) => fmt(v, labelFormat)}
            interval="preserveStartEnd"
            minTickGap={24}
          />
          <YAxis {...axisProps} width={36} domain={[0, 100]} ticks={[0, 50, 100]} tickFormatter={(v) => `${v}%`} />
          <Tooltip
            cursor={{ fill: "var(--muted)", opacity: 0.7 }}
            content={({ active, payload }) => {
              const p = payload?.[0]?.payload as (DailyPoint & { pct: number }) | undefined;
              if (!active || !p) return null;
              return (
                <ChartTooltipBox
                  title={fmt(p.date, "d MMMM, EEEE")}
                  rows={
                    p.is_future
                      ? [{ label: "Запланировано", value: p.required }]
                      : [
                          { label: "Выполнено", value: `${p.completed} из ${p.required}`, color: "var(--primary)" },
                          { label: "Доля", value: formatPercent(p.rate) },
                        ]
                  }
                />
              );
            }}
          />
          <Bar dataKey="pct" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive animationDuration={600} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
