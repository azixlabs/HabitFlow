import type { Metadata } from "next";
import { AdminUsersView } from "@/features/admin/admin-users-view";

export const metadata: Metadata = { title: "Пользователи" };

export default function Page() {
  return <AdminUsersView />;
}
