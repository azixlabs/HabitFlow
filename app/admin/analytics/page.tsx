import type { Metadata } from "next";
import { AdminAnalyticsView } from "@/features/admin/admin-analytics-view";

export const metadata: Metadata = { title: "Аналитика платформы" };

export default function Page() {
  return <AdminAnalyticsView />;
}
