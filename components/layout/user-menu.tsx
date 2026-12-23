"use client";

import { LogOut, Shield, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { UserAvatar } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/use-session";
import type { LevelInfo, User } from "@/types";

export function UserMenu({ user, level, align = "end" }: { user: User; level: LevelInfo; align?: "start" | "end" }) {
  const logout = useLogout();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-full" aria-label="Меню профиля">
        <UserAvatar src={user.avatar_url} firstName={user.first_name} lastName={user.last_name} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-56">
        <DropdownMenuLabel className="text-foreground">
          <p className="truncate text-[13px] font-semibold">{user.full_name}</p>
          <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
          <p className="mt-1 text-xs font-normal text-muted-foreground tabular">Уровень {level.level} · {level.xp} XP</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile"><UserIcon /> Профиль и настройки</Link>
        </DropdownMenuItem>
        {user.role === "admin" && (
          <DropdownMenuItem asChild>
            <Link href="/admin"><Shield /> Администрирование</Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger" onSelect={() => logout.mutate()}>
          <LogOut /> Выйти
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
