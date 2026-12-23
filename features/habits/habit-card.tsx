"use client";

import { Archive, ArchiveRestore, Bell, ExternalLink, Flame, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { useHabitActions } from "@/hooks/use-habits";
import { describeSchedule, describeTarget, streakLabel } from "@/lib/constants";
import { formatPercent } from "@/lib/utils";
import type { Habit } from "@/types";
import { HabitIcon } from "./habit-icon";
import { useHabitDialog } from "./habit-dialog-provider";

export function HabitCard({ habit }: { habit: Habit }) {
  const { openEdit } = useHabitDialog();
  const { archive, restore, remove } = useHabitActions();
  const [confirm, setConfirm] = useState(false);
  const stats = habit.stats;
  const archived = habit.status === "archived";
  const target = describeTarget(habit);

  return (
    <div className="group flex flex-col rounded-lg border border-border bg-surface p-4 shadow-xs transition-colors hover:border-border-strong">
      <div className="flex items-start gap-3">
        <HabitIcon icon={habit.icon} color={habit.color} />
        <div className="min-w-0 flex-1">
          <Link href={`/habits/${habit.id}`} className="block truncate text-sm font-semibold hover:text-primary">
            {habit.name}
          </Link>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {describeSchedule(habit)}
            {target ? ` · ${target}` : ""}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" className="-mt-1 -mr-1.5" aria-label={`Действия с «${habit.name}»`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem asChild>
              <Link href={`/habits/${habit.id}`}><ExternalLink /> Открыть</Link>
            </DropdownMenuItem>
            {!archived && (
              <DropdownMenuItem onSelect={() => openEdit(habit)}><Pencil /> Изменить</DropdownMenuItem>
            )}
            {archived ? (
              <DropdownMenuItem onSelect={() => restore.mutate(habit.id)}><ArchiveRestore /> Восстановить</DropdownMenuItem>
            ) : (
              <DropdownMenuItem onSelect={() => archive.mutate(habit.id)}><Archive /> В архив</DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem tone="danger" onSelect={() => setConfirm(true)}><Trash2 /> Удалить</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {habit.category && (
          <Badge variant="outline">
            <span className="size-1.5 rounded-full" style={{ backgroundColor: habit.category.color }} />
            {habit.category.name}
          </Badge>
        )}
        {habit.reminder && !archived && (
          <Badge variant="outline"><Bell /> {habit.reminder.time}</Badge>
        )}
        {habit.end_date && <Badge variant="outline">до {habit.end_date.split("-").reverse().join(".")}</Badge>}
        {archived && <Badge variant="warning">В архиве</Badge>}
      </div>

      {stats && (
        <div className="mt-4 border-t border-border pt-3">
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div>
              <p className="text-muted-foreground">Серия</p>
              <p className="mt-0.5 flex items-center gap-1 font-semibold tabular">
                {stats.current_streak > 0 && <Flame className="size-3 text-primary" />}
                {streakLabel(stats.current_streak, stats.streak_unit)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Рекорд</p>
              <p className="mt-0.5 font-semibold tabular">{streakLabel(stats.best_streak, stats.streak_unit)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Отметок</p>
              <p className="mt-0.5 font-semibold tabular">{stats.total_completions}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <Progress value={stats.rate_30d ?? 0} color={habit.color} className="h-1" label="Выполнение за 30 дней" />
            <span className="shrink-0 text-[11px] text-muted-foreground tabular">{formatPercent(stats.rate_30d)} за 30 дн.</span>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`Удалить «${habit.name}»?`}
        description="Вместе с привычкой будет удалена вся история отметок, а опыт за них — списан. Если хотите сохранить статистику, перенесите привычку в архив."
        loading={remove.isPending}
        onConfirm={() => remove.mutate(habit.id, { onSuccess: () => setConfirm(false) })}
      />
    </div>
  );
}
