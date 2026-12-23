"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { useMemo, useState } from "react";
import { HabitIcon } from "@/features/habits/habit-icon";
import { WEEKDAYS_SHORT } from "@/lib/dates";
import { cn } from "@/lib/utils";

const ROWS = [
  { name: "Медитация", icon: "leaf", color: "#3fa7a7", plan: [1, 1, 1, 1, 1, 1, 1] },
  { name: "Тренировка", icon: "dumbbell", color: "#e8834e", plan: [1, 0, 1, 0, 1, 0, 0] },
  { name: "Чтение", icon: "book-open", color: "#5b8def", plan: [1, 1, 1, 1, 1, 0, 0] },
];

const START: boolean[][] = [
  [true, true, false, true, true, false, false],
  [true, false, true, false, false, false, false],
  [true, true, true, false, true, false, false],
];

/** Интерактивный пример недельного прогресса: процент считается только по запланированным дням. */
export function WeekDemo() {
  const [grid, setGrid] = useState(START);

  const { rate, done, planned, streak } = useMemo(() => {
    let p = 0, d = 0;
    ROWS.forEach((r, i) => r.plan.forEach((on, j) => { if (on) { p++; if (grid[i][j]) d++; } }));
    // Лучшая серия: максимум дней подряд, в каждый из которых выполнена хотя бы одна привычка
    let s = 0;
    let run = 0;
    for (let j = 0; j < 7; j++) {
      run = grid.some((row) => row[j]) ? run + 1 : 0;
      s = Math.max(s, run);
    }
    return { rate: d / p, done: d, planned: p, streak: s };
  }, [grid]);

  const toggle = (i: number, j: number) => setGrid((g) => g.map((row, ri) => (ri === i ? row.map((v, ci) => (ci === j ? !v : v)) : row)));

  return (
    <div className="rounded-xl border border-border bg-surface p-4 shadow-card sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground">Выполнение за неделю</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight tabular">{Math.round(rate * 100)}%</p>
        </div>
        <div className="flex gap-6 text-right">
          <div><p className="text-xs text-muted-foreground">Отметок</p><p className="text-lg font-semibold tabular">{done}/{planned}</p></div>
          <div><p className="text-xs text-muted-foreground">Серия</p><p className="flex items-center justify-end gap-1 text-lg font-semibold tabular"><Flame className="size-4 text-primary" />{streak}</p></div>
        </div>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${rate * 100}%` }} transition={{ type: "spring", stiffness: 140, damping: 22 }} />
      </div>
      <div className="mt-6 overflow-x-auto scrollbar-none">
        <div className="grid min-w-[440px] grid-cols-[minmax(120px,1fr)_repeat(7,40px)] items-center gap-y-2.5">
          <span />
          {WEEKDAYS_SHORT.map((d) => <span key={d} className="text-center text-[11px] font-medium text-muted-foreground">{d}</span>)}
          {ROWS.map((r, i) => (
            <div key={r.name} className="contents">
              <span className="flex items-center gap-2 text-[13px] font-medium"><HabitIcon icon={r.icon} color={r.color} size="sm" />{r.name}</span>
              {r.plan.map((on, j) => (
                <span key={j} className="flex justify-center">
                  {on ? (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => toggle(i, j)}
                      aria-pressed={grid[i][j]}
                      aria-label={`${r.name}, ${WEEKDAYS_SHORT[j]}`}
                      className={cn("size-8 rounded-md border transition-colors", grid[i][j] ? "border-transparent" : "border-border-strong bg-surface hover:bg-muted")}
                      style={grid[i][j] ? { backgroundColor: r.color } : undefined}
                    />
                  ) : (
                    <span className="size-8 rounded-md bg-[repeating-linear-gradient(135deg,var(--border)_0_1px,transparent_1px_5px)]" title="Не запланировано" />
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Штриховка — день не входит в расписание и не считается пропуском.</p>
    </div>
  );
}
