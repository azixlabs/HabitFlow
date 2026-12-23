import type { Metadata } from "next";
import { StatisticsView } from "@/features/statistics/statistics-view";

export const metadata: Metadata = { title: "Статистика" };

export default function StatisticsPage() {
  return <StatisticsView />;
}
