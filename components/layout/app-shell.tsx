"use client";

import { motion } from "framer-motion";
import { Bell, LogOut, Menu, Plus, Shield, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { UserAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useHabitDialog } from "@/features/habits/habit-dialog-provider";
import { NotificationsPopover } from "@/features/notifications/notifications-popover";
import { useLogout } from "@/hooks/use-session";
import { cn } from "@/lib/utils";
import type { Session } from "@/types";
import { Logo } from "./logo";
import { APP_NAV, MOBILE_NAV } from "./nav-items";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Оболочка приложения.
 *  ≥1024px — боковая панель навигации;
 *  <1024px — компактная шапка и нижняя панель вкладок (удобно большим пальцем).
 */
export function AppShell({ session, children }: { session: Session; children: React.ReactNode }) {
  const pathname = usePathname();
  const { openCreate } = useHabitDialog();
  const { user, level } = session;

  return (
    <div className="min-h-dvh lg:pl-60">
      {/* ---------- Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-border bg-surface-2 lg:flex">
        <div className="flex h-14 items-center px-5">
          <Logo href="/dashboard" />
        </div>
        <div className="px-3 pt-2">
          <Button className="w-full justify-start" onClick={() => openCreate()}>
            <Plus /> Новая привычка
          </Button>
        </div>
        <nav className="mt-4 flex-1 space-y-0.5 px-3" aria-label="Основная навигация">
          {APP_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-9 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium transition-colors",
                  active ? "text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-md border border-border bg-surface shadow-xs"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
                <item.icon className={cn("relative size-4", active && "text-primary")} strokeWidth={1.85} />
                <span className="relative">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Уровень пользователя — постоянный, но ненавязчивый ориентир */}
        <Link href="/achievements" className="mx-3 mb-3 rounded-lg border border-border bg-surface p-3 transition-colors hover:border-border-strong">
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-semibold">Уровень {level.level}</span>
            <span className="text-muted-foreground tabular">{level.xp - level.level_start_xp} / {level.next_level_xp - level.level_start_xp} XP</span>
          </div>
          <Progress value={level.progress} className="mt-2 h-1" label="Прогресс до следующего уровня" />
        </Link>

        <div className="flex items-center gap-2 border-t border-border px-3 py-3">
          <UserMenu user={user} level={level} align="start" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium">{user.full_name}</p>
            <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
          </div>
          <ThemeToggle persist />
        </div>
      </aside>

      {/* ---------- Top bar */}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="lg:hidden">
          <Logo href="/dashboard" />
        </div>
        <div className="flex-1" />
        <div className="hidden lg:block">
          {user.role === "admin" && (
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin"><Shield /> Админ-панель</Link>
            </Button>
          )}
        </div>
        <NotificationsPopover />
        <div className="lg:hidden">
          <ThemeToggle persist />
        </div>
        <Button size="sm" className="lg:hidden" onClick={() => openCreate()} aria-label="Новая привычка">
          <Plus /> <span className="hidden sm:inline">Привычка</span>
        </Button>
        <div className="hidden lg:block">
          <UserMenu user={user} level={level} />
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-[1200px] px-4 pt-5 pb-28 sm:px-6 lg:px-8 lg:pt-7 lg:pb-12">
        {children}
      </main>

      <MobileNav session={session} pathname={pathname} />
    </div>
  );
}

function MobileNav({ session, pathname }: { session: Session; pathname: string }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const logout = useLogout();
  const moreActive = !MOBILE_NAV.some((i) => isActive(pathname, i.href));

  return (
    <>
      <nav
        aria-label="Основная навигация"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-safe backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5">
          {MOBILE_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <item.icon className="size-5" strokeWidth={active ? 2.1 : 1.8} />
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={cn("flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium", moreActive ? "text-primary" : "text-muted-foreground")}
          >
            <Menu className="size-5" strokeWidth={1.8} />
            Ещё
          </button>
        </div>
      </nav>

      <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
        <DialogContent className="sm:max-w-sm">
          <div className="flex items-center gap-3 border-b border-border px-5 py-4">
            <UserAvatar src={session.user.avatar_url} firstName={session.user.first_name} lastName={session.user.last_name} className="size-10" />
            <div className="min-w-0">
              <DialogTitle className="truncate text-[15px]">{session.user.full_name}</DialogTitle>
              <p className="text-xs text-muted-foreground tabular">Уровень {session.level.level} · {session.level.xp} XP</p>
            </div>
          </div>
          <div className="grid gap-0.5 p-2 pb-safe" onClick={() => setMoreOpen(false)}>
            {[...APP_NAV.slice(4), { href: "/notifications", label: "Уведомления", icon: Bell }, { href: "/profile", label: "Профиль и настройки", icon: UserIcon }].map((item) => (
              <Link key={item.href} href={item.href} className="flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium hover:bg-muted">
                <item.icon className="size-[18px] text-muted-foreground" strokeWidth={1.8} /> {item.label}
              </Link>
            ))}
            {session.user.role === "admin" && (
              <Link href="/admin" className="flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium hover:bg-muted">
                <Shield className="size-[18px] text-muted-foreground" strokeWidth={1.8} /> Администрирование
              </Link>
            )}
            <button
              type="button"
              onClick={() => logout.mutate()}
              className="flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-danger hover:bg-danger-soft"
            >
              <LogOut className="size-[18px]" strokeWidth={1.8} /> Выйти
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
