import { get } from "@/lib/api";
import type { HabitType, Template } from "@/types";

export interface TemplateFilters {
  search?: string;
  category_id?: number | null;
  type?: HabitType | null;
}

export const templatesService = {
  list: (filters: TemplateFilters = {}) =>
    get<Template[]>("/templates", {
      search: filters.search || undefined,
      category_id: filters.category_id ?? undefined,
      type: filters.type ?? undefined,
    }),
  get: (id: number) => get<Template>(`/templates/${id}`),
};
