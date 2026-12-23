"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { fmt } from "@/lib/dates";
import { cn, formatPercent } from "@/lib/utils";
import type { HeatmapDay } from "@/types";

const LEVEL_CLASS = ["bg-heat-0", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"];
const ROW_LABELS = ["Пн", "", "Ср", "", "Пт", "", ""];

/**
 * Тепловая карта активности (как GitHub Contributions): колонки — недели, строки — дни.
 * Цвет — последовательная шкала одного тона по доле выполненных привычек за день.
 */
export function ActivityHeatmap({ days, minCell = 11 }: { days: HeatmapDay[]; minCell?: number }) {
  const [hover, setHover] = useState<HeatmapDay | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // На узких экранах сразу показываем последние недели
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [days]);

  const weeks = useMemo(() => {
    const result: HeatmapDay[][] = [];
    for (let i = 0; i < days.length; i += 7) result.push(days.slice(i, i + 7));
    return result;
  }, [days]);

  // Подпись месяца ставится над первой неделей месяца; если до следующей подписи
  // меньше трёх колонок — пропускаем, чтобы подписи не наезжали друг на друга
  const months = useMemo(() => {
    const starts = weeks.map((w, i) => {
      const first = w[0]?.date;
      const prev = weeks[i - 1]?.[0]?.date;
      return Boolean(first && (!prev || first.slice(5, 7) !== prev.slice(5, 7)));
    });
    return weeks.map((w, i) => {
      if (!starts[i]) return "";
      const tooClose = starts.slice(i + 1, i + 3).some(Boolean);
      return tooClose ? "" : fmt(w[0].date, "LLL");
    });
  }, [weeks]);

  const info = hover
    ? hover.is_future
      ? `${fmt(hover.date, "d MMMM, EEEE")} — ещё впереди`
      : hover.required === 0 && hover.completed === 0
        ? `${fmt(hover.date, "d MMMM, EEEE")} — ничего не запланировано`
        : `${fmt(hover.date, "d MMMM, EEEE")} — выполнено ${hover.completed} из ${Math.max(hover.required, hover.completed)} (${formatPercent(hover.rate)})`
    : "Наведите на день, чтобы увидеть подробности";

  // Сетка растягивается на всю ширину карточки; на узких экранах — горизонтальная прокрутка
  const columns = `repeat(${weeks.length}, minmax(${minCell}px, 1fr))`;

  return (
    <div>
      <div ref={scrollRef} className="overflow-x-auto pb-1 scrollbar-none">
        <div className="flex gap-2" style={{ minWidth: weeks.length * (minCell + 3) + 28 }}>
          <div className="grid shrink-0 grid-rows-[14px_repeat(7,1fr)] gap-[3px] text-[10px] text-subtle-foreground">
            <span />
            {ROW_LABELS.map((l, i) => (
              <span key={i} className="flex items-center leading-none">{l}</span>
            ))}
          </div>
          <div className="flex-1">
            <div className="mb-[3px] grid h-[14px] gap-[3px] text-[10px] text-subtle-foreground" style={{ gridTemplateColumns: columns }}>
              {months.map((m, i) => (
                <span key={i} className="overflow-visible whitespace-nowrap">{m}</span>
              ))}
            </div>
            <div className="grid gap-[3px]" style={{ gridTemplateColumns: columns }} role="grid" aria-label="Тепловая карта активности">
              {weeks.map((week, wi) => (
                <div key={wi} className="grid grid-rows-7 gap-[3px]" role="row">
                  {week.map((d) => (
                    <div
                      key={d.date}
                      role="gridcell"
                      aria-label={`${fmt(d.date, "d MMMM")}: выполнено ${d.completed}`}
                      onMouseEnter={() => setHover(d)}
                      onMouseLeave={() => setHover(null)}
                      onClick={() => setHover(d)}
                      className={cn(
                        "aspect-square max-h-5 w-full rounded-[3px] transition-transform hover:scale-125 hover:ring-1 hover:ring-foreground/30",
                        d.is_future ? "bg-transparent outline outline-1 -outline-offset-1 outline-border" : LEVEL_CLASS[d.level],
                      )}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="min-h-4" aria-live="polite">{info}</span>
        <span className="flex items-center gap-1.5">
          Меньше
          {LEVEL_CLASS.map((c) => (
            <span key={c} className={cn("size-2.5 rounded-[2px]", c)} />
          ))}
          Больше
        </span>
      </div>
    </div>
  );
}
