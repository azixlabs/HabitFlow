import { del, get, post, put } from "@/lib/api";
import type { Achievement, Habit, HabitDetail, HabitLogItem, HabitPayload, LogResult } from "@/types";

export interface LogPayload {
  date?: string;
  value?: number;
  mode?: "set" | "increment";
  note?: string;
}

export const habitsService = {
  list: (status: "active" | "archived" | "all" = "active") => get<Habit[]>("/habits", { status }),
  get: (id: number) => get<HabitDetail>(`/habits/${id}`),
  create: (payload: HabitPayload) => post<{ habit: Habit; new_achievements: Achievement[] }>("/habits", payload),
  update: (id: number, payload: HabitPayload) => put<Habit>(`/habits/${id}`, payload),
  remove: (id: number) => del<null>(`/habits/${id}`),
  archive: (id: number) => post<Habit>(`/habits/${id}/archive`),
  restore: (id: number) => post<Habit>(`/habits/${id}/restore`),

  logs: (id: number, from?: string, to?: string) => get<HabitLogItem[]>(`/habits/${id}/logs`, { from, to }),
  log: (id: number, payload: LogPayload) => post<LogResult>(`/habits/${id}/logs`, payload),
  setLog: (id: number, date: string, value: number, note?: string) =>
    put<LogResult>(`/habits/${id}/logs/${date}`, { value, note }),
  unlog: (id: number, date: string) => del<LogResult>(`/habits/${id}/logs/${date}`),
};
