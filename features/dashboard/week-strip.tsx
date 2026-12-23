"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { MiniRing } from "@/components/charts/progress-ring";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCalendarRange } from "@/features/statistics/use-statistics";
import { WEEKDAYS_SHORT, fmt, shiftDate, weekRange } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** Интерактивный календарь недели: выбор дня, кольцо выполнения для каждого дня. */
export function WeekStrip({ selected, today, onSelect }: { selected: string; today: string; onSelect: (date: string) => void }) {
  const { from, to } = weekRange(selected);
  const { data } = useCalendarRange(from, to);
  const isCurrentWeek = today >= from && today <= to;

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <p className="text-[13px] font-medium first-letter:uppercase">
          {fmt(from, "LLLL yyyy")}
          <span className="ml-2 font-normal text-muted-foreground normal-case">{fmt(from, "d")}–{fmt(to, "d MMM")}</span>
        </p>
        <div className="flex items-center gap-1">
          {!isCurrentWeek && (
            <Button variant="ghost" size="sm" className="h-7" onClick={() => onSelect(today)}>Сегодня</Button>
          )}
          <Button variant="ghost" size="icon-sm" aria-label="Предыдущая неделя" onClick={() => onSelect(shiftDate(selected, -7))}>
            <ChevronLeft />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Следующая неделя" onClick={() => onSelect(shiftDate(selected, 7))}>
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1" role="tablist" aria-label="Дни недели">
        {Array.from({ length: 7 }).map((_, i) => {
          const date = shiftDate(from, i);
          const day = data?.days.find((d) => d.date === date);
          const active = date === selected;
          const isToday = date === today;
          return (
            <button
              key={date}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`${fmt(date, "EEEE, d MMMM")}${day && day.rate !== null ? `, выполнено ${Math.round(day.rate * 100)}%` : ""}`}
              onClick={() => onSelect(date)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-md border py-2 transition-colors",
                active ? "border-border-strong bg-surface shadow-xs" : "border-transparent hover:bg-muted",
              )}
            >
              <span className={cn("text-[11px]", isToday ? "font-semibold text-primary" : "text-muted-foreground")}>
                {WEEKDAYS_SHORT[i]}
              </span>
              <span className="relative flex items-center justify-center">
                {day ? <MiniRing value={day.rate} muted={day.is_future} size={30} /> : <Skeleton className="size-[30px] rounded-full" />}
                <span className={cn("absolute text-[12px] tabular", active || isToday ? "font-semibold" : "text-muted-foreground", day?.perfect && "text-primary")}>
                  {fmt(date, "d")}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
