import type { Metadata } from "next";
import { AdminDashboardView } from "@/features/admin/admin-dashboard-view";

export const metadata: Metadata = { title: "Администрирование" };

export default function Page() {
  return <AdminDashboardView />;
}
