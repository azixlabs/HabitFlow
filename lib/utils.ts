import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Объединение CSS-классов Tailwind с разрешением конфликтов. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Склонение существительных после числительных:
 * plural(5, ["привычка", "привычки", "привычек"]) → "привычек"
 */
export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

export function pluralWithCount(n: number, forms: [string, string, string]): string {
  return `${formatNumber(n)} ${plural(n, forms)}`;
}

const numberFormatter = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });

export function formatNumber(n: number): string {
  return numberFormatter.format(n);
}

/** 0.8571 → "86%"; null → "—" */
export function formatPercent(rate: number | null | undefined, digits = 0): string {
  if (rate === null || rate === undefined) return "—";
  return `${(rate * 100).toFixed(digits)}%`;
}

export function initials(firstName: string, lastName?: string): string {
  return `${firstName.charAt(0)}${lastName?.charAt(0) ?? ""}`.toUpperCase();
}

/** Цвет с прозрачностью из HEX — для мягких фонов иконок привычек. */
export function withAlpha(hex: string, alpha: number): string {
  return `color-mix(in oklab, ${hex} ${Math.round(alpha * 100)}%, transparent)`;
}
