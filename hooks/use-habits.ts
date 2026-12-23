"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { errorMessage } from "@/lib/api";
import { qk } from "@/lib/query-keys";
import { categoriesService } from "@/services/categories.service";
import { habitsService, type LogPayload } from "@/services/habits.service";
import { useRewards } from "@/components/rewards-provider";
import type { DayResponse, HabitPayload, LogResult, Session } from "@/types";

export function useHabits(status: "active" | "archived" | "all" = "active") {
  return useQuery({ queryKey: qk.habits(status), queryFn: () => habitsService.list(status) });
}

export function useHabit(id: number) {
  return useQuery({ queryKey: qk.habit(id), queryFn: () => habitsService.get(id), enabled: Number.isFinite(id) });
}

export function useCategories() {
  return useQuery({ queryKey: qk.categories, queryFn: categoriesService.list, staleTime: 5 * 60_000 });
}

/** После изменения данных о привычках обновляем всё, что от них зависит. */
function useInvalidateProgress() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: qk.habitsAll }),
      qc.invalidateQueries({ queryKey: ["habit"] }),
      qc.invalidateQueries({ queryKey: qk.calendarAll }),
      qc.invalidateQueries({ queryKey: qk.statisticsAll }),
      qc.invalidateQueries({ queryKey: qk.achievements }),
      qc.invalidateQueries({ queryKey: qk.categories }),
      qc.invalidateQueries({ queryKey: qk.profile }),
      qc.invalidateQueries({ queryKey: qk.notificationsAll }),
      qc.invalidateQueries({ queryKey: qk.session }),
    ]);
}

export function useSaveHabit() {
  const invalidate = useInvalidateProgress();
  const { celebrate } = useRewards();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: HabitPayload }) =>
      id ? habitsService.update(id, payload).then((habit) => ({ habit, new_achievements: [] })) : habitsService.create(payload),
    onSuccess: (result, vars) => {
      toast.success(vars.id ? "Изменения сохранены" : `Привычка «${result.habit.name}» создана`);
      if (result.new_achievements.length) {
        celebrate({ xp_delta: 0, level_up: false, perfect_day: false, new_achievements: result.new_achievements });
      }
      invalidate();
    },
  });
}

export function useHabitActions() {
  const invalidate = useInvalidateProgress();
  const onError = (e: unknown) => toast.error(errorMessage(e));

  const archive = useMutation({
    mutationFn: habitsService.archive,
    onSuccess: (h) => {
      toast.success(`«${h.name}» перенесена в архив`);
      invalidate();
    },
    onError,
  });
  const restore = useMutation({
    mutationFn: habitsService.restore,
    onSuccess: (h) => {
      toast.success(`«${h.name}» снова активна`);
      invalidate();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: habitsService.remove,
    onSuccess: () => {
      toast.success("Привычка удалена");
      invalidate();
    },
    onError,
  });
  return { archive, restore, remove };
}

type LogVariables =
  | { kind: "log"; habitId: number; date: string; payload: LogPayload }
  | { kind: "set"; habitId: number; date: string; value: number }
  | { kind: "unlog"; habitId: number; date: string };

/**
 * Отметка выполнения с оптимистичным обновлением списка дня:
 * интерфейс реагирует мгновенно, а итоговые цифры (XP, серии, прогресс)
 * приходят с сервера и обновляют кэш.
 */
export function useLogHabit() {
  const qc = useQueryClient();
  const invalidate = useInvalidateProgress();
  const { celebrate } = useRewards();

  return useMutation<LogResult, unknown, LogVariables, { snapshots: [readonly unknown[], DayResponse | undefined][] }>({
    mutationFn: (v) => {
      if (v.kind === "unlog") return habitsService.unlog(v.habitId, v.date);
      if (v.kind === "set") return habitsService.setLog(v.habitId, v.date, v.value);
      return habitsService.log(v.habitId, { ...v.payload, date: v.date });
    },
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: ["calendar", "day", v.date] });
      const snapshots = qc.getQueriesData<DayResponse>({ queryKey: ["calendar", "day", v.date] });

      qc.setQueriesData<DayResponse>({ queryKey: ["calendar", "day", v.date] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          items: old.items.map((item) => {
            if (item.habit.id !== v.habitId) return item;
            const target = item.habit.target_value;
            let value = item.entry.value;
            if (v.kind === "unlog") value = 0;
            else if (v.kind === "set") value = v.value;
            else if (item.habit.habit_type === "check") value = 1;
            else if (v.payload.mode === "increment") value = Math.max(0, value + (v.payload.value ?? 0));
            else value = v.payload.value ?? target;
            return {
              ...item,
              entry: { ...item.entry, value, progress: Math.min(1, value / target), completed: value >= target },
            };
          }),
        };
      });
      return { snapshots };
    },
    onError: (e, _v, ctx) => {
      ctx?.snapshots.forEach(([key, data]) => qc.setQueryData(key, data));
      toast.error(errorMessage(e));
    },
    onSuccess: (result) => {
      celebrate(result.rewards);
      qc.setQueryData<Session | null>(qk.session, (s) => (s ? { ...s, level: result.rewards.level } : s));
    },
    onSettled: () => invalidate(),
  });
}
