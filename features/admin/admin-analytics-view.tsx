"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { FREQUENCY_LABELS, HABIT_TYPE_LABELS } from "@/lib/constants";
import { qk } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import { adminService } from "@/services/admin.service";
import { AdminSeriesChart, LabeledBars } from "./admin-charts";

export function AdminAnalyticsView() {
  const [days, setDays] = useState("30");
  const { data, error, refetch, isFetching } = useQuery({
    queryKey: qk.admin.analytics(Number(days)),
    queryFn: () => adminService.analytics(Number(days)),
    placeholderData: (p) => p,
  });

  return (
    <div>
      <PageHeader
        title="Аналитика"
        description="Рост аудитории и вовлечённость пользователей."
        actions={<Segmented aria-label="Период" value={days} onChange={setDays} options={[{ value: "7", label: "7 дней" }, { value: "30", label: "30 дней" }, { value: "90", label: "90 дней" }, { value: "365", label: "Год" }]} />}
      />
      {error ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : !data ? (
        <div className="grid gap-6 lg:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-72" />)}</div>
      ) : (
        <div className={cn("space-y-6 transition-opacity", isFetching && "opacity-70")}>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><div><CardTitle>Рост пользовательской базы</CardTitle><CardDescription>Всего зарегистрированных на дату</CardDescription></div></CardHeader>
              <CardContent><AdminSeriesChart data={data.series} metric="users_total" kind="area" /></CardContent>
            </Card>
            <Card>
              <CardHeader><div><CardTitle>Активные пользователи по дням</CardTitle><CardDescription>Пользователи, сделавшие хотя бы одну отметку</CardDescription></div></CardHeader>
              <CardContent><AdminSeriesChart data={data.series} metric="active_users" kind="area" /></CardContent>
            </Card>
            <Card>
              <CardHeader><div><CardTitle>Регистрации</CardTitle></div></CardHeader>
              <CardContent><AdminSeriesChart data={data.series} metric="registrations" /></CardContent>
            </Card>
            <Card>
              <CardHeader><div><CardTitle>Выполнения</CardTitle></div></CardHeader>
              <CardContent><AdminSeriesChart data={data.series} metric="completions" /></CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card>
              <CardHeader><div><CardTitle>Типы привычек</CardTitle></div></CardHeader>
              <CardContent><LabeledBars rows={data.distribution.habit_types.map((t) => ({ key: t.key, label: HABIT_TYPE_LABELS[t.key], value: t.count }))} /></CardContent>
            </Card>
            <Card>
              <CardHeader><div><CardTitle>Периодичность</CardTitle></div></CardHeader>
              <CardContent><LabeledBars rows={data.distribution.frequencies.map((t) => ({ key: t.key, label: FREQUENCY_LABELS[t.key], value: t.count }))} /></CardContent>
            </Card>
            <Card>
              <CardHeader><div><CardTitle>Самые активные</CardTitle><CardDescription>Выполнений за 30 дней</CardDescription></div></CardHeader>
              <CardContent className="space-y-2.5">
                {data.top_users.map((u, i) => (
                  <div key={u.id} className="flex items-center gap-2.5 text-[13px]">
                    <span className="w-4 text-xs text-subtle-foreground tabular">{i + 1}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate font-medium">{u.full_name}</span><span className="block truncate text-[11px] text-muted-foreground">ур. {u.level} · {u.email}</span></span>
                    <span className="text-xs font-semibold tabular">{u.completions}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><div><CardTitle>Категории</CardTitle><CardDescription>Выполнения за всё время · привычек в категории</CardDescription></div></CardHeader>
            <CardContent>
              <LabeledBars rows={data.categories.map((c) => ({ key: c.id ?? 0, label: c.name, color: c.color, value: c.completions, extra: `${c.habits} привыч.` }))} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
