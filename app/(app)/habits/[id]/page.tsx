"use client";

import { useParams } from "next/navigation";
import { HabitDetailView } from "@/features/habits/habit-detail-view";

export default function HabitPage() {
  const params = useParams<{ id: string }>();
  return <HabitDetailView id={Number(params.id)} />;
}
