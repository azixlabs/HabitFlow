"use client";

import { Award, BellRing, CalendarRange, Info, Trash2, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { timeAgo } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { AppNotification, NotificationType } from "@/types";

const ICON: Record<NotificationType, typeof Info> = {
  reminder: BellRing,
  achievement: Award,
  level_up: TrendingUp,
  weekly_summary: CalendarRange,
  system: Info,
};

export function NotificationItem({
  notification: n,
  onRead,
  onDelete,
  compact,
}: {
  notification: AppNotification;
  onRead?: (id: number) => void;
  onDelete?: (id: number) => void;
  compact?: boolean;
}) {
  const Icon = ICON[n.type];
  return (
    <div
      className={cn(
        "group relative flex gap-3 px-4 py-3 transition-colors",
        !n.is_read && "bg-primary-soft/40",
        onRead && !n.is_read && "cursor-pointer hover:bg-muted/60",
      )}
      onClick={() => !n.is_read && onRead?.(n.id)}
    >
      <div
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface",
          n.type === "achievement" || n.type === "level_up" ? "text-primary" : "text-muted-foreground",
        )}
      >
        <Icon className="size-4" strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <p className={cn("text-[13px] leading-snug", n.is_read ? "font-medium" : "font-semibold")}>{n.title}</p>
          {!n.is_read && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-label="Не прочитано" />}
        </div>
        {n.body && <p className={cn("mt-0.5 text-xs leading-relaxed text-muted-foreground", compact && "line-clamp-2")}>{n.body}</p>}
        <p className="mt-1 text-[11px] text-subtle-foreground">{timeAgo(n.created_at)}</p>
      </div>
      {onDelete && (
        <Button
          variant="ghost"
          size="icon-sm"
          className="shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
          aria-label="Удалить уведомление"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(n.id);
          }}
        >
          <Trash2 />
        </Button>
      )}
    </div>
  );
}
