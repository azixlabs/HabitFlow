import type { Metadata } from "next";
import { AdminAchievementsView } from "@/features/admin/admin-achievements-view";

export const metadata: Metadata = { title: "Достижения" };

export default function Page() {
  return <AdminAchievementsView />;
}
