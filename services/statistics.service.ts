import { get } from "@/lib/api";
import type { DailyPoint, Heatmap, Overview, Report, ReportPeriod } from "@/types";

export const statisticsService = {
  overview: () => get<Overview>("/statistics/overview"),
  daily: (from: string, to: string) => get<DailyPoint[]>("/statistics/daily", { from, to }),
  heatmap: (weeks = 26) => get<Heatmap>("/statistics/heatmap", { weeks }),
  report: (period: ReportPeriod, offset = 0) => get<Report>("/statistics/report", { period, offset }),
};
