"use client";

import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DayHabitList, useDay } from "@/features/habits/day-habit-list";
import { HabitIcon } from "@/features/habits/habit-icon";
import { useCalendarRange, useOverview } from "@/features/statistics/use-statistics";
import { useCategories, useHabits } from "@/hooks/use-habits";
import { WEEKDAYS_SHORT, fmt, fromISODate, monthRange, relativeDayLabel, shiftDate, toISODate, weekRange } from "@/lib/dates";
import { cn, formatPercent } from "@/lib/utils";
import { addMonths, endOfWeek, startOfWeek } from "date-fns";
import type { CalendarDay } from "@/types";

type Mode = "week" | "month";

/** Цветовая индикация продуктивности дня: та же последовательная шкала, что и в тепловой карте. */
function rateClass(day: CalendarDay) {
  if (day.is_future || day.is_today || day.required === 0) return "";
  const r = day.rate ?? 0;
  if (r >= 1) return "bg-heat-2/60";
  if (r >= 0.66) return "bg-heat-1/70";
  if (r >= 0.33) return "bg-heat-1/35";
  return "bg-danger-soft/70";
}

export function CalendarView() {
  const { data: overview } = useOverview();
  const today = overview?.date;
  const [mode, setMode] = useState<Mode>("month");
  const [selected, setSelected] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("all");
  const { data: categories = [] } = useCategories();
  const categoryId = category === "all" ? null : Number(category);

  const date = selected ?? today;

  // Месяц отображаем полными неделями (пн–вс)
  const range = useMemo(() => {
    if (!date) return null;
    if (mode === "week") return weekRange(date);
    const m = monthRange(date);
    return {
      from: toISODate(startOfWeek(fromISODate(m.from), { weekStartsOn: 1 })),
      to: toISODate(endOfWeek(fromISODate(m.to), { weekStartsOn: 1 })),
    };
  }, [date, mode]);

  const { data, error, refetch, isLoading } = useCalendarRange(range?.from ?? "", range?.to ?? "", categoryId);

  const shift = (dir: -1 | 1) => {
    if (!date) return;
    setSelected(mode === "week" ? shiftDate(date, 7 * dir) : toISODate(addMonths(fromISODate(date), dir)));
  };

  const title = !date ? "" : mode === "month" ? fmt(date, "LLLL yyyy") : `${fmt(range!.from, "d MMM")} — ${fmt(range!.to, "d MMM yyyy")}`;

  return (
    <div>
      <PageHeader title="Календарь" description="История выполнения по дням. Прошедшие дни можно отметить задним числом." />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Segmented aria-label="Режим календаря" value={mode} onChange={setMode} options={[{ value: "week", label: "Неделя" }, { value: "month", label: "Месяц" }]} />
        <div className="flex items-center">
          <Button variant="ghost" size="icon-sm" aria-label="Назад" onClick={() => shift(-1)}><ChevronLeft /></Button>
          <p className="min-w-40 text-center text-sm font-semibold first-letter:uppercase">{title}</p>
          <Button variant="ghost" size="icon-sm" aria-label="Вперёд" onClick={() => shift(1)}><ChevronRight /></Button>
        </div>
        {today && date !== today && (
          <Button variant="outline" size="sm" onClick={() => setSelected(today)}>Сегодня</Button>
        )}
        <div className="w-full sm:ml-auto sm:w-56">
          <Select
            aria-label="Фильтр по категории"
            value={category}
            onValueChange={setCategory}
            options={[{ value: "all", label: "Все категории" }, ...categories.map((c) => ({ value: String(c.id), label: c.name }))]}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="min-w-0 overflow-hidden">
          {error ? (
            <ErrorState error={error} onRetry={() => refetch()} />
          ) : isLoading || !data || !date ? (
            <Skeleton className="m-4 h-[420px]" />
          ) : mode === "month" ? (
            <MonthGrid days={data.days} month={date.slice(0, 7)} selected={date} onSelect={setSelected} />
          ) : (
            <WeekColumns days={data.days} selected={date} onSelect={setSelected} />
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-heat-2/60" /> Всё выполнено</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-heat-1/70" /> Больше 66%</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-heat-1/35" /> 33–66%</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-danger-soft" /> Меньше трети</span>
          </div>
        </Card>

        {date && today && <DayPanel date={date} today={today} categoryId={categoryId} />}
      </div>
    </div>
  );
}

function MonthGrid({ days, month, selected, onSelect }: { days: CalendarDay[]; month: string; selected: string; onSelect: (d: string) => void }) {
  return (
    <div className="p-2 sm:p-3">
      <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground">
        {WEEKDAYS_SHORT.map((d) => <span key={d} className="py-1">{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1" role="grid" aria-label="Месяц">
        {days.map((d) => {
          const inMonth = d.date.startsWith(month);
          const active = d.date === selected;
          return (
            <button
              key={d.date}
              type="button"
              onClick={() => onSelect(d.date)}
              aria-pressed={active}
              aria-label={`${fmt(d.date, "d MMMM")}: выполнено ${d.completed} из ${d.required}`}
              className={cn(
                "relative flex min-h-16 flex-col rounded-md border p-1.5 text-left transition-colors sm:min-h-[84px] sm:p-2",
                active ? "border-foreground/60 ring-1 ring-foreground/20" : "border-transparent hover:border-border-strong",
                rateClass(d),
                !inMonth && "opacity-40",
              )}
            >
              <span className="flex items-center justify-between">
                <span className={cn("text-xs tabular sm:text-[13px]", d.is_today ? "flex size-5 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground sm:size-6" : "font-medium")}>
                  {fmt(d.date, "d")}
                </span>
                {d.perfect && <Sparkles className="size-3 text-primary" aria-label="Идеальный день" />}
              </span>
              <span className="mt-auto flex flex-wrap gap-[3px] pt-1">
                {d.habits.slice(0, 8).map((h) => (
                  <span
                    key={h.id}
                    className="size-1.5 rounded-full sm:size-2"
                    style={h.completed ? { backgroundColor: h.color } : { boxShadow: `inset 0 0 0 1.5px ${h.color}`, opacity: d.is_future ? 0.5 : 0.8 }}
                  />
                ))}
              </span>
              {!d.is_future && d.required > 0 && (
                <span className="mt-1 hidden text-[10px] text-muted-foreground tabular sm:block">{d.completed}/{d.required}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WeekColumns({ days, selected, onSelect }: { days: CalendarDay[]; selected: string; onSelect: (d: string) => void }) {
  const { data: habits = [] } = useHabits("all");
  const byId = useMemo(() => new Map(habits.map((h) => [h.id, h])), [habits]);

  return (
    <div className="grid divide-y divide-border sm:grid-cols-7 sm:divide-x sm:divide-y-0">
      {days.map((d, i) => (
        <button
          key={d.date}
          type="button"
          onClick={() => onSelect(d.date)}
          aria-pressed={d.date === selected}
          className={cn("flex min-h-24 flex-col p-2.5 text-left transition-colors hover:bg-muted/50 sm:min-h-[380px]", d.date === selected && "bg-muted/60")}
        >
          <span className="flex items-baseline justify-between gap-1">
            <span className={cn("text-xs", d.is_today ? "font-semibold text-primary" : "text-muted-foreground")}>{WEEKDAYS_SHORT[i]}</span>
            <span className="text-sm font-semibold tabular">{fmt(d.date, "d")}</span>
          </span>
          <span className={cn("mt-1.5 h-1 w-full rounded-full bg-muted")}>
            <span className="block h-full rounded-full bg-primary" style={{ width: `${(d.rate ?? 0) * 100}%` }} />
          </span>
          <span className="mt-2 flex flex-wrap gap-1.5 sm:flex-col sm:gap-1">
            {d.habits.map((h) => {
              const habit = byId.get(h.id);
              return (
                <span key={h.id} className={cn("flex min-w-0 items-center gap-1.5 text-[11px]", h.completed ? "text-foreground" : "text-muted-foreground")}>
                  {habit ? <HabitIcon icon={habit.icon} color={habit.color} size="sm" className={cn("size-5", !h.completed && "opacity-50 grayscale")} /> : null}
                  <span className={cn("hidden truncate sm:inline", h.completed && "font-medium")}>{habit?.name}</span>
                </span>
              );
            })}
          </span>
          <span className="mt-auto pt-2 text-[10px] text-muted-foreground tabular">
            {d.is_future ? `${d.habits.length} в плане` : `${d.completed}/${d.required} · ${formatPercent(d.rate)}`}
          </span>
        </button>
      ))}
    </div>
  );
}

function DayPanel({ date, today, categoryId }: { date: string; today: string; categoryId: number | null }) {
  const { data } = useDay(date, categoryId);
  const day = data?.day;
  const missed = data && !day?.is_today && !day?.is_future ? data.items.filter((i) => i.entry.required && !i.entry.completed) : [];
  return (
    <Card className="h-fit lg:sticky lg:top-20">
      <div className="border-b border-border px-5 py-4">
        <p className="text-sm font-semibold first-letter:uppercase">{relativeDayLabel(date, today)}{date !== today && `, ${fmt(date, "EEEE")}`}</p>
        <p className="mt-0.5 text-xs text-muted-foreground tabular">
          {day ? (day.is_future ? `Запланировано: ${data?.items.length}` : `Выполнено ${day.completed} из ${day.required} · ${formatPercent(day.rate)}`) : " "}
          {missed.length > 0 && ` · пропущено: ${missed.length}`}
        </p>
      </div>
      <DayHabitList date={date} categoryId={categoryId} />
    </Card>
  );
}
