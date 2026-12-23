import {
  addDays,
  differenceInCalendarDays,
  endOfMonth,
  endOfWeek,
  format,
  formatDistanceToNowStrict,
  isValid,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ru } from "date-fns/locale";

/**
 * Даты в API — строки «ГГГГ-ММ-ДД» в часовом поясе пользователя.
 * Чтобы не зависеть от часового пояса браузера, «сегодня» берётся с сервера
 * (поле date в ответах), а здесь мы работаем с датами как с календарными днями.
 */

export const WEEK_OPTIONS = { weekStartsOn: 1 as const, locale: ru };

export function toISODate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/** Парсинг «ГГГГ-ММ-ДД» как локальной полуночи (без сдвига часового пояса). */
export function fromISODate(value: string): Date {
  return parseISO(value);
}

export function shiftDate(value: string, days: number): string {
  return toISODate(addDays(fromISODate(value), days));
}

export function weekRange(value: string): { from: string; to: string } {
  const d = fromISODate(value);
  return { from: toISODate(startOfWeek(d, WEEK_OPTIONS)), to: toISODate(endOfWeek(d, WEEK_OPTIONS)) };
}

export function monthRange(value: string): { from: string; to: string } {
  const d = fromISODate(value);
  return { from: toISODate(startOfMonth(d)), to: toISODate(endOfMonth(d)) };
}

export function fmt(value: string, pattern: string): string {
  const d = fromISODate(value);
  return isValid(d) ? format(d, pattern, { locale: ru }) : value;
}

/** «Сегодня», «Вчера», «Завтра» или «12 ноября». */
export function relativeDayLabel(value: string, today: string): string {
  const diff = differenceInCalendarDays(fromISODate(value), fromISODate(today));
  if (diff === 0) return "Сегодня";
  if (diff === -1) return "Вчера";
  if (diff === 1) return "Завтра";
  return fmt(value, "d MMMM");
}

/** Время с момента события для ленты уведомлений: «5 минут назад». */
export function timeAgo(iso: string): string {
  const d = new Date(iso);
  if (!isValid(d)) return "";
  if (Date.now() - d.getTime() < 60_000) return "только что";
  return formatDistanceToNowStrict(d, { addSuffix: true, locale: ru });
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return isValid(d) ? format(d, "d MMM yyyy, HH:mm", { locale: ru }) : "—";
}

export function formatLongDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return isValid(d) ? format(d, "d MMMM yyyy", { locale: ru }) : "—";
}

/** Приветствие по времени суток в часовом поясе пользователя. */
export function greeting(timezone: string): string {
  const hour = Number(
    new Intl.DateTimeFormat("ru-RU", { hour: "numeric", hourCycle: "h23", timeZone: timezone }).format(new Date()),
  );
  if (hour < 5) return "Доброй ночи";
  if (hour < 12) return "Доброе утро";
  if (hour < 18) return "Добрый день";
  return "Добрый вечер";
}

/** Сегодняшняя дата в указанном часовом поясе — до ответа сервера. */
export function todayIn(timezone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(),
  );
}

export const WEEKDAYS_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
export const WEEKDAYS_FULL = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];
