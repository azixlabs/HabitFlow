"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Minus, MoreHorizontal, Pencil, Plus, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { useLogHabit } from "@/hooks/use-habits";
import { describeTarget, formatMinutes, formatValue, quickSteps } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { DayItem } from "@/types";
import { CheckButton } from "./check-button";
import { HabitIcon } from "./habit-icon";
import { useHabitDialog } from "./habit-dialog-provider";

function formatAmount(value: number, habitType: string, unit: string) {
  return habitType === "duration" ? formatMinutes(value) : `${formatValue(value)} ${unit}`;
}

/**
 * Строка привычки в списке дня.
 *  • «Отметка» — один клик по кругу;
 *  • количественные цели и цели по времени — быстрые шаги (+5 мин, +0.25 л) и ввод точного значения;
 *    поддерживается частичное выполнение.
 */
export function DayHabitItem({ item, date, isPast = false }: { item: DayItem; date: string; isPast?: boolean }) {
  const { habit, entry, can_log } = item;
  const log = useLogHabit();
  const { openEdit } = useHabitDialog();
  const [popover, setPopover] = useState(false);
  const [custom, setCustom] = useState("");
  const [xpFloat, setXpFloat] = useState(0);

  const isCheck = habit.habit_type === "check";
  const steps = quickSteps(habit);

  const flashXp = (wasCompleted: boolean, willComplete: boolean) => {
    if (!wasCompleted && willComplete) setXpFloat((n) => n + 1);
  };

  const toggle = () => {
    if (!can_log) return;
    if (isCheck) {
      flashXp(entry.completed, !entry.completed);
      log.mutate(entry.completed ? { kind: "unlog", habitId: habit.id, date } : { kind: "log", habitId: habit.id, date, payload: {} });
    }
  };

  const increment = (step: number) => {
    const next = Math.max(0, entry.value + step);
    flashXp(entry.completed, next >= habit.target_value);
    if (next <= 0) log.mutate({ kind: "unlog", habitId: habit.id, date });
    else log.mutate({ kind: "log", habitId: habit.id, date, payload: { value: step, mode: "increment" } });
  };

  const setExact = (value: number) => {
    flashXp(entry.completed, value >= habit.target_value);
    if (value <= 0) log.mutate({ kind: "unlog", habitId: habit.id, date });
    else log.mutate({ kind: "set", habitId: habit.id, date, value });
    setPopover(false);
    setCustom("");
  };

  const target = describeTarget(habit);

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={cn("group relative flex items-center gap-3 px-4 py-3 transition-colors sm:px-5", entry.completed && "bg-surface-2")}
    >
      {/* Кнопка выполнения */}
      <div className="relative">
        {isCheck ? (
          <CheckButton
            progress={entry.progress}
            completed={entry.completed}
            color={habit.color}
            onClick={toggle}
            disabled={!can_log}
            label={entry.completed ? `Снять отметку «${habit.name}»` : `Отметить «${habit.name}» выполненной`}
          />
        ) : (
          <Popover open={popover} onOpenChange={setPopover}>
            <PopoverTrigger asChild>
              <CheckButton
                progress={entry.progress}
                completed={entry.completed}
                color={habit.color}
                disabled={!can_log}
                label={`Внести прогресс «${habit.name}»`}
              />
            </PopoverTrigger>
            <PopoverContent align="start" className="w-64 p-3.5">
              <p className="text-[13px] font-semibold">{habit.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground tabular">
                {formatAmount(entry.value, habit.habit_type, habit.unit)} из {target}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {steps.map((s) => (
                  <Button key={s} size="sm" variant="soft" onClick={() => increment(s)} disabled={log.isPending}>
                    <Plus /> {habit.habit_type === "duration" ? `${s} мин` : formatValue(s)}
                  </Button>
                ))}
                {entry.value > 0 && (
                  <Button size="sm" variant="outline" onClick={() => increment(-steps[0])} aria-label={`Уменьшить на ${steps[0]}`}>
                    <Minus />
                  </Button>
                )}
              </div>
              <form
                className="mt-3 flex gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  const n = Number(custom.replace(",", "."));
                  if (custom !== "" && Number.isFinite(n) && n >= 0) setExact(n);
                }}
              >
                <Input
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  inputMode="decimal"
                  placeholder={`Всего, ${habit.habit_type === "duration" ? "мин" : habit.unit}`}
                  aria-label="Точное значение"
                  className="h-8"
                />
                <Button size="sm" type="submit" variant="outline">ОК</Button>
              </form>
              <div className="mt-3 flex gap-1.5 border-t border-border pt-3">
                <Button size="sm" className="flex-1" onClick={() => setExact(habit.target_value)} disabled={entry.completed}>
                  Выполнено полностью
                </Button>
                {entry.value > 0 && (
                  <Button size="icon-sm" variant="ghost" aria-label="Сбросить" onClick={() => setExact(0)}>
                    <RotateCcw />
                  </Button>
                )}
              </div>
            </PopoverContent>
          </Popover>
        )}

        {/* «+10 XP» над кнопкой при выполнении */}
        <AnimatePresence>
          {xpFloat > 0 && (
            <motion.span
              key={xpFloat}
              className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold text-primary"
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 1, 1, 0], y: -22 }}
              transition={{ duration: 1.1, ease: "easeOut" }}
              onAnimationComplete={() => setXpFloat(0)}
            >
              +10 XP
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Название и прогресс */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Link
            href={`/habits/${habit.id}`}
            className={cn(
              "truncate text-sm font-medium transition-colors hover:text-primary",
              entry.completed && "text-muted-foreground line-through decoration-border-strong",
            )}
          >
            {habit.name}
          </Link>
          {isPast && entry.required && !entry.completed && (
            <Badge variant="danger" className="shrink-0">пропуск</Badge>
          )}
          {entry.flexible && (
            <Badge variant={entry.required ? "warning" : "default"} className="shrink-0 tabular">
              {entry.week_done}/{entry.week_target} за неделю
            </Badge>
          )}
        </div>
        {!isCheck ? (
          <div className="mt-1.5 flex items-center gap-2.5">
            <Progress value={entry.progress} color={habit.color} className="h-1 max-w-48" label={`Прогресс «${habit.name}»`} />
            <span className="shrink-0 text-xs text-muted-foreground tabular">
              {formatAmount(entry.value, habit.habit_type, habit.unit)} / {target}
            </span>
          </div>
        ) : (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {habit.category?.name ?? "Без категории"}
            {entry.flexible && !entry.required && !entry.completed ? " · по желанию сегодня" : ""}
            {entry.note ? ` · ${entry.note}` : ""}
          </p>
        )}
      </div>

      <HabitIcon icon={habit.icon} color={habit.color} size="sm" className="hidden sm:inline-flex" />
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Изменить «${habit.name}»`}
        className="text-subtle-foreground sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
        onClick={() => openEdit(habit)}
      >
        {can_log ? <Pencil /> : <MoreHorizontal />}
      </Button>
    </motion.li>
  );
}
