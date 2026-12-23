"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ProgressRing } from "@/components/charts/progress-ring";
import { CheckButton } from "@/features/habits/check-button";
import { HabitIcon } from "@/features/habits/habit-icon";
import { Progress } from "@/components/ui/progress";

type DemoHabit = { id: number; name: string; icon: string; color: string; target: number; step: number; unit: string; value: number };

const INITIAL: DemoHabit[] = [
  { id: 1, name: "Утренняя зарядка", icon: "sunrise", color: "#e8834e", target: 1, step: 1, unit: "", value: 1 },
  { id: 2, name: "Выпить 2 литра воды", icon: "glass-water", color: "#3fa7a7", target: 2, step: 0.5, unit: "л", value: 1 },
  { id: 3, name: "Читать 20 страниц", icon: "book-open", color: "#5b8def", target: 20, step: 5, unit: "стр.", value: 0 },
  { id: 4, name: "Английский 30 минут", icon: "languages", color: "#8b7cf6", target: 30, step: 10, unit: "мин", value: 0 },
];

/**
 * Интерактивная демонстрация трекера на главной странице.
 * Состояние живёт только в памяти страницы — это пример интерфейса, а не данные пользователя.
 */
export function HeroDemo() {
  const [habits, setHabits] = useState(INITIAL);
  const [xp, setXp] = useState<{ id: number; key: number } | null>(null);

  const completed = habits.filter((h) => h.value >= h.target).length;
  const rate = completed / habits.length;

  const tap = (h: DemoHabit) => {
    setHabits((list) =>
      list.map((x) => {
        if (x.id !== h.id) return x;
        const next = x.value >= x.target ? 0 : Math.min(x.target, x.value + x.step);
        if (next >= x.target && x.value < x.target) setXp({ id: x.id, key: Date.now() });
        return { ...x, value: next };
      }),
    );
  };

  return (
    <div className="relative rounded-xl border border-border bg-surface shadow-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div>
          <p className="text-[13px] font-semibold">Сегодня</p>
          <p className="text-xs text-muted-foreground">Нажимайте на круги — это живой пример</p>
        </div>
        <ProgressRing value={rate} size={52} stroke={5} label={<span className="text-[13px] font-semibold tabular">{completed}/{habits.length}</span>} />
      </div>
      <ul className="divide-y divide-border">
        {habits.map((h) => {
          const done = h.value >= h.target;
          return (
            <li key={h.id} className="relative flex items-center gap-3 px-5 py-3">
              <div className="relative">
                <CheckButton
                  progress={h.value / h.target}
                  completed={done}
                  color={h.color}
                  onClick={() => tap(h)}
                  label={done ? `Снять отметку «${h.name}»` : `Отметить «${h.name}»`}
                />
                <AnimatePresence>
                  {xp?.id === h.id && (
                    <motion.span
                      key={xp.key}
                      className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold text-primary"
                      initial={{ opacity: 0, y: 0 }}
                      animate={{ opacity: [0, 1, 0], y: -22 }}
                      transition={{ duration: 1 }}
                      onAnimationComplete={() => setXp(null)}
                    >
                      +10 XP
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-medium ${done ? "text-muted-foreground line-through decoration-border-strong" : ""}`}>{h.name}</p>
                {h.unit ? (
                  <div className="mt-1.5 flex items-center gap-2">
                    <Progress value={h.value / h.target} color={h.color} className="h-1 max-w-36" label={h.name} />
                    <span className="text-[11px] text-muted-foreground tabular">{h.value} / {h.target} {h.unit}</span>
                  </div>
                ) : (
                  <p className="mt-0.5 text-xs text-muted-foreground">Спорт · каждый день</p>
                )}
              </div>
              <HabitIcon icon={h.icon} color={h.color} size="sm" />
            </li>
          );
        })}
      </ul>
      <AnimatePresence>
        {completed === habits.length && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-border bg-primary-soft/60"
          >
            <p className="px-5 py-3 text-[13px] font-medium text-primary-soft-foreground">Идеальный день: все привычки выполнены · +25 XP</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
