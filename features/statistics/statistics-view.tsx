"use client";

import { ArrowDownRight, ArrowUpRight, BarChart3, ChevronLeft, ChevronRight, Minus, ThumbsUp, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltipBox, axisProps } from "@/components/charts/chart-tooltip";
import { ActivityHeatmap } from "@/components/charts/heatmap";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Progress } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { HabitIcon } from "@/features/habits/habit-icon";
import { streakLabel } from "@/lib/constants";
import { fmt } from "@/lib/dates";
import { cn, formatPercent } from "@/lib/utils";
import type { HabitReport, Report, ReportPeriod, Totals } from "@/types";
import { useHeatmap, useReport } from "./use-statistics";


const PREV_LABEL: Record<ReportPeriod, string> = { week: "прошлой неделе", month: "прошлому месяцу", year: "прошлому году" };

export function StatisticsView() {
  const [period, setPeriod] = useState<ReportPeriod>("week");
  const [offset, setOffset] = useState(0);
  const { data, error, refetch, isFetching } = useReport(period, offset);

  return (
    <div>
      <PageHeader
        title="Статистика"
        description="Все показатели рассчитаны по вашим отметкам с учётом расписания каждой привычки."
        actions={
          <Segmented
            aria-label="Период"
            value={period}
            onChange={(p) => {
              setPeriod(p);
              setOffset(0);
            }}
            options={[{ value: "week", label: "Неделя" }, { value: "month", label: "Месяц" }, { value: "year", label: "Год" }]}
          />
        }
      />

      <div className="mb-5 flex items-center gap-1">
        <Button variant="ghost" size="icon-sm" aria-label="Предыдущий период" onClick={() => setOffset((o) => o - 1)}><ChevronLeft /></Button>
        <p className="min-w-44 text-center text-sm font-semibold first-letter:uppercase">{data?.period.label ?? "…"}</p>
        <Button variant="ghost" size="icon-sm" aria-label="Следующий период" disabled={offset >= 0} onClick={() => setOffset((o) => Math.min(0, o + 1))}><ChevronRight /></Button>
        {offset < 0 && <Button variant="outline" size="sm" className="ml-2" onClick={() => setOffset(0)}>Текущий период</Button>}
      </div>

      {error ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : !data ? (
        <StatisticsSkeleton />
      ) : data.habits.length === 0 ? (
        <Card><EmptyState icon={BarChart3} title="Нет данных за этот период" description="Статистика появится, когда в периоде будут активные привычки." /></Card>
      ) : (
        <div className={cn("space-y-6 transition-opacity", isFetching && "opacity-70")}>
          <KpiRow totals={data.totals} prev={data.previous_totals} period={period} />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <SeriesCard report={data} />
            <ComparisonCard report={data} />
          </div>
          <HabitsTable habits={data.habits} />
          <div className="grid gap-6 lg:grid-cols-2">
            <StableAndMissed habits={data.habits} />
            <CategoriesCard report={data} />
          </div>
          <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
            <WeekdaysCard report={data} />
            <YearHeatmapCard />
          </div>
        </div>
      )}
    </div>
  );
}

function Delta({ current, previous, suffix = "п.п.", percent }: { current: number | null; previous: number | null; suffix?: string; percent?: boolean }) {
  if (current === null || previous === null) return <span className="text-muted-foreground">нет данных для сравнения</span>;
  const diff = percent ? Math.round((current - previous) * 100) : current - previous;
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
  return (
    <span className={cn("inline-flex items-center gap-0.5 font-medium tabular", diff > 0 ? "text-primary" : diff < 0 ? "text-danger" : "text-muted-foreground")}>
      <Icon className="size-3.5" />
      {diff > 0 ? "+" : ""}{diff} {suffix}
    </span>
  );
}

