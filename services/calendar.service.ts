import { get } from "@/lib/api";
import type { CalendarResponse, DayResponse } from "@/types";

export const calendarService = {
  range: (from: string, to: string, categoryId?: number | null) =>
    get<CalendarResponse>("/calendar", { from, to, category_id: categoryId ?? undefined }),
  day: (date?: string, categoryId?: number | null) =>
    get<DayResponse>("/calendar/day", { date, category_id: categoryId ?? undefined }),
};
