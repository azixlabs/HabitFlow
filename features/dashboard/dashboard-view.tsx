"use client";

import { CalendarCheck2, CheckCircle2, Flame, ListChecks, Percent, Plus, Trophy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ActivityHeatmap } from "@/components/charts/heatmap";
import { ProgressRing } from "@/components/charts/progress-ring";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { AchievementBadge } from "@/features/achievements/achievement-badge";
import { DayHabitList, useDay } from "@/features/habits/day-habit-list";
import { useHabitDialog } from "@/features/habits/habit-dialog-provider";
import { ProductivityChart } from "@/features/statistics/productivity-chart";
import { useDaily, useHeatmap, useOverview, useRecentAchievements } from "@/features/statistics/use-statistics";
import { useSession } from "@/hooks/use-session";
import { streakLabel } from "@/lib/constants";
import { fmt, greeting, relativeDayLabel, shiftDate, timeAgo } from "@/lib/dates";
import { formatPercent, plural } from "@/lib/utils";
import { StatTile } from "./stat-tile";
import { WeekStrip } from "./week-strip";

export function DashboardView() {
  const { data: session } = useSession();
  const overview = useOverview();
  const { openCreate } = useHabitDialog();
  const today = overview.data?.date;
  const [selected, setSelected] = useState<string | null>(null);
  const date = selected ?? today;

  if (overview.error) return <ErrorState error={overview.error} onRetry={() => overview.refetch()} />;
  if (!overview.data || !date || !session) return <DashboardSkeleton />;

  const o = overview.data;
  const tz = session.user.settings?.timezone ?? "Europe/Moscow";
  const weekDelta = o.week.rate !== null && o.week.previous_rate !== null ? Math.round((o.week.rate - o.week.previous_rate) * 100) : null;

  return (
    <div className="space-y-6">
      {/* ---------- Приветствие */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] text-muted-foreground first-letter:uppercase">{fmt(o.date, "EEEE, d MMMM")}</p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-[22px]">
            {greeting(tz)}, {session.user.first_name}
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {o.today.required === 0
              ? "На сегодня обязательных привычек нет."
              : o.today.completed === o.today.required
                ? "Все привычки на сегодня выполнены. Отличная работа."
                : `Осталось ${o.today.required - o.today.completed} ${plural(o.today.required - o.today.completed, ["привычка", "привычки", "привычек"])} из ${o.today.required}.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden w-44 sm:block">
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="text-muted-foreground">Прогресс дня</span>
              <span className="font-medium tabular">{o.today.completed}/{o.today.required}</span>
            </div>
            <Progress value={o.today.rate ?? 0} label="Прогресс дня" />
          </div>
          <Button onClick={() => openCreate()} className="hidden lg:inline-flex">
            <Plus /> Новая привычка
          </Button>
        </div>
      </div>

      {/* ---------- KPI */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <StatTile icon={ListChecks} label="Активные привычки" value={o.active_habits} hint={`${o.today.scheduled} в плане на сегодня`} />
        <StatTile icon={CheckCircle2} label="Выполнено сегодня" value={`${o.today.completed}/${o.today.required}`} hint={`Всего отметок: ${o.total_completions}`} accent />
        <StatTile
          icon={Percent}
          label="Выполнение за неделю"
          value={formatPercent(o.week.rate)}
          hint={weekDelta === null ? "Нет данных за прошлую неделю" : `${weekDelta >= 0 ? "+" : ""}${weekDelta} п.п. к прошлой неделе`}
        />
        <StatTile icon={Trophy} label="Самая длинная серия" value={streakLabel(o.longest_streak, "days")} hint={`Лучшая по привычке: ${o.best_habit_streak}`} />
        <StatTile icon={Flame} label="Текущая серия" value={streakLabel(o.current_streak, "days")} hint="Дни подряд с отметками" accent className="col-span-2 sm:col-span-1" />
      </div>

      {/* ---------- Неделя + список дня | прогресс */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="min-w-0">
          <div className="border-b border-border px-4 pt-4 pb-3 sm:px-5">
            <WeekStrip selected={date} today={o.date} onSelect={setSelected} />
          </div>
          <div className="flex items-center justify-between px-4 pt-3.5 pb-1 sm:px-5">
            <h2 className="text-sm font-semibold">
              {relativeDayLabel(date, o.date)}
              {date !== o.date && <span className="ml-1.5 font-normal text-muted-foreground">· {fmt(date, "EEEE")}</span>}
            </h2>
            {date > o.date && <span className="text-xs text-muted-foreground">Отмечать будущие дни нельзя</span>}
          </div>
          <DayHabitList date={date} />
        </Card>

        <div className="space-y-6">
          <DayProgressCard date={date} today={o.date} />
          <LevelCard level={o.level} perfectDays={o.perfect_days} />
        </div>
      </div>

      {/* ---------- Аналитика */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <ProductivityCard today={o.date} />
        <RecentAchievementsCard />
      </div>

      <HeatmapCard />
    </div>
  );
}

function DayProgressCard({ date, today }: { date: string; today: string }) {
  const { data } = useDay(date);
  const day = data?.day;
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Прогресс дня</CardTitle>
          <CardDescription>{relativeDayLabel(date, today)}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex items-center gap-5">
        {day ? (
          <ProgressRing value={day.rate ?? 0} size={116} sublabel={`${day.completed} из ${day.required}`} />
        ) : (
          <Skeleton className="size-[116px] rounded-full" />
        )}
        <div className="space-y-2.5 text-[13px]">
          <Row label="Запланировано" value={day?.required ?? "—"} />
          <Row label="Выполнено" value={day?.completed ?? "—"} />
          <Row label="Осталось" value={day ? day.required - day.completed : "—"} />
          {day?.perfect && <p className="text-xs font-medium text-primary">Идеальный день</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-28 justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium tabular">{value}</span>
    </div>
  );
}

function LevelCard({ level, perfectDays }: { level: { level: number; xp: number; level_start_xp: number; next_level_xp: number; xp_to_next: number; progress: number }; perfectDays: number }) {
  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-semibold">Уровень {level.level}</p>
          <p className="text-xs text-muted-foreground tabular">{level.xp} XP</p>
        </div>
        <Progress value={level.progress} className="mt-3" label="Прогресс уровня" />
        <p className="mt-2 text-xs text-muted-foreground tabular">
          До уровня {level.level + 1}: {level.xp_to_next} XP · идеальных дней: {perfectDays}
        </p>
      </CardContent>
    </Card>
  );
}

function ProductivityCard({ today }: { today: string }) {
  const from = shiftDate(today, -29);
  const { data, isLoading, error, refetch } = useDaily(from, today);
  const done = data?.reduce((s, d) => s + d.completed, 0) ?? 0;
  const req = data?.reduce((s, d) => s + d.required, 0) ?? 0;
  return (
    <Card className="min-w-0">
      <CardHeader>
        <div>
          <CardTitle>Продуктивность за 30 дней</CardTitle>
          <CardDescription>Доля выполненных привычек по дням</CardDescription>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold tabular">{req ? formatPercent(done / req) : "—"}</p>
          <p className="text-[11px] text-muted-foreground tabular">{done} из {req}</p>
        </div>
      </CardHeader>
      <CardContent>
        {error ? <ErrorState error={error} onRetry={() => refetch()} /> : isLoading || !data ? <Skeleton className="h-[200px]" /> : <ProductivityChart data={data} />}
      </CardContent>
    </Card>
  );
}

function RecentAchievementsCard() {
  const { data, isLoading } = useRecentAchievements();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Недавние достижения</CardTitle>
        <Link href="/achievements" className="text-xs font-medium text-primary hover:underline">Все</Link>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-11" />)}
        {data?.length === 0 && (
          <EmptyState icon={Trophy} title="Пока без наград" description="Первая отметка привычки откроет достижение «Первый шаг»." className="py-6" />
        )}
        {data?.map((a) => (
          <div key={a.id} className="flex items-center gap-3">
            <AchievementBadge achievement={{ ...a, unlocked: true }} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium">{a.title}</p>
              <p className="truncate text-[11px] text-muted-foreground">{a.unlocked_at ? timeAgo(a.unlocked_at) : ""}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function HeatmapCard() {
  const { data, isLoading } = useHeatmap(53);
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="flex items-center gap-2"><CalendarCheck2 className="size-4 text-muted-foreground" /> Активность за год</CardTitle>
          <CardDescription>{data ? `Дней с отметками: ${data.active_days}` : " "}</CardDescription>
        </div>
      </CardHeader>
      <CardContent>{isLoading || !data ? <Skeleton className="h-[120px]" /> : <ActivityHeatmap days={data.days} />}</CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy>
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-6 w-64" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[92px]" />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Skeleton className="h-[420px]" />
        <Skeleton className="h-[220px]" />
      </div>
    </div>
  );
}
