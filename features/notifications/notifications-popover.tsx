"use client";

import { Bell, BellOff, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { NotificationItem } from "./notification-item";
import { useNotificationActions, useNotifications, useUnreadCount } from "./use-notifications";

/** Колокольчик в шапке: последние уведомления и счётчик непрочитанных. */
export function NotificationsPopover() {
  const [open, setOpen] = useState(false);
  const { data: unread = 0 } = useUnreadCount();
  const { data, isLoading } = useNotifications({ per_page: 6 });
  const { markRead, markAllRead } = useNotificationActions();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="relative" aria-label={`Уведомления${unread ? `, непрочитанных: ${unread}` : ""}`}>
          <Bell />
          {unread > 0 && (
            <span className="absolute top-1 right-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold leading-none text-primary-foreground tabular">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(380px,calc(100vw-1.5rem))] overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <p className="text-[13px] font-semibold">Уведомления</p>
          <Button variant="ghost" size="sm" className="-mr-2 h-7" disabled={!unread} onClick={() => markAllRead.mutate()}>
            <CheckCheck /> Прочитать все
          </Button>
        </div>
        <div className="max-h-[420px] divide-y divide-border overflow-y-auto">
          {isLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-3 px-4 py-3">
                <Skeleton className="size-8" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          {data?.items.length === 0 && (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center text-muted-foreground">
              <BellOff className="size-5" />
              <p className="text-[13px]">Пока нет уведомлений</p>
            </div>
          )}
          {data?.items.map((n) => (
            <NotificationItem key={n.id} notification={n} compact onRead={(id) => markRead.mutate(id)} />
          ))}
        </div>
        <Link
          href="/notifications"
          onClick={() => setOpen(false)}
          className="block border-t border-border px-4 py-2.5 text-center text-[13px] font-medium text-primary hover:bg-muted"
        >
          Все уведомления
        </Link>
      </PopoverContent>
    </Popover>
  );
}
