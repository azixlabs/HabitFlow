/* Типы данных REST API HabitFlow (зеркалируют JSON-ответы PHP-бэкенда). */

export type Role = "user" | "admin";
export type Theme = "light" | "dark" | "system";
export type HabitType = "check" | "quantity" | "duration";
export type FrequencyType = "daily" | "weekdays" | "times_per_week";
export type HabitStatus = "active" | "archived";
export type StreakUnit = "days" | "weeks";
export type ReportPeriod = "week" | "month" | "year";

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
  meta?: PaginationMeta & Record<string, unknown>;
}

export interface ApiErrorBody {
  success: false;
  error: { code: string; message: string; details?: Record<string, string[]> };
}

export interface PaginationMeta {
  page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta & Record<string, unknown>;
}

export interface UserSettings {
  theme: Theme;
  timezone: string;
  notify_reminders: boolean;
  notify_achievements: boolean;
  notify_weekly_summary: boolean;
}

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  role: Role;
  status: "active" | "blocked";
  avatar_url: string | null;
  created_at: string;
  last_active_at: string | null;
  settings: UserSettings | null;
}

export interface LevelInfo {
  level: number;
  xp: number;
  level_start_xp: number;
  next_level_xp: number;
  xp_to_next: number;
  progress: number;
}

export interface Session {
  user: User;
  level: LevelInfo;
  unread_notifications: number;
  csrf_token: string;
}

export interface CategoryRef {
  id: number;
  name: string;
  color: string;
  icon?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
  color: string;
  sort_order: number;
  is_system: boolean;
  habits_count: number | null;
  templates_count: number | null;
}

export interface HabitStats {
  current_streak: number;
  best_streak: number;
  streak_unit: StreakUnit;
  total_completions: number;
  rate_30d: number | null;
}

export interface Habit {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  habit_type: HabitType;
  target_value: number;
  unit: string;
  frequency_type: FrequencyType;
  times_per_week: number | null;
  weekdays: number[];
  start_date: string;
  end_date: string | null;
  status: HabitStatus;
  archived_at: string | null;
  category_id: number | null;
  category: CategoryRef | null;
  template_id: number | null;
  reminder: { time: string; enabled: boolean } | null;
  created_at: string;
  stats?: HabitStats;
}

export interface HabitPayload {
  name: string;
  description?: string;
  category_id: number | null;
  template_id?: number | null;
  icon: string;
  color: string;
  habit_type: HabitType;
  target_value: number | null;
  unit: string;
  frequency_type: FrequencyType;
  weekdays: number[];
  times_per_week: number | null;
  start_date: string;
  end_date: string | null;
  reminder_time: string | null;
}

export interface DayEntry {
  habit_id: number;
  completed: boolean;
  value: number;
  progress: number;
  note: string;
  flexible: boolean;
  required: boolean;
  week_done?: number;
  week_target?: number;
}

export interface DaySummary {
  date: string;
  is_future: boolean;
  required: number;
  completed: number;
  rate: number | null;
  perfect: boolean;
  is_today?: boolean;
  can_log?: boolean;
}

export interface DayItem {
  habit: Habit;
  entry: DayEntry;
  can_log: boolean;
}

export interface DayResponse {
  day: DaySummary;
  items: DayItem[];
}

export interface CalendarDay extends DaySummary {
  is_today: boolean;
  habits: { id: number; color: string; completed: boolean; required: boolean; progress: number }[];
}

export interface CalendarResponse {
  from: string;
  to: string;
  today: string;
  days: CalendarDay[];
}

export interface Achievement {
  id: number;
  code: string;
  title: string;
  description: string;
  icon: string;
  tier: "bronze" | "silver" | "gold";
  condition_type: "total_completions" | "activity_streak" | "perfect_days" | "habits_created" | "level";
  condition_value: number;
  xp_reward: number;
  is_active: boolean;
  sort_order: number;
  unlocked: boolean | null;
  unlocked_at: string | null;
  unlocked_count: number | null;
  current_value?: number;
  progress?: number;
}

export interface Rewards {
  xp_delta: number;
  level: LevelInfo;
  level_up: boolean;
  perfect_day: boolean;
  new_achievements: Achievement[];
}

export interface LogResult {
  habit_id: number;
  date: string;
  log: { date: string; value: number; is_completed: boolean; progress: number; note: string } | null;
  rewards: Rewards;
  day: DaySummary;
}

export interface HabitLogItem {
  date: string;
  value: number;
  is_completed: boolean;
  progress: number;
  note: string;
}

