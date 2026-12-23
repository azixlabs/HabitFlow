"use client";

import { ArrowLeft, Award, BarChart3, FolderTree, LayoutDashboard, Library, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { cn } from "@/lib/utils";
import type { Session } from "@/types";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/users", label: "Пользователи", icon: Users },
  { href: "/admin/categories", label: "Категории", icon: FolderTree },
  { href: "/admin/templates", label: "Шаблоны", icon: Library },
  { href: "/admin/achievements", label: "Достижения", icon: Award },
  { href: "/admin/analytics", label: "Аналитика", icon: BarChart3 },
];

/** Отдельный интерфейс администратора: своя навигация, тот же визуальный язык. */
export function AdminShell({ session, children }: { session: Session; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

  return (
    <div className="min-h-dvh lg:pl-56">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-border bg-surface-2 lg:flex">
        <div className="flex h-14 items-center gap-2 px-5">
          <Logo href="/admin" />
          <Badge variant="sage">Admin</Badge>
        </div>
        <nav className="mt-3 flex-1 space-y-0.5 px-3" aria-label="Администрирование">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active(item.href, item.exact) ? "page" : undefined}
              className={cn(
                "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium transition-colors",
                active(item.href, item.exact) ? "border border-border bg-surface text-foreground shadow-xs" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <item.icon className={cn("size-4", active(item.href, item.exact) && "text-primary")} strokeWidth={1.85} />
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/dashboard" className="mx-3 mb-3 flex h-9 items-center gap-2 rounded-md px-2.5 text-[13px] text-muted-foreground hover:bg-muted hover:text-foreground">
          <ArrowLeft className="size-4" /> К приложению
        </Link>
      </aside>

      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="flex h-14 items-center gap-2 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <Logo href="/admin" />
            <Badge variant="sage">Admin</Badge>
          </div>
          <div className="flex-1" />
          <ThemeToggle persist />
          <UserMenu user={session.user} level={session.level} />
        </div>
        <nav className="flex gap-1 overflow-x-auto px-4 pb-2 scrollbar-none lg:hidden" aria-label="Администрирование">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-xs font-medium",
                active(item.href, item.exact) ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted",
              )}
            >
              <item.icon className="size-3.5" /> {item.label}
            </Link>
          ))}
          <Link href="/dashboard" className="flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-xs text-muted-foreground">
            <ArrowLeft className="size-3.5" /> Приложение
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1240px] px-4 pt-5 pb-16 sm:px-6 lg:px-8 lg:pt-7">{children}</main>
    </div>
  );
}
