import { del, get, post, put } from "@/lib/api";
import type { Category } from "@/types";

export interface CategoryPayload {
  name: string;
  icon: string;
  color: string;
  sort_order?: number;
}

export const categoriesService = {
  list: () => get<Category[]>("/categories"),
  create: (payload: CategoryPayload) => post<Category>("/categories", payload),
  update: (id: number, payload: CategoryPayload) => put<Category>(`/categories/${id}`, payload),
  remove: (id: number) => del<null>(`/categories/${id}`),
};
