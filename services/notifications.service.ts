import { del, getPaginated, get, put } from "@/lib/api";
import type { AppNotification, NotificationType } from "@/types";

export interface NotificationFilters {
  unread?: boolean;
  type?: NotificationType | null;
  page?: number;
  per_page?: number;
}

export const notificationsService = {
  list: (filters: NotificationFilters = {}) =>
    getPaginated<AppNotification>("/notifications", {
      unread: filters.unread ? 1 : undefined,
      type: filters.type ?? undefined,
      page: filters.page,
      per_page: filters.per_page,
    }),
  unreadCount: () => get<{ count: number }>("/notifications/unread-count"),
  markRead: (id: number) => put<{ unread: number }>(`/notifications/${id}/read`),
  markAllRead: () => put<{ updated: number; unread: number }>("/notifications/read-all"),
  remove: (id: number) => del<{ unread: number }>(`/notifications/${id}`),
};
