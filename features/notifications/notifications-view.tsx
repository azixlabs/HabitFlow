"use client";

import { BellOff, CheckCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { NOTIFICATION_TYPE_LABELS } from "@/lib/constants";
import type { NotificationType } from "@/types";
import { NotificationItem } from "./notification-item";
import { useNotificationActions, useNotifications } from "./use-notifications";

export function NotificationsView() {
  const [unread, setUnread] = useState<"all" | "unread">("all");
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useNotifications({
    unread: unread === "unread",
    type: type === "all" ? null : (type as NotificationType),
    page,
    per_page: 15,
  });
  const { markRead, markAllRead, remove } = useNotificationActions();
  const unreadCount = Number(data?.meta.unread ?? 0);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Уведомления"
        description="Напоминания формируются сервером по расписанию (cron), итоги — каждый понедельник."
        actions={<Button variant="outline" disabled={!unreadCount} onClick={() => markAllRead.mutate()} loading={markAllRead.isPending}><CheckCheck /> Прочитать все</Button>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Segmented
          aria-label="Фильтр"
          value={unread}
          onChange={(v) => { setUnread(v); setPage(1); }}
          options={[{ value: "all", label: "Все" }, { value: "unread", label: `Непрочитанные${unreadCount ? ` · ${unreadCount}` : ""}` }]}
        />
        <div className="w-full sm:ml-auto sm:w-52">
          <Select
            aria-label="Тип уведомлений"
            value={type}
            onValueChange={(v) => { setType(v); setPage(1); }}
            options={[{ value: "all", label: "Все типы" }, ...Object.entries(NOTIFICATION_TYPE_LABELS).map(([value, label]) => ({ value, label }))]}
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        {error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="space-y-3 p-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : data?.items.length === 0 ? (
          <EmptyState icon={BellOff} title={unread === "unread" ? "Все уведомления прочитаны" : "Уведомлений пока нет"} description="Здесь появятся напоминания, новые достижения и еженедельные итоги." />
        ) : (
          <div className="divide-y divide-border">
            {data?.items.map((n) => (
              <NotificationItem key={n.id} notification={n} onRead={(id) => markRead.mutate(id)} onDelete={(id) => remove.mutate(id)} />
            ))}
          </div>
        )}
      </Card>

      {data && data.meta.last_page > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2 text-[13px]">
          <Button variant="outline" size="icon-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Предыдущая страница"><ChevronLeft /></Button>
          <span className="tabular text-muted-foreground">{page} из {data.meta.last_page}</span>
          <Button variant="outline" size="icon-sm" disabled={page >= data.meta.last_page} onClick={() => setPage((p) => p + 1)} aria-label="Следующая страница"><ChevronRight /></Button>
        </div>
      )}
    </div>
  );
}
