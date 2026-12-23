"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Award, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { AchievementBadge } from "@/features/achievements/achievement-badge";
import { IconPicker } from "@/features/habits/pickers";
import { ApiError, errorMessage } from "@/lib/api";
import { CONDITION_LABELS, TIER_LABELS } from "@/lib/constants";
import { ACHIEVEMENT_ICON_OPTIONS } from "@/lib/icons";
import { qk } from "@/lib/query-keys";
import { adminService, type AchievementPayload } from "@/services/admin.service";
import type { Achievement } from "@/types";
import { useAdminCrud } from "./use-admin-crud";

const schema = z.object({
  code: z.string().trim().min(3, "Минимум 3 символа").max(50).regex(/^[a-z0-9_]+$/i, "Латиница, цифры и _"),
  title: z.string().trim().min(2, "Минимум 2 символа").max(100),
  description: z.string().trim().min(2, "Добавьте описание").max(255),
  icon: z.string(),
  condition_type: z.enum(["total_completions", "activity_streak", "perfect_days", "habits_created", "level"]),
  condition_value: z.number({ error: "Введите число" }).int().min(1, "Минимум 1").max(100000),
  xp_reward: z.number({ error: "Введите число" }).int().min(0).max(10000),
  tier: z.enum(["bronze", "silver", "gold"]),
  is_active: z.boolean(),
  sort_order: z.number().int().min(0).max(1000),
});

export function AdminAchievementsView() {
  const { data, error, refetch, isLoading } = useQuery({ queryKey: qk.admin.achievements, queryFn: adminService.achievements });
  const crud = useAdminCrud<AchievementPayload>({
    queryKey: qk.admin.achievements,
    create: adminService.createAchievement,
    update: adminService.updateAchievement,
    remove: adminService.deleteAchievement,
    noun: "Достижение",
  });
  const [editing, setEditing] = useState<Achievement | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Achievement | null>(null);

  return (
    <div>
      <PageHeader title="Достижения" description="Условия проверяются на сервере после каждой отметки. Награда выдаётся один раз." actions={<Button onClick={() => setEditing("new")}><Plus /> Новое достижение</Button>} />
      <Card className="overflow-hidden">
        {error ? <ErrorState error={error} onRetry={() => refetch()} /> : isLoading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : data?.length === 0 ? (
          <EmptyState icon={Award} title="Достижений нет" />
        ) : (
          <ul className="divide-y divide-border">
            {data?.map((a) => (
              <li key={a.id} className="flex items-center gap-3 px-5 py-3">
                <AchievementBadge achievement={{ ...a, unlocked: a.is_active }} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[13px] font-medium">
                    {a.title}
                    <Badge variant="outline">{TIER_LABELS[a.tier]}</Badge>
                    {!a.is_active && <Badge variant="warning">выключено</Badge>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {CONDITION_LABELS[a.condition_type]} ≥ {a.condition_value} · +{a.xp_reward} XP · <code className="font-mono text-[11px]">{a.code}</code>
                  </p>
                </div>
                <span className="hidden text-xs text-muted-foreground tabular sm:block">получили: {a.unlocked_count}</span>
                <Button variant="ghost" size="icon-sm" aria-label={`Изменить «${a.title}»`} onClick={() => setEditing(a)}><Pencil /></Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Удалить «${a.title}»`} onClick={() => setToDelete(a)}><Trash2 /></Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {editing && (
        <AchievementDialog
          achievement={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          saving={crud.save.isPending}
          onSave={(payload) => crud.save.mutateAsync({ id: editing === "new" ? undefined : editing.id, payload })}
        />
      )}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(v) => !v && setToDelete(null)}
        title={`Удалить «${toDelete?.title}»?`}
        description={`Достижение исчезнет из коллекций ${toDelete?.unlocked_count ?? 0} пользователей. Начисленный ранее опыт сохранится.`}
        loading={crud.remove.isPending}
        onConfirm={() => toDelete && crud.remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      />
    </div>
  );
}

function AchievementDialog({ achievement: a, onClose, onSave, saving }: { achievement?: Achievement; onClose: () => void; onSave: (p: AchievementPayload) => Promise<unknown>; saving: boolean }) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: a?.code ?? "", title: a?.title ?? "", description: a?.description ?? "", icon: a?.icon ?? "award",
      condition_type: a?.condition_type ?? "total_completions", condition_value: a?.condition_value ?? 10,
      xp_reward: a?.xp_reward ?? 50, tier: a?.tier ?? "bronze", is_active: a?.is_active ?? true, sort_order: a?.sort_order ?? 0,
    },
  });

  const submit = handleSubmit(async (v) => {
    try {
      await onSave(v);
      onClose();
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.details).length) Object.entries(e.fieldErrors()).forEach(([f, m]) => setError(f as "code", { message: m }));
      else setError("title", { message: errorMessage(e) });
    }
  });

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{a ? "Изменить достижение" : "Новое достижение"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
          <DialogBody className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Название" htmlFor="a-title" error={errors.title?.message}><Input id="a-title" aria-invalid={!!errors.title} {...register("title")} /></Field>
              <Field label="Код" htmlFor="a-code" error={errors.code?.message} hint="Уникальный, латиницей"><Input id="a-code" aria-invalid={!!errors.code} {...register("code")} /></Field>
            </div>
            <Field label="Описание" htmlFor="a-descr" error={errors.description?.message}><Input id="a-descr" aria-invalid={!!errors.description} {...register("description")} /></Field>
            <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
              <Field label="Условие">
                <Controller control={control} name="condition_type" render={({ field }) => (
                  <Select aria-label="Условие" value={field.value} onValueChange={field.onChange} options={Object.entries(CONDITION_LABELS).map(([value, label]) => ({ value, label }))} />
                )} />
              </Field>
              <Field label="Порог" htmlFor="a-value" error={errors.condition_value?.message}><Input id="a-value" type="number" min={1} {...register("condition_value", { valueAsNumber: true })} /></Field>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Награда, XP" htmlFor="a-xp" error={errors.xp_reward?.message}><Input id="a-xp" type="number" min={0} {...register("xp_reward", { valueAsNumber: true })} /></Field>
              <Field label="Уровень">
                <Controller control={control} name="tier" render={({ field }) => (
                  <Select aria-label="Уровень награды" value={field.value} onValueChange={field.onChange} options={Object.entries(TIER_LABELS).map(([value, label]) => ({ value, label }))} />
                )} />
              </Field>
              <Field label="Порядок" htmlFor="a-sort"><Input id="a-sort" type="number" min={0} {...register("sort_order", { valueAsNumber: true })} /></Field>
            </div>
            <Field label="Иконка"><Controller control={control} name="icon" render={({ field }) => <IconPicker value={field.value} onChange={field.onChange} icons={ACHIEVEMENT_ICON_OPTIONS} color="#0f9f73" />} /></Field>
            <label className="flex items-center justify-between rounded-md border border-border px-3.5 py-2.5">
              <span className="text-[13px] font-medium">Активно</span>
              <Controller control={control} name="is_active" render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Активно" />} />
            </label>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Отмена</Button>
            <Button type="submit" loading={saving}>Сохранить</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
