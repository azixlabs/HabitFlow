import type { Metadata } from "next";
import { AdminTemplatesView } from "@/features/admin/admin-templates-view";

export const metadata: Metadata = { title: "Шаблоны" };

export default function Page() {
  return <AdminTemplatesView />;
}
