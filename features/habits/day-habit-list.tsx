"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarOff, Plus, Sparkles } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { qk } from "@/lib/query-keys";
import { calendarService } from "@/services/calendar.service";
import { useHabitDialog } from "./habit-dialog-provider";
import { DayHabitItem } from "./day-habit-item";

export function useDay(date: string, categoryId?: number | null) {
  return useQuery({
    queryKey: qk.day(date, categoryId),
    queryFn: () => calendarService.day(date, categoryId),
    placeholderData: (prev) => prev,
  });
}

export function DayHabitListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <ul className="divide-y divide-border" aria-busy>
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 px-5 py-3.5">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-2.5 w-1/3" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Список привычек на выбранный день. */
export function DayHabitList({ date, categoryId }: { date: string; categoryId?: number | null }) {
  const { data, isLoading, error, refetch } = useDay(date, categoryId);
  const { openCreate } = useHabitDialog();

  if (isLoading) return <DayHabitListSkeleton />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data) return null;

  if (data.items.length === 0) {
    return (
      <EmptyState
        icon={data.day.is_future ? CalendarOff : Sparkles}
        title={categoryId ? "В этой категории нет привычек на этот день" : "На этот день ничего не запланировано"}
        description="Создайте привычку или выберите готовую в библиотеке."
        action={
          <Button size="sm" onClick={() => openCreate()}>
            <Plus /> Новая привычка
          </Button>
        }
      />
    );
  }

  return (
    <ul className="divide-y divide-border">
      <AnimatePresence initial={false}>
        {data.items.map((item) => (
          <DayHabitItem key={item.habit.id} item={item} date={data.day.date} isPast={!data.day.is_today && !data.day.is_future} />
        ))}
      </AnimatePresence>
    </ul>
  );
}
