"use client";

import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard } from "@/components/layout/auth-guard";
import { HabitDialogProvider } from "@/features/habits/habit-dialog-provider";

/** Раздел для авторизованных пользователей: проверка сессии + общая оболочка. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      {(session) => (
        <HabitDialogProvider>
          <AppShell session={session}>{children}</AppShell>
        </HabitDialogProvider>
      )}
    </AuthGuard>
  );
}
