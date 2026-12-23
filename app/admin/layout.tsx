"use client";

import { AuthGuard } from "@/components/layout/auth-guard";
import { AdminShell } from "@/features/admin/admin-shell";

/** Раздел администратора. Доступ проверяется и здесь (UX), и на сервере (AdminMiddleware). */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard role="admin">
      {(session) => <AdminShell session={session}>{children}</AdminShell>}
    </AuthGuard>
  );
}
