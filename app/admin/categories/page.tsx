import type { Metadata } from "next";
import { AdminCategoriesView } from "@/features/admin/admin-categories-view";

export const metadata: Metadata = { title: "Категории" };

export default function Page() {
  return <AdminCategoriesView />;
}
