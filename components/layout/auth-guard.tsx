"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import type { Session } from "@/types";
import { LogoMark } from "./logo";
import { ThemeSync } from "./theme-sync";

/**
 * Клиентская защита маршрутов: без сессии — переход на страницу входа.
 * Это только UX: реальная проверка прав выполняется на сервере (AuthMiddleware, AdminMiddleware).
 */
export function AuthGuard({
  children,
  role,
}: {
  children: (session: Session) => React.ReactNode;
  role?: "admin";
}) {
  const router = useRouter();
  const { data: session, isLoading, error, refetch } = useSession();

  useEffect(() => {
    if (isLoading || error) return;
    if (!session) router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    else if (role === "admin" && session.user.role !== "admin") router.replace("/dashboard");
  }, [session, isLoading, error, role, router]);

  if (error) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <ErrorState error={error} onRetry={() => refetch()} />
      </div>
    );
  }

  if (!session || (role === "admin" && session.user.role !== "admin")) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4" aria-busy>
        <LogoMark className="size-9 animate-pulse" />
        <Skeleton className="h-1.5 w-28" />
        <span className="sr-only">Загрузка…</span>
      </div>
    );
  }

  return (
    <>
      <ThemeSync theme={session.user.settings?.theme} />
      {children(session)}
    </>
  );
}