function KpiRow({ totals, prev, period }: { totals: Totals; prev: Totals; period: ReportPeriod }) {
  const items = [
    { label: "Выполнение", value: formatPercent(totals.rate), delta: <Delta current={totals.rate} previous={prev.rate} percent /> },
    { label: "Выполнено отметок", value: totals.completed, delta: <Delta current={totals.completed} previous={prev.completed} suffix="" /> },
    { label: "Пропущено", value: totals.missed, delta: <span className="text-muted-foreground tabular">из {totals.required} запланированных</span> },
    { label: "Идеальных дней", value: totals.perfect_days, delta: <Delta current={totals.perfect_days} previous={prev.perfect_days} suffix="" /> },
    { label: "Активных дней", value: totals.active_days, delta: <Delta current={totals.active_days} previous={prev.active_days} suffix="" /> },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {items.map((i, idx) => (
        <div key={i.label} className={cn("rounded-lg border border-border bg-surface px-4 py-3.5 shadow-xs", idx === 4 && "col-span-2 sm:col-span-1")}>
          <p className="text-xs text-muted-foreground">{i.label}</p>
          <p className="mt-2 text-[22px] font-semibold leading-none tracking-tight tabular">{i.value}</p>
          <p className="mt-1.5 truncate text-[11px]">{i.delta}</p>
        </div>
      ))}
      <p className="sr-only">Сравнение с {PREV_LABEL[period]}</p>
    </div>
  );
}

