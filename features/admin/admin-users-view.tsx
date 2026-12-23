"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, ChevronLeft, ChevronRight, MoreHorizontal, Search, ShieldCheck, ShieldOff, UserCheck, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { UserAvatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { useSession } from "@/hooks/use-session";
import { errorMessage } from "@/lib/api";
import { formatLongDate, timeAgo } from "@/lib/dates";
import { qk } from "@/lib/query-keys";
import { adminService } from "@/services/admin.service";
import type { AdminUser } from "@/types";

type PendingAction = { user: AdminUser; kind: "block" | "unblock" | "make_admin" | "remove_admin" };

const ACTION_TEXT: Record<PendingAction["kind"], { title: string; text: string; confirm: string; tone: "danger" | "default" }> = {
  block: { title: "Заблокировать пользователя?", text: "Пользователь будет немедленно разлогинен и не сможет войти, пока вы его не разблокируете. Данные сохранятся.", confirm: "Заблокировать", tone: "danger" },
  unblock: { title: "Разблокировать пользователя?", text: "Пользователь снова сможет войти в аккаунт.", confirm: "Разблокировать", tone: "default" },
  make_admin: { title: "Выдать права администратора?", text: "Пользователь получит доступ к административной панели и управлению данными платформы.", confirm: "Выдать права", tone: "danger" },
  remove_admin: { title: "Снять права администратора?", text: "Пользователь потеряет доступ к административной панели.", confirm: "Снять права", tone: "default" },
};

export function AdminUsersView() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const debounced = useDebounce(search);

  const filters = { search: debounced, status: status === "all" ? null : (status as "active"), role: role === "all" ? null : (role as "user"), page };
  const { data, error, refetch, isLoading } = useQuery({
    queryKey: qk.admin.users(filters),
    queryFn: () => adminService.users(filters),
    placeholderData: keepPreviousData,
  });

  const action = useMutation({
    mutationFn: ({ user, kind }: PendingAction) =>
      kind === "block" || kind === "unblock"
        ? adminService.setUserStatus(user.id, kind === "block" ? "blocked" : "active")
        : adminService.setUserRole(user.id, kind === "make_admin" ? "admin" : "user"),
    onSuccess: () => {
      toast.success("Изменения сохранены");
      setPending(null);
      qc.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div>
      <PageHeader title="Пользователи" description={data ? `Найдено: ${data.meta.total}` : "Управление аккаунтами и правами доступа"} />

      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_170px_170px]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Имя или email" className="pl-9" aria-label="Поиск пользователей" />
        </div>
        <Select aria-label="Статус" value={status} onValueChange={(v) => { setStatus(v); setPage(1); }} options={[{ value: "all", label: "Любой статус" }, { value: "active", label: "Активные" }, { value: "blocked", label: "Заблокированные" }]} />
        <Select aria-label="Роль" value={role} onValueChange={(v) => { setRole(v); setPage(1); }} options={[{ value: "all", label: "Все роли" }, { value: "user", label: "Пользователи" }, { value: "admin", label: "Администраторы" }]} />
      </div>

      <Card className="overflow-hidden">
        {error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : data?.items.length === 0 ? (
          <EmptyState icon={Users} title="Пользователи не найдены" description="Измените параметры поиска." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-[13px]">
              <thead>
                <tr className="border-b border-border bg-surface-2 text-left text-xs text-muted-foreground">
                  <th className="px-5 py-2.5 font-medium">Пользователь</th>
                  <th className="px-3 py-2.5 font-medium">Статус</th>
                  <th className="px-3 py-2.5 text-right font-medium">Уровень</th>
                  <th className="px-3 py-2.5 text-right font-medium">Привычек</th>
                  <th className="px-3 py-2.5 text-right font-medium">Выполнений</th>
                  <th className="px-3 py-2.5 font-medium">Регистрация</th>
                  <th className="px-3 py-2.5 font-medium">Активность</th>
                  <th className="w-12 px-3 py-2.5"><span className="sr-only">Действия</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data?.items.map((u) => {
                  const self = u.id === session?.user.id;
                  return (
                    <tr key={u.id} className="hover:bg-surface-2">
                      <td className="px-5 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar src={u.avatar_url} firstName={u.first_name} lastName={u.last_name} />
                          <div className="min-w-0">
                            <p className="truncate font-medium">{u.full_name} {self && <span className="font-normal text-muted-foreground">(вы)</span>}</p>
                            <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex gap-1">
                          {u.status === "blocked" ? <Badge variant="danger">Заблокирован</Badge> : <Badge variant="primary">Активен</Badge>}
                          {u.role === "admin" && <Badge variant="sage">Админ</Badge>}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular">{u.level}</td>
                      <td className="px-3 py-2.5 text-right tabular">{u.habits_count}</td>
                      <td className="px-3 py-2.5 text-right tabular">{u.completions_count}</td>
                      <td className="px-3 py-2.5 text-muted-foreground">{formatLongDate(u.created_at)}</td>
                      <td className="px-3 py-2.5 text-muted-foreground">{u.last_active_at ? timeAgo(u.last_active_at) : "—"}</td>
                      <td className="px-3 py-2.5">
                        {!self && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon-sm" aria-label={`Действия: ${u.full_name}`}><MoreHorizontal /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              {u.status === "active" ? (
                                <DropdownMenuItem tone="danger" disabled={u.role === "admin"} onSelect={() => setPending({ user: u, kind: "block" })}><Ban /> Заблокировать</DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onSelect={() => setPending({ user: u, kind: "unblock" })}><UserCheck /> Разблокировать</DropdownMenuItem>
                              )}
                              {u.role === "admin" ? (
                                <DropdownMenuItem onSelect={() => setPending({ user: u, kind: "remove_admin" })}><ShieldOff /> Снять права админа</DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem disabled={u.status === "blocked"} onSelect={() => setPending({ user: u, kind: "make_admin" })}><ShieldCheck /> Сделать админом</DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {data && data.meta.last_page > 1 && (
        <div className="mt-4 flex items-center justify-end gap-2 text-[13px]">
          <span className="mr-2 text-muted-foreground tabular">Страница {page} из {data.meta.last_page}</span>
          <Button variant="outline" size="icon-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Предыдущая страница"><ChevronLeft /></Button>
          <Button variant="outline" size="icon-sm" disabled={page >= data.meta.last_page} onClick={() => setPage((p) => p + 1)} aria-label="Следующая страница"><ChevronRight /></Button>
        </div>
      )}

      {pending && (
        <ConfirmDialog
          open
          onOpenChange={(v) => !v && setPending(null)}
          title={ACTION_TEXT[pending.kind].title}
          description={<><b className="text-foreground">{pending.user.full_name}</b> ({pending.user.email}). {ACTION_TEXT[pending.kind].text}</>}
          confirmLabel={ACTION_TEXT[pending.kind].confirm}
          tone={ACTION_TEXT[pending.kind].tone}
          loading={action.isPending}
          onConfirm={() => action.mutate(pending)}
        />
      )}
    </div>
  );
}
