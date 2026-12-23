"use client";

import { useQuery } from "@tanstack/react-query";
import { qk } from "@/lib/query-keys";
import { achievementsService } from "@/services/achievements.service";
import { calendarService } from "@/services/calendar.service";
import { statisticsService } from "@/services/statistics.service";
import type { ReportPeriod } from "@/types";

export const useOverview = () => useQuery({ queryKey: qk.overview, queryFn: statisticsService.overview });

export const useDaily = (from: string, to: string) =>
  useQuery({ queryKey: qk.daily(from, to), queryFn: () => statisticsService.daily(from, to), enabled: Boolean(from && to) });

export const useHeatmap = (weeks: number) =>
  useQuery({ queryKey: qk.heatmap(weeks), queryFn: () => statisticsService.heatmap(weeks) });

export const useReport = (period: ReportPeriod, offset: number) =>
  useQuery({ queryKey: qk.report(period, offset), queryFn: () => statisticsService.report(period, offset), placeholderData: (p) => p });

export const useCalendarRange = (from: string, to: string, categoryId?: number | null) =>
  useQuery({
    queryKey: qk.calendar(from, to, categoryId),
    queryFn: () => calendarService.range(from, to, categoryId),
    placeholderData: (p) => p,
    enabled: Boolean(from && to),
  });

export const useRecentAchievements = () =>
  useQuery({ queryKey: qk.recentAchievements, queryFn: () => achievementsService.recent(4) });
