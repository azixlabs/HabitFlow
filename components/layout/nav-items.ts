import {
  BarChart3, CalendarDays, LayoutDashboard, Library, ListChecks, Trophy, type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const APP_NAV: NavItem[] = [
  { href: "/dashboard", label: "Обзор", icon: LayoutDashboard },
  { href: "/habits", label: "Привычки", icon: ListChecks },
  { href: "/calendar", label: "Календарь", icon: CalendarDays },
  { href: "/statistics", label: "Статистика", icon: BarChart3 },
  { href: "/achievements", label: "Достижения", icon: Trophy },
  { href: "/templates", label: "Библиотека", icon: Library },
];

/** Пункты нижней панели на смартфоне (остальное — в меню «Ещё»). */
export const MOBILE_NAV = APP_NAV.slice(0, 4);
