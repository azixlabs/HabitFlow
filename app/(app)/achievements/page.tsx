import type { Metadata } from "next";
import { AchievementsView } from "@/features/achievements/achievements-view";

export const metadata: Metadata = { title: "Достижения" };

export default function AchievementsPage() {
  return <AchievementsView />;
}
