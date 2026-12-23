"use client";

import { Archive, ArchiveRestore, ArrowLeft, Bell, CalendarDays, Flame, Pencil, Target, Trash2, Trophy } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltipBox, axisProps } from "@/components/charts/chart-tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatTile } from "@/features/dashboard/stat-tile";
import { useHabit, useHabitActions, useLogHabit } from "@/hooks/use-habits";
import { FREQUENCY_LABELS, HABIT_TYPE_LABELS, describeSchedule, describeTarget, formatMinutes, formatValue, streakLabel } from "@/lib/constants";
import { WEEKDAYS_SHORT, fmt } from "@/lib/dates";
import { cn, formatPercent, withAlpha } from "@/lib/utils";
import type { Habit, HabitDetail } from "@/types";
import { HabitIcon } from "./habit-icon";
import { useHabitDialog } from "./habit-dialog-provider";

export function HabitDetailView({ id }: { id: number }) {
  const router = useRouter();
  const { data, isLoading, error, refetch } = useHabit(id);
  const { openEdit } = useHabitDialog();
  const { archive, restore, remove } = useHabitActions();
  const [confirm, setConfirm] = useState(false);
  const [showAll, setShowAll] = useState(false);

  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[92px]" />)}</div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const { habit } = data;
  const stats = habit.stats!;
  const archived = habit.status === "archived";

  return (
    <div className="space-y-6">
      <Link href="/habits" className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Все привычки
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3.5">
          <HabitIcon icon={habit.icon} color={habit.color} size="lg" />
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight">{habit.name}</h1>
            {habit.description && <p className="mt-1 max-w-xl text-[13px] text-muted-foreground">{habit.description}</p>}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <Badge variant="outline"><CalendarDays /> {describeSchedule(habit)}</Badge>
              <Badge variant="outline"><Target /> {HABIT_TYPE_LABELS[habit.habit_type]}{describeTarget(habit) ? `: ${describeTarget(habit)}` : ""}</Badge>
              {habit.category && <Badge variant="outline"><span className="size-1.5 rounded-full" style={{ backgroundColor: habit.category.color }} /> {habit.category.name}</Badge>}
              {habit.reminder && <Badge variant="outline"><Bell /> {habit.reminder.time}</Badge>}
              {archived && <Badge variant="warning">В архиве</Badge>}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          {!archived && <Button variant="outline" onClick={() => openEdit(habit)}><Pencil /> Изменить</Button>}
          {archived ? (
            <Button variant="outline" onClick={() => restore.mutate(habit.id)} loading={restore.isPending}><ArchiveRestore /> Восстановить</Button>
          ) : (
            <Button variant="outline" onClick={() => archive.mutate(habit.id)} loading={archive.isPending}><Archive /> В архив</Button>
          )}
          <Button variant="outline" size="icon" aria-label="Удалить привычку" onClick={() => setConfirm(true)}><Trash2 /></Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={Flame} label="Текущая серия" value={streakLabel(stats.current_streak, stats.streak_unit)} accent />
        <StatTile icon={Trophy} label="Лучшая серия" value={streakLabel(stats.best_streak, stats.streak_unit)} />
        <StatTile icon={Target} label="Всего выполнений" value={stats.total_completions} />
        <StatTile icon={CalendarDays} label="Выполнение за 30 дней" value={formatPercent(stats.rate_30d)} hint={FREQUENCY_LABELS[habit.frequency_type]} />
      </div>

      <HistoryCard detail={data} />

      {habit.habit_type !== "check" && <ValuesCard detail={data} />}

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Журнал отметок</CardTitle>
            <CardDescription>Последние 30 записей</CardDescription>
          </div>
        </CardHeader>
        {data.recent_logs.length === 0 ? (
          <EmptyState icon={CalendarDays} title="Отметок пока нет" description="Отметьте выполнение на дашборде или в календаре." className="py-8" />
        ) : (
          <ul className="divide-y divide-border border-t border-border">
            {(showAll ? data.recent_logs : data.recent_logs.slice(0, 10)).map((log) => (
              <li key={log.date} className="flex items-center gap-3 px-5 py-2.5 text-[13px]">
                <span className="w-28 shrink-0 text-muted-foreground first-letter:uppercase">{fmt(log.date, "EEEEEE, d MMM")}</span>
                <span className={cn("font-medium tabular", log.is_completed ? "text-primary" : "text-foreground")}>
                  {habit.habit_type === "check" ? "Выполнено" : formatAmount(habit, log.value)}
                </span>
                {!log.is_completed && <Badge variant="default">частично · {Math.round(log.progress * 100)}%</Badge>}
                {log.note && <span className="truncate text-muted-foreground">— {log.note}</span>}
              </li>
            ))}
          </ul>
        )}
        {data.recent_logs.length > 10 && (
          <div className="border-t border-border px-5 py-2.5">
            <Button variant="ghost" size="sm" onClick={() => setShowAll((v) => !v)}>
              {showAll ? "Свернуть" : `Показать все (${data.recent_logs.length})`}
            </Button>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`Удалить «${habit.name}»?`}
        description="История отметок будет удалена без возможности восстановления, а опыт за выполнения — списан."
        loading={remove.isPending}
        onConfirm={() => remove.mutate(habit.id, { onSuccess: () => router.replace("/habits") })}
      />
    </div>
  );
}

function formatAmount(habit: Habit, value: number) {
  return habit.habit_type === "duration" ? formatMinutes(value) : `${formatValue(value)} ${habit.unit}`;
}

/** История за 12 недель: клик по прошедшему дню отмечает/снимает выполнение (для простых привычек). */
function HistoryCard({ detail }: { detail: HabitDetail }) {
  const { habit, history } = detail;
  const log = useLogHabit();
  const weeks: (typeof history)[] = [];
  for (let i = 0; i < history.length; i += 7) weeks.push(history.slice(i, i + 7));
  const canToggle = habit.habit_type === "check" && habit.status === "active";

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>История за 12 недель</CardTitle>
          <CardDescription>
            {canToggle ? "Нажмите на прошедший день, чтобы отметить или снять выполнение" : "Заливка показывает долю выполнения цели"}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto scrollbar-none">
          <div className="grid w-max grid-cols-[24px_repeat(12,26px)] gap-1.5 sm:grid-cols-[24px_repeat(12,30px)]">
            <div className="grid grid-rows-7 gap-1.5">
              {WEEKDAYS_SHORT.map((d) => <span key={d} className="flex items-center text-[10px] text-subtle-foreground">{d}</span>)}
            </div>
            {weeks.map((week, wi) => (
              <div key={wi} className="grid grid-rows-7 gap-1.5">
                {week.map((d) => {
                  const clickable = canToggle && d.planned && !d.is_future;
                  const bg = !d.planned
                    ? "transparent"
                    : d.completed
                      ? habit.color
                      : d.progress > 0
                        ? withAlpha(habit.color, 0.15 + d.progress * 0.5)
                        : undefined;
                  return (
                    <button
                      key={d.date}
                      type="button"
                      disabled={!clickable || log.isPending}
                      onClick={() =>
                        log.mutate(
                          d.completed
                            ? { kind: "unlog", habitId: habit.id, date: d.date }
                            : { kind: "log", habitId: habit.id, date: d.date, payload: {} },
                        )
                      }
                      title={`${fmt(d.date, "d MMMM")}: ${!d.planned ? "не запланировано" : d.is_future ? "впереди" : d.completed ? "выполнено" : d.progress > 0 ? `${Math.round(d.progress * 100)}%` : "пропуск"}`}
                      aria-label={`${fmt(d.date, "d MMMM")}${d.completed ? ", выполнено" : ""}`}
                      className={cn(
                        "aspect-square w-full rounded-[4px] transition-transform",
                        d.planned && !d.completed && d.progress === 0 && (d.is_future ? "border border-dashed border-border" : "bg-muted"),
                        !d.planned && "border border-transparent bg-[repeating-linear-gradient(135deg,var(--border)_0_1px,transparent_1px_5px)]",
                        clickable && "cursor-pointer hover:scale-110 hover:ring-1 hover:ring-foreground/30",
                      )}
                      style={bg ? { backgroundColor: bg } : undefined}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px]" style={{ backgroundColor: habit.color }} /> Выполнено</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-muted" /> Пропуск</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-[repeating-linear-gradient(135deg,var(--border-strong)_0_1px,transparent_1px_3px)]" /> Не запланировано</span>
        </div>
      </CardContent>
    </Card>
  );
}

/** Значения по дням для количественных привычек с линией цели. */
function ValuesCard({ detail }: { detail: HabitDetail }) {
  const { habit } = detail;
  const rows = detail.history.filter((d) => d.planned && !d.is_future).slice(-42);
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Значения по дням</CardTitle>
          <CardDescription>Пунктир — дневная цель: {describeTarget(habit)}</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="-ml-2 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} barCategoryGap="20%" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="date" {...axisProps} tickFormatter={(v: string) => fmt(v, "d MMM")} minTickGap={24} />
              <YAxis {...axisProps} width={44} tickFormatter={(v: number) => formatValue(v)} />
              <ReferenceLine y={habit.target_value} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
              <Tooltip
                cursor={{ fill: "var(--muted)", opacity: 0.7 }}
                content={({ active, payload }) => {
                  const p = payload?.[0]?.payload as (typeof rows)[number] | undefined;
                  if (!active || !p) return null;
                  return (
                    <ChartTooltipBox
                      title={fmt(p.date, "d MMMM, EEEE")}
                      rows={[
                        { label: "Значение", value: formatAmount(habit, p.value), color: habit.color },
                        { label: "Цель", value: formatPercent(p.progress) },
                      ]}
                    />
                  );
                }}
              />
              <Bar dataKey="value" fill={habit.color} radius={[4, 4, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
