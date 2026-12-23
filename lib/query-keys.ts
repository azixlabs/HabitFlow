/**
 * Ключи TanStack Query в одном месте — чтобы инвалидация кэша после мутаций
 * была явной и предсказуемой.
 */
export const qk = {
  session: ["session"] as const,
  habits: (status: string = "active") => ["habits", status] as const,
  habitsAll: ["habits"] as const,
  habit: (id: number) => ["habit", id] as const,
  categories: ["categories"] as const,
  day: (date: string, categoryId?: number | null) => ["calendar", "day", date, categoryId ?? null] as const,
  calendar: (from: string, to: string, categoryId?: number | null) => ["calendar", "range", from, to, categoryId ?? null] as const,
  calendarAll: ["calendar"] as const,
  overview: ["statistics", "overview"] as const,
  daily: (from: string, to: string) => ["statistics", "daily", from, to] as const,
  heatmap: (weeks: number) => ["statistics", "heatmap", weeks] as const,
  report: (period: string, offset: number) => ["statistics", "report", period, offset] as const,
  statisticsAll: ["statistics"] as const,
  achievements: ["achievements"] as const,
  recentAchievements: ["achievements", "recent"] as const,
  xp: ["achievements", "xp"] as const,
  templates: (params: Record<string, unknown>) => ["templates", params] as const,
  notifications: (params: Record<string, unknown>) => ["notifications", params] as const,
  notificationsAll: ["notifications"] as const,
  profile: ["profile"] as const,
  admin: {
    dashboard: ["admin", "dashboard"] as const,
    analytics: (days: number) => ["admin", "analytics", days] as const,
    users: (params: Record<string, unknown>) => ["admin", "users", params] as const,
    categories: ["admin", "categories"] as const,
    templates: ["admin", "templates"] as const,
    achievements: ["admin", "achievements"] as const,
  },
};
