"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Lock, Sparkles, Trophy, Zap } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Progress } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { CONDITION_LABELS, TIER_LABELS } from "@/lib/constants";
import { formatDateTime, formatLongDate, timeAgo } from "@/lib/dates";
import { qk } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import { achievementsService } from "@/services/achievements.service";
import type { Achievement, XpTransaction } from "@/types";
import { AchievementBadge } from "./achievement-badge";

const XP_RULES = [
  { label: "Выполнение привычки", value: "+10 XP" },
  { label: "Идеальный день", value: "+25 XP" },
  { label: "Достижение", value: "по награде" },
];

export function AchievementsView() {
  const { data, error, refetch, isLoading } = useQuery({ queryKey: qk.achievements, queryFn: achievementsService.list });
  const xp = useQuery({ queryKey: qk.xp, queryFn: achievementsService.xp });
  const [filter, setFilter] = useState<"all" | "unlocked" | "locked">("all");

  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  const items = (data?.items ?? []).filter((a) => (filter === "all" ? true : filter === "unlocked" ? a.unlocked : !a.unlocked));
  const level = data?.level;

  return (
    <div>
      <PageHeader title="Достижения" description="Опыт и награды начисляются сервером за реальные выполнения — повторная отметка не даёт повторной награды." />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          {/* Уровень */}
          <Card>
            <CardContent className="flex flex-col gap-5 pt-5 sm:flex-row sm:items-center">
              {level ? (
                <>
                  <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <span className="text-[10px] font-medium uppercase tracking-wide opacity-80">ур.</span>
                    <span className="-mt-0.5 text-2xl font-semibold leading-none tabular">{level.level}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between">
                      <p className="text-sm font-semibold">Уровень {level.level}</p>
                      <p className="text-xs text-muted-foreground tabular">{level.xp} XP всего</p>
                    </div>
                    <Progress value={level.progress} className="mt-2.5 h-2" label="Прогресс до следующего уровня" />
                    <p className="mt-2 text-xs text-muted-foreground tabular">
                      {level.xp - level.level_start_xp} из {level.next_level_xp - level.level_start_xp} XP · до уровня {level.level + 1} осталось {level.xp_to_next} XP
                    </p>
                  </div>
                </>
              ) : (
                <Skeleton className="h-16 w-full" />
              )}
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold">
              Коллекция{" "}
              <span className="font-normal text-muted-foreground tabular">{data ? `${data.unlocked} из ${data.total}` : ""}</span>
            </p>
            <Segmented
              size="sm"
              aria-label="Фильтр достижений"
              value={filter}
              onChange={setFilter}
              options={[{ value: "all", label: "Все" }, { value: "unlocked", label: "Получены" }, { value: "locked", label: "В процессе" }]}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {isLoading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[118px]" />)}
            {items.map((a) => <AchievementCard key={a.id} achievement={a} />)}
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2"><Zap className="size-4 text-primary" /> Как начисляется опыт</CardTitle>
                <CardDescription>Уровень L требует 50·L·(L−1) XP</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {XP_RULES.map((r) => (
                <div key={r.label} className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">{r.label}</span>
                  <span className="font-medium tabular">{r.value}</span>
                </div>
              ))}
              <p className="pt-1 text-[11px] leading-relaxed text-subtle-foreground">Если снять отметку, опыт за неё списывается — так «накрутить» уровень невозможно.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>История опыта</CardTitle></CardHeader>
            <CardContent className="space-y-0 p-0">
              {xp.isLoading && <div className="space-y-2 px-5 pb-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8" />)}</div>}
              <ul className="max-h-[420px] divide-y divide-border overflow-y-auto border-t border-border">
                {xp.data?.transactions.map((t) => <XpRow key={t.id} t={t} />)}
                {xp.data?.transactions.length === 0 && <li className="px-5 py-6 text-center text-xs text-muted-foreground">Опыта пока нет</li>}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function XpRow({ t }: { t: XpTransaction }) {
  const Icon = t.source_type === "achievement" ? Trophy : t.source_type === "perfect_day" ? Sparkles : CheckCircle2;
  return (
    <li className="flex items-center gap-2.5 px-5 py-2.5" title={formatDateTime(t.created_at)}>
      <Icon className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate text-[13px]">{t.description}</span>
      <span className="shrink-0 text-[11px] text-subtle-foreground">{timeAgo(t.created_at)}</span>
      <span className="w-12 shrink-0 text-right text-xs font-semibold text-primary tabular">+{t.amount}</span>
    </li>
  );
}

function AchievementCard({ achievement: a }: { achievement: Achievement }) {
  return (
    <div className={cn("flex gap-3.5 rounded-lg border bg-surface p-4 shadow-xs", a.unlocked ? "border-border" : "border-dashed border-border-strong bg-surface-2")}>
      <AchievementBadge achievement={a} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className={cn("text-sm font-semibold", !a.unlocked && "text-muted-foreground")}>{a.title}</p>
          <Badge variant={a.unlocked ? "primary" : "outline"} className="shrink-0">
            {a.unlocked ? TIER_LABELS[a.tier] : <><Lock /> {TIER_LABELS[a.tier]}</>}
          </Badge>
        </div>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{a.description}</p>
        {a.unlocked ? (
          <p className="mt-2.5 text-[11px] text-muted-foreground">
            Получено {formatLongDate(a.unlocked_at)}{a.xp_reward ? ` · +${a.xp_reward} XP` : ""}
          </p>
        ) : (
          <div className="mt-2.5">
            <Progress value={a.progress ?? 0} className="h-1" label={`Прогресс «${a.title}»`} />
            <p className="mt-1.5 text-[11px] text-muted-foreground tabular">
              {CONDITION_LABELS[a.condition_type]}: {a.current_value} / {a.condition_value}
              {a.xp_reward ? ` · награда +${a.xp_reward} XP` : ""}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
