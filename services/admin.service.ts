import { del, get, getPaginated, post, put } from "@/lib/api";
import type {
  Achievement, AdminAnalytics, AdminDashboard, AdminUser, Category, FrequencyType, HabitType, Template, User,
} from "@/types";
import type { CategoryPayload } from "./categories.service";

export interface AdminUserFilters {
  search?: string;
  status?: "active" | "blocked" | null;
  role?: "user" | "admin" | null;
  page?: number;
}

export interface TemplatePayload {
  name: string;
  description: string;
  category_id: number | null;
  icon: string;
  color: string;
  habit_type: HabitType;
  target_value: number | null;
  unit: string;
  frequency_type: FrequencyType;
  weekdays: number[];
  times_per_week: number | null;
  difficulty: "easy" | "medium" | "hard";
  is_active: boolean;
}

export type AchievementPayload = Pick<
  Achievement,
  "code" | "title" | "description" | "icon" | "condition_type" | "condition_value" | "xp_reward" | "tier" | "is_active" | "sort_order"
>;

export const adminService = {
  dashboard: () => get<AdminDashboard>("/admin/dashboard"),
  analytics: (days: number) => get<AdminAnalytics>("/admin/analytics", { days }),

  users: (filters: AdminUserFilters) =>
    getPaginated<AdminUser>("/admin/users", {
      search: filters.search || undefined,
      status: filters.status ?? undefined,
      role: filters.role ?? undefined,
      page: filters.page,
      per_page: 15,
    }),
  setUserStatus: (id: number, status: "active" | "blocked") => put<User>(`/admin/users/${id}/status`, { status }),
  setUserRole: (id: number, role: "user" | "admin") => put<User>(`/admin/users/${id}/role`, { role }),

  categories: () => get<Category[]>("/admin/categories"),
  createCategory: (p: CategoryPayload) => post<Category>("/admin/categories", p),
  updateCategory: (id: number, p: CategoryPayload) => put<Category>(`/admin/categories/${id}`, p),
  deleteCategory: (id: number) => del<null>(`/admin/categories/${id}`),

  templates: () => get<Template[]>("/admin/templates"),
  createTemplate: (p: TemplatePayload) => post<Template>("/admin/templates", p),
  updateTemplate: (id: number, p: TemplatePayload) => put<Template>(`/admin/templates/${id}`, p),
  deleteTemplate: (id: number) => del<null>(`/admin/templates/${id}`),

  achievements: () => get<Achievement[]>("/admin/achievements"),
  createAchievement: (p: AchievementPayload) => post<Achievement>("/admin/achievements", p),
  updateAchievement: (id: number, p: AchievementPayload) => put<Achievement>(`/admin/achievements/${id}`, p),
  deleteAchievement: (id: number) => del<null>(`/admin/achievements/${id}`),
};
