import type { FrequencyType, Habit, HabitType, NotificationType } from "@/types";
import { plural } from "./utils";

/** Приглушённая палитра для привычек: насыщенность снижена, чтобы интерфейс оставался спокойным. */
export const HABIT_COLORS = [
  "#0f9f73", "#3fa7a7", "#5b8def", "#6872c4", "#8b7cf6", "#c06c9c",
  "#e0607e", "#e8834e", "#c99a2e", "#7fa54a", "#5f7f6e", "#8a8f98",
];

export const HABIT_TYPE_LABELS: Record<HabitType, string> = {
  check: "Отметка",
  quantity: "Количество",
  duration: "Время",
};

export const HABIT_TYPE_HINTS: Record<HabitType, string> = {
  check: "Сделал или нет",
  quantity: "Страницы, литры, шаги",
  duration: "Минуты в день",
};

export const FREQUENCY_LABELS: Record<FrequencyType, string> = {
  daily: "Каждый день",
  weekdays: "По дням недели",
  times_per_week: "Несколько раз в неделю",
};

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  reminder: "Напоминание",
  achievement: "Достижение",
  level_up: "Новый уровень",
  weekly_summary: "Итоги недели",
  system: "Системное",
};

export const DIFFICULTY_LABELS = { easy: "Легко", medium: "Средне", hard: "Сложно" } as const;

export const TIER_LABELS = { bronze: "Бронза", silver: "Серебро", gold: "Золото" } as const;

export const CONDITION_LABELS = {
  total_completions: "Всего выполнений",
  activity_streak: "Серия активности (дней)",
  perfect_days: "Идеальных дней",
  habits_created: "Создано привычек",
  level: "Уровень",
} as const;

const WEEKDAY_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

/** Человекочитаемое описание расписания: «Пн, Ср, Пт», «3 раза в неделю». */
export function describeSchedule(h: Pick<Habit, "frequency_type" | "weekdays" | "times_per_week">): string {
  if (h.frequency_type === "daily") return "Каждый день";
  if (h.frequency_type === "times_per_week") {
    const n = h.times_per_week ?? 1;
    return `${n} ${plural(n, ["раз", "раза", "раз"])} в неделю`;
  }
  const days = [...h.weekdays].sort();
  if (days.join() === "1,2,3,4,5") return "По будням";
  if (days.join() === "6,7") return "По выходным";
  return days.map((d) => WEEKDAY_SHORT[d - 1]).join(", ");
}

/** Описание цели: «20 стр.», «30 мин», «2 ч». */
export function describeTarget(h: Pick<Habit, "habit_type" | "target_value" | "unit">): string | null {
  if (h.habit_type === "check") return null;
  if (h.habit_type === "duration") return formatMinutes(h.target_value);
  return `${formatValue(h.target_value)} ${h.unit}`;
}

export function formatValue(value: number): string {
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(value);
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${formatValue(minutes)} мин`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m ? `${h} ч ${m} мин` : `${h} ч`;
}

/** Шаги быстрого добавления для количественных привычек. */
export function quickSteps(h: Pick<Habit, "habit_type" | "target_value" | "unit">): number[] {
  if (h.habit_type === "duration") {
    return h.target_value >= 60 ? [15, 30, 60] : h.target_value >= 20 ? [5, 10, 15] : [1, 5];
  }
  const t = h.target_value;
  if (t <= 3) return [0.25, 0.5, 1].filter((s) => s <= t);
  if (t <= 20) return [1, 5].filter((s) => s <= t);
  if (t <= 100) return [5, 10, 20];
  if (t <= 2000) return [100, 250, 500];
  return [1000, 2500, 5000];
}

export function streakLabel(n: number, unit: "days" | "weeks"): string {
  return unit === "weeks" ? `${n} ${plural(n, ["неделя", "недели", "недель"])}` : `${n} ${plural(n, ["день", "дня", "дней"])}`;
}

export const TIMEZONES = [
  "Europe/Kaliningrad", "Europe/Moscow", "Europe/Samara", "Asia/Yekaterinburg", "Asia/Omsk", "Asia/Novosibirsk",
  "Asia/Krasnoyarsk", "Asia/Irkutsk", "Asia/Yakutsk", "Asia/Vladivostok", "Asia/Magadan", "Asia/Kamchatka",
  "Europe/Minsk", "Europe/Kyiv", "Asia/Almaty", "Asia/Tashkent", "Asia/Bishkek", "Asia/Tbilisi", "Asia/Yerevan",
  "Asia/Baku", "Europe/Istanbul", "Europe/Berlin", "Europe/London", "America/New_York", "UTC",
];
