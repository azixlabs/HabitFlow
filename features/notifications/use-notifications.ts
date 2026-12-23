"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { errorMessage } from "@/lib/api";
import { qk } from "@/lib/query-keys";
import { notificationsService, type NotificationFilters } from "@/services/notifications.service";
import type { Session } from "@/types";

export function useNotifications(filters: NotificationFilters) {
  return useQuery({
    queryKey: qk.notifications(filters as Record<string, unknown>),
    queryFn: () => notificationsService.list(filters),
    placeholderData: (prev) => prev,
  });
}

/** Счётчик непрочитанных — периодически опрашивается, чтобы видеть уведомления из cron. */
export function useUnreadCount(enabled = true) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: [...qk.notificationsAll, "unread"],
    queryFn: async () => {
      const { count } = await notificationsService.unreadCount();
      qc.setQueryData<Session | null>(qk.session, (s) => (s ? { ...s, unread_notifications: count } : s));
      return count;
    },
    refetchInterval: 60_000,
    enabled,
  });
}

export function useNotificationActions() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: qk.notificationsAll });
  const onError = (e: unknown) => toast.error(errorMessage(e));

  return {
    markRead: useMutation({ mutationFn: notificationsService.markRead, onSuccess: refresh, onError }),
    markAllRead: useMutation({
      mutationFn: notificationsService.markAllRead,
      onSuccess: () => {
        refresh();
        toast.success("Все уведомления прочитаны");
      },
      onError,
    }),
    remove: useMutation({ mutationFn: notificationsService.remove, onSuccess: refresh, onError }),
  };
}
