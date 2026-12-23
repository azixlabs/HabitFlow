"use client";

import { useQuery } from "@tanstack/react-query";
import { Activity, Award, CheckCircle2, ListChecks, UserPlus, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatTile } from "@/features/dashboard/stat-tile";
import { HabitIcon } from "@/features/habits/habit-icon";
import { qk } from "@/lib/query-keys";
import { adminService } from "@/services/admin.service";
import { AdminSeriesChart, LabeledBars } from "./admin-charts";

function delta(cur: number, prev: number) {
  const d = cur - prev;
  return `${d >= 0 ? "+" : ""}${d} к прошлой неделе`;
}

export function AdminDashboardView() {
  const { data, error, refetch } = useQuery({ queryKey: qk.admin.dashboard, queryFn: adminService.dashboard });
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <div>
      <PageHeader title="Обзор платформы" description="Сводные показатели по всем пользователям за последние 30 дней." />
      {!data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[92px]" />)}</div>
          <Skeleton className="h-72" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
            <StatTile icon={Users} label="Пользователей" value={data.summary.users_total} hint={`заблокировано: ${data.summary.users_blocked}`} />
            <StatTile icon={Activity} label="Активны за 7 дней" value={data.summary.users_active_7d} hint={`за 30 дней: ${data.summary.users_active_30d}`} accent />
            <StatTile icon={UserPlus} label="Новых за 7 дней" value={data.summary.users_new_7d} hint={delta(data.summary.users_new_7d, data.summary.users_new_prev_7d)} />
            <StatTile icon={ListChecks} label="Привычек" value={data.summary.habits_total} hint={`активных: ${data.summary.habits_active}`} />
            <StatTile icon={CheckCircle2} label="Выполнений" value={data.summary.completions_total} hint={delta(data.summary.completions_7d, data.summary.completions_prev_7d)} />
            <StatTile icon={Award} label="Наград выдано" value={data.summary.achievements_unlocked} hint={`шаблонов: ${data.summary.templates_active}`} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><div><CardTitle>Динамика регистраций</CardTitle><CardDescription>Новые аккаунты по дням</CardDescription></div></CardHeader>
              <CardContent><AdminSeriesChart data={data.series} metric="registrations" /></CardContent>
            </Card>
            <Card>
              <CardHeader><div><CardTitle>Выполнения привычек</CardTitle><CardDescription>Отметки всех пользователей по дням</CardDescription></div></CardHeader>
              <CardContent><AdminSeriesChart data={data.series} metric="completions" kind="area" /></CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <Card>
              <CardHeader><div><CardTitle>Популярные категории</CardTitle><CardDescription>Количество привычек · пользователей</CardDescription></div></CardHeader>
              <CardContent>
                <LabeledBars rows={data.categories.map((c) => ({ key: c.id ?? 0, label: c.name, color: c.color, value: c.habits, extra: `${c.users} польз.` }))} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Популярные шаблоны</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {data.top_templates.map((t, i) => (
                  <div key={t.id} className="flex items-center gap-3">
                    <span className="w-4 text-xs text-subtle-foreground tabular">{i + 1}</span>
                    <HabitIcon icon={t.icon} color={t.color} size="sm" />
                    <span className="flex-1 truncate text-[13px]">{t.name}</span>
                    <span className="text-xs font-semibold tabular">{t.uses_count}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