function SeriesCard({ report }: { report: Report }) {
  const isYear = report.period.type === "year";
  const rows = report.series.map((s) => ({ ...s, pct: s.rate === null ? 0 : Math.round(s.rate * 100) }));
  return (
    <Card className="min-w-0">
      <CardHeader>
        <div>
          <CardTitle>{isYear ? "Выполнение по месяцам" : "Выполнение по дням"}</CardTitle>
          <CardDescription>Доля выполненных из запланированных</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="-ml-2 h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} barCategoryGap="20%" margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis
                dataKey="label"
                {...axisProps}
                interval={report.period.type === "month" ? 2 : 0}
                tickFormatter={(v: string) => (isYear ? v : report.period.type === "week" ? fmt(v, "EEEEEE d") : fmt(v, "d"))}
              />
              <YAxis {...axisProps} width={36} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                cursor={{ fill: "var(--muted)", opacity: 0.7 }}
                content={({ active, payload }) => {
                  const p = payload?.[0]?.payload as (typeof rows)[number] | undefined;
                  if (!active || !p) return null;
                  return (
                    <ChartTooltipBox
                      title={isYear ? fmt(`${p.key}-01`, "LLLL yyyy") : fmt(p.key, "d MMMM, EEEE")}
                      rows={p.is_future ? [{ label: "Период ещё не наступил", value: "" }] : [
                        { label: "Выполнено", value: `${p.completed} из ${p.required}`, color: "var(--primary)" },
                        { label: "Доля", value: formatPercent(p.rate) },
                      ]}
                    />
                  );
                }}
              />
              <Bar dataKey="pct" radius={[4, 4, 0, 0]} maxBarSize={36}>
                {rows.map((r) => <Cell key={r.key} fill={r.is_future ? "var(--chart-muted)" : "var(--primary)"} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function ComparisonCard({ report }: { report: Report }) {
  const { totals: t, previous_totals: p } = report;
  const prevLabel = `${fmt(report.previous_period.from, "d MMM")} — ${fmt(report.previous_period.to, "d MMM")}`;
  const rows = [
    { label: "Выполнение", cur: t.rate ?? 0, prev: p.rate ?? 0, fmt: (v: number) => formatPercent(v), max: 1 },
    { label: "Отметок", cur: t.completed, prev: p.completed, fmt: (v: number) => String(v), max: Math.max(t.completed, p.completed, 1) },
    { label: "Идеальных дней", cur: t.perfect_days, prev: p.perfect_days, fmt: (v: number) => String(v), max: Math.max(t.perfect_days, p.perfect_days, 1) },
  ];
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Сравнение периодов</CardTitle>
          <CardDescription>Текущий и предыдущий ({prevLabel})</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {rows.map((r) => (
          <div key={r.label}>
            <p className="mb-2 text-xs font-medium">{r.label}</p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <Progress value={r.cur / r.max} className="h-2" label={`${r.label}: текущий период`} />
                <span className="w-12 shrink-0 text-right text-xs font-semibold tabular">{r.fmt(r.cur)}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Progress value={r.prev / r.max} className="h-2" barClassName="bg-[var(--chart-muted)]" label={`${r.label}: предыдущий период`} />
                <span className="w-12 shrink-0 text-right text-xs text-muted-foreground tabular">{r.fmt(r.prev)}</span>
              </div>
            </div>
          </div>
        ))}
        <div className="flex gap-4 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-[2px] bg-primary" /> Текущий</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-[2px] bg-[var(--chart-muted)]" /> Предыдущий</span>
        </div>
      </CardContent>
    </Card>
  );
}

type SortKey = "rate" | "missed" | "streak";

function HabitsTable({ habits }: { habits: HabitReport[] }) {
  const [sort, setSort] = useState<SortKey>("rate");
  const rows = useMemo(() => {
    const list = habits.filter((h) => h.required > 0 || h.completed > 0);
    return [...list].sort((a, b) =>
      sort === "rate" ? (b.rate ?? -1) - (a.rate ?? -1) : sort === "missed" ? b.missed - a.missed : b.current_streak - a.current_streak,
    );
  }, [habits, sort]);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-wrap">
        <div>
          <CardTitle>Успешность привычек</CardTitle>
          <CardDescription>Процент выполнения каждой привычки за период и серии</CardDescription>
        </div>
        <Segmented
          size="sm"
          aria-label="Сортировка"
          value={sort}
          onChange={setSort}
          options={[{ value: "rate", label: "По успешности" }, { value: "missed", label: "По пропускам" }, { value: "streak", label: "По серии" }]}
        />
      </CardHeader>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-[13px]">
          <thead>
            <tr className="border-y border-border bg-surface-2 text-left text-xs text-muted-foreground">
              <th className="px-5 py-2 font-medium">Привычка</th>
              <th className="px-3 py-2 font-medium">Выполнение</th>
              <th className="px-3 py-2 text-right font-medium">Отметок</th>
              <th className="px-3 py-2 text-right font-medium">Пропусков</th>
              <th className="px-3 py-2 text-right font-medium">Серия</th>
              <th className="px-5 py-2 text-right font-medium">Рекорд</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((h) => (
              <tr key={h.id} className="hover:bg-surface-2">
                <td className="px-5 py-2.5">
                  <Link href={`/habits/${h.id}`} className="flex items-center gap-2.5 hover:text-primary">
                    <HabitIcon icon={h.icon} color={h.color} size="sm" />
                    <span className="truncate font-medium">{h.name}</span>
                    {h.status === "archived" && <span className="text-[11px] text-muted-foreground">архив</span>}
                  </Link>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Progress value={h.rate ?? 0} color={h.color} className="h-1.5 w-28" label={`Выполнение «${h.name}»`} />
                    <span className="w-10 font-medium tabular">{formatPercent(h.rate)}</span>
                  </div>
                </td>
                <td className="px-3 py-2.5 text-right tabular">{h.completed}/{h.required}</td>
                <td className={cn("px-3 py-2.5 text-right tabular", h.missed > 0 && "text-danger")}>{h.missed}</td>
                <td className="px-3 py-2.5 text-right tabular">{streakLabel(h.current_streak, h.streak_unit)}</td>
                <td className="px-5 py-2.5 text-right text-muted-foreground tabular">{streakLabel(h.best_streak, h.streak_unit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function ShortHabitList({ items, kind }: { items: HabitReport[]; kind: "stable" | "missed" }) {
  return (
    items.length === 0 ? (
      <p className="py-3 text-xs text-muted-foreground">{kind === "missed" ? "Пропусков нет — отличный результат." : "Недостаточно данных."}</p>
    ) : (
      <ul className="space-y-2.5">
        {items.map((h) => (
          <li key={h.id} className="flex items-center gap-2.5">
            <HabitIcon icon={h.icon} color={h.color} size="sm" />
            <span className="flex-1 truncate text-[13px]">{h.name}</span>
            <span className={cn("text-xs font-semibold tabular", kind === "missed" && "text-danger")}>
              {kind === "stable" ? formatPercent(h.rate) : `${h.missed} проп.`}
            </span>
          </li>
        ))}
      </ul>
    )
  );
}

function StableAndMissed({ habits }: { habits: HabitReport[] }) {
  const eligible = habits.filter((h) => h.required >= 2);
  const stable = [...eligible].sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0)).slice(0, 3);
  const missed = [...eligible].filter((h) => h.missed > 0).sort((a, b) => b.missed - a.missed || (a.rate ?? 0) - (b.rate ?? 0)).slice(0, 3);

  return (
    <Card>
      <CardContent className="grid gap-6 pt-5 sm:grid-cols-2">
        <div>
          <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold"><ThumbsUp className="size-4 text-primary" /> Самые стабильные</p>
          <ShortHabitList items={stable} kind="stable" />
        </div>
        <div>
          <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold"><TriangleAlert className="size-4 text-warning" /> Чаще пропускаются</p>
          <ShortHabitList items={missed} kind="missed" />
        </div>
      </CardContent>
    </Card>
  );
}

function CategoriesCard({ report }: { report: Report }) {
  const max = Math.max(...report.categories.map((c) => c.completed), 1);
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>По категориям</CardTitle>
          <CardDescription>Выполненные отметки и доля выполнения</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {report.categories.map((c) => (
          <div key={c.id ?? "none"} className="grid grid-cols-[minmax(0,140px)_1fr_auto] items-center gap-3 text-[13px]">
            <span className="flex min-w-0 items-center gap-2">
              <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
              <span className="truncate">{c.name}</span>
            </span>
            <span className="h-2 overflow-hidden rounded-full bg-muted">
              <span className="block h-full rounded-full bg-primary" style={{ width: `${(c.completed / max) * 100}%` }} />
            </span>
            <span className="w-20 text-right text-xs tabular">
              <span className="font-semibold">{c.completed}</span>
              <span className="text-muted-foreground"> · {formatPercent(c.rate)}</span>
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function WeekdaysCard({ report }: { report: Report }) {
  const rows = report.weekdays.map((w) => ({ ...w, pct: w.rate === null ? 0 : Math.round(w.rate * 100) }));
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>По дням недели</CardTitle>
          <CardDescription>В какие дни ритм держится лучше</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="-ml-2 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barCategoryGap="25%">
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="label" {...axisProps} />
              <YAxis {...axisProps} width={36} domain={[0, 100]} ticks={[0, 50, 100]} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                cursor={{ fill: "var(--muted)", opacity: 0.7 }}
                content={({ active, payload }) => {
                  const p = payload?.[0]?.payload as (typeof rows)[number] | undefined;
                  if (!active || !p) return null;
                  return <ChartTooltipBox title={p.label} rows={[{ label: "Выполнено", value: `${p.completed} из ${p.required}`, color: "var(--primary)" }, { label: "Доля", value: formatPercent(p.rate) }]} />;
                }}
              />
              <Bar dataKey="pct" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function YearHeatmapCard() {
  const { data } = useHeatmap(53);
  return (
    <Card className="min-w-0">
      <CardHeader>
        <div>
          <CardTitle>Тепловая карта активности</CardTitle>
          <CardDescription>{data ? `За последний год — дней с отметками: ${data.active_days}` : " "}</CardDescription>
        </div>
      </CardHeader>
      <CardContent>{data ? <ActivityHeatmap days={data.days} /> : <Skeleton className="h-32" />}</CardContent>
    </Card>
  );
}

function StatisticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[92px]" />)}</div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"><Skeleton className="h-80" /><Skeleton className="h-80" /></div>
      <Skeleton className="h-72" />
    </div>
  );
}