export interface HabitDetail {
  habit: Habit;
  history: {
    date: string;
    planned: boolean;
    required: boolean;
    completed: boolean;
    value: number;
    progress: number;
    is_future: boolean;
  }[];
  recent_logs: HabitLogItem[];
}

export interface Overview {
  date: string;
  active_habits: number;
  today: { required: number; completed: number; rate: number | null; scheduled: number };
  current_streak: number;
  longest_streak: number;
  best_habit_streak: number;
  total_completions: number;
  perfect_days: number;
  week: { rate: number | null; previous_rate: number | null; completed: number; required: number };
  level: LevelInfo;
}

export interface DailyPoint {
  date: string;
  required: number;
  completed: number;
  rate: number | null;
  is_future: boolean;
}

export interface HeatmapDay extends DailyPoint {
  level: 0 | 1 | 2 | 3 | 4;
}

export interface Heatmap {
  from: string;
  to: string;
  days: HeatmapDay[];
  active_days: number;
}

export interface Totals {
  required: number;
  completed: number;
  missed: number;
  rate: number | null;
  perfect_days: number;
  active_days: number;
}

export interface HabitReport {
  id: number;
  name: string;
  icon: string;
  color: string;
  status: HabitStatus;
  habit_type: HabitType;
  unit: string;
  category: CategoryRef | null;
  required: number;
  completed: number;
  missed: number;
  rate: number | null;
  total_value: number;
  current_streak: number;
  best_streak: number;
  streak_unit: StreakUnit;
}

export interface Report {
  period: { type: ReportPeriod; offset: number; from: string; to: string; label: string };
  previous_period: { from: string; to: string };
  totals: Totals;
  previous_totals: Totals;
  series: { key: string; label: string; required: number; completed: number; rate: number | null; is_future: boolean }[];
  habits: HabitReport[];
  categories: { id: number | null; name: string; color: string; habits_count: number; required: number; completed: number; rate: number | null }[];
  weekdays: { weekday: number; label: string; required: number; completed: number; rate: number | null }[];
}

export interface Template {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  habit_type: HabitType;
  target_value: number;
  unit: string;
  frequency_type: FrequencyType;
  weekdays: number[];
  times_per_week: number | null;
  difficulty: "easy" | "medium" | "hard";
  is_active: boolean;
  uses_count: number;
  category_id: number | null;
  category: CategoryRef | null;
}

export type NotificationType = "reminder" | "achievement" | "level_up" | "weekly_summary" | "system";

export interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  is_read: boolean;
  created_at: string;
}

export interface Profile {
  user: User;
  level: LevelInfo;
  stats: {
    active_habits: number;
    total_habits: number;
    total_completions: number;
    achievements: number;
    current_streak: number;
    longest_streak: number;
    days_with_us: number;
  };
}

export interface AchievementsResponse {
  items: Achievement[];
  unlocked: number;
  total: number;
  level: LevelInfo;
  metrics: Record<Achievement["condition_type"], number>;
}

export interface XpTransaction {
  id: number;
  amount: number;
  source_type: "habit_completion" | "perfect_day" | "achievement";
  description: string;
  created_at: string;
}

/* ---------------------------------------------------------------- admin */

export interface AdminSummary {
  users_total: number;
  users_active_7d: number;
  users_active_30d: number;
  users_blocked: number;
  users_new_7d: number;
  users_new_prev_7d: number;
  habits_total: number;
  habits_active: number;
  completions_total: number;
  completions_7d: number;
  completions_prev_7d: number;
  achievements_unlocked: number;
  templates_active: number;
}

export interface AdminSeriesPoint {
  date: string;
  registrations: number;
  users_total: number;
  completions: number;
  active_users: number;
}

export interface AdminCategoryStat {
  id: number | null;
  name: string;
  color: string;
  habits: number;
  users: number;
  completions: number;
}

export interface AdminTopTemplate {
  id: number;
  name: string;
  icon: string;
  color: string;
  uses_count: number;
}

export interface AdminDashboard {
  summary: AdminSummary;
  series: AdminSeriesPoint[];
  categories: AdminCategoryStat[];
  top_templates: AdminTopTemplate[];
}

export interface AdminAnalytics {
  days: number;
  series: AdminSeriesPoint[];
  categories: AdminCategoryStat[];
  distribution: { habit_types: { key: HabitType; count: number }[]; frequencies: { key: FrequencyType; count: number }[] };
  top_users: { id: number; full_name: string; email: string; level: number; completions: number }[];
  top_templates: AdminTopTemplate[];
}

export interface AdminUser extends User {
  level: number;
  xp: number;
  habits_count: number;
  completions_count: number;
}
