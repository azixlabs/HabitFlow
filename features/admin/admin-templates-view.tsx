"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Library, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { HabitIcon } from "@/features/habits/habit-icon";
import { ColorPicker, IconPicker, WeekdayPicker } from "@/features/habits/pickers";
import { ApiError, errorMessage } from "@/lib/api";
import { DIFFICULTY_LABELS, FREQUENCY_LABELS, HABIT_COLORS, HABIT_TYPE_LABELS, describeSchedule, describeTarget } from "@/lib/constants";
import { HABIT_ICON_OPTIONS } from "@/lib/icons";
import { qk } from "@/lib/query-keys";
import { adminService, type TemplatePayload } from "@/services/admin.service";
import type { Template } from "@/types";
import { useAdminCrud } from "./use-admin-crud";

const schema = z
  .object({
    name: z.string().trim().min(2, "Минимум 2 символа").max(100),
    description: z.string().max(500),
    category_id: z.string(),
    icon: z.string(),
    color: z.string(),
    habit_type: z.enum(["check", "quantity", "duration"]),
    target_value: z.string(),
    unit: z.string().max(24),
    frequency_type: z.enum(["daily", "weekdays", "times_per_week"]),
    weekdays: z.array(z.number()),
    times_per_week: z.string(),
    difficulty: z.enum(["easy", "medium", "hard"]),
    is_active: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.habit_type !== "check" && !(Number(v.target_value) > 0)) ctx.addIssue({ code: "custom", path: ["target_value"], message: "Положительное число" });
    if (v.habit_type === "quantity" && !v.unit.trim()) ctx.addIssue({ code: "custom", path: ["unit"], message: "Укажите единицу" });
    if (v.frequency_type === "weekdays" && v.weekdays.length === 0) ctx.addIssue({ code: "custom", path: ["weekdays"], message: "Выберите дни" });
  });
type Values = z.infer<typeof schema>;

export function AdminTemplatesView() {
  const { data, error, refetch, isLoading } = useQuery({ queryKey: qk.admin.templates, queryFn: adminService.templates });
  const crud = useAdminCrud<TemplatePayload>({
    queryKey: qk.admin.templates,
    create: adminService.createTemplate,
    update: adminService.updateTemplate,
    remove: adminService.deleteTemplate,
    noun: "Шаблон",
  });
  const [editing, setEditing] = useState<Template | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Template | null>(null);

  return (
    <div>
      <PageHeader title="Шаблоны привычек" description="Библиотека готовых привычек. Неактивные шаблоны скрыты от пользователей." actions={<Button onClick={() => setEditing("new")}><Plus /> Новый шаблон</Button>} />
      <Card className="overflow-hidden">
        {error ? <ErrorState error={error} onRetry={() => refetch()} /> : isLoading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : data?.length === 0 ? (
          <EmptyState icon={Library} title="Шаблонов нет" action={<Button size="sm" onClick={() => setEditing("new")}><Plus /> Создать</Button>} />
        ) : (
          <ul className="divide-y divide-border">
            {data?.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-5 py-2.5">
                <HabitIcon icon={t.icon} color={t.color} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate text-[13px] font-medium">
                    {t.name}
                    {!t.is_active && <Badge variant="warning">скрыт</Badge>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {t.category?.name ?? "Без категории"} · {describeSchedule(t)}{describeTarget(t) ? ` · ${describeTarget(t)}` : ""} · {DIFFICULTY_LABELS[t.difficulty]}
                  </p>
                </div>
                <span className="hidden text-xs text-muted-foreground tabular sm:block">{t.uses_count} исп.</span>
                <Button variant="ghost" size="icon-sm" aria-label={`Изменить «${t.name}»`} onClick={() => setEditing(t)}><Pencil /></Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Удалить «${t.name}»`} onClick={() => setToDelete(t)}><Trash2 /></Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {editing && (
        <TemplateDialog
          template={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          saving={crud.save.isPending}
          onSave={(payload) => crud.save.mutateAsync({ id: editing === "new" ? undefined : editing.id, payload })}
        />
      )}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(v) => !v && setToDelete(null)}
        title={`Удалить шаблон «${toDelete?.name}»?`}
        description="Привычки пользователей, созданные из шаблона, не пострадают. Чтобы временно скрыть шаблон, лучше сделайте его неактивным."
        loading={crud.remove.isPending}
        onConfirm={() => toDelete && crud.remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      />
    </div>
  );
}

function TemplateDialog({ template: t, onClose, onSave, saving }: { template?: Template; onClose: () => void; onSave: (p: TemplatePayload) => Promise<unknown>; saving: boolean }) {
  const { data: categories = [] } = useQuery({ queryKey: qk.admin.categories, queryFn: adminService.categories });
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: t?.name ?? "",
      description: t?.description ?? "",
      category_id: t?.category_id ? String(t.category_id) : "none",
      icon: t?.icon ?? "target",
      color: t?.color ?? HABIT_COLORS[0],
      habit_type: t?.habit_type ?? "check",
      target_value: t && t.habit_type !== "check" ? String(t.target_value) : "",
      unit: t?.unit ?? "",
      frequency_type: t?.frequency_type ?? "daily",
      weekdays: t?.weekdays.length ? t.weekdays : [1, 2, 3, 4, 5],
      times_per_week: String(t?.times_per_week ?? 3),
      difficulty: t?.difficulty ?? "medium",
      is_active: t?.is_active ?? true,
    },
  });
  const [type, freq, color] = useWatch({ control, name: ["habit_type", "frequency_type", "color"] });

  const submit = handleSubmit(async (v) => {
    try {
      await onSave({
        ...v,
        category_id: v.category_id === "none" ? null : Number(v.category_id),
        target_value: v.habit_type === "check" ? 1 : Number(v.target_value),
        unit: v.habit_type === "duration" ? "мин" : v.unit,
        weekdays: v.frequency_type === "weekdays" ? v.weekdays : [],
        times_per_week: v.frequency_type === "times_per_week" ? Number(v.times_per_week) : null,
      });
      onClose();
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.details).length) {
        Object.entries(e.fieldErrors()).forEach(([f, m]) => setError((f in v ? f : "name") as keyof Values, { message: m }));
      } else setError("name", { message: errorMessage(e) });
    }
  });

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader><DialogTitle>{t ? "Изменить шаблон" : "Новый шаблон"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
          <DialogBody className="space-y-4">
            <Field label="Название" htmlFor="t-name" error={errors.name?.message}><Input id="t-name" aria-invalid={!!errors.name} {...register("name")} /></Field>
            <Field label="Описание" htmlFor="t-descr"><Textarea id="t-descr" rows={2} {...register("description")} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Категория">
                <Controller control={control} name="category_id" render={({ field }) => (
                  <Select aria-label="Категория" value={field.value} onValueChange={field.onChange} options={[{ value: "none", label: "Без категории" }, ...categories.map((c) => ({ value: String(c.id), label: c.name }))]} />
                )} />
              </Field>
              <Field label="Сложность">
                <Controller control={control} name="difficulty" render={({ field }) => (
                  <Select aria-label="Сложность" value={field.value} onValueChange={field.onChange} options={Object.entries(DIFFICULTY_LABELS).map(([value, label]) => ({ value, label }))} />
                )} />
              </Field>
            </div>
            <Field label="Цвет"><Controller control={control} name="color" render={({ field }) => <ColorPicker value={field.value} onChange={field.onChange} />} /></Field>
            <Field label="Иконка"><Controller control={control} name="icon" render={({ field }) => <IconPicker value={field.value} onChange={field.onChange} icons={HABIT_ICON_OPTIONS.slice(0, 32)} color={color} />} /></Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Тип цели">
                <Controller control={control} name="habit_type" render={({ field }) => (
                  <Select aria-label="Тип цели" value={field.value} onValueChange={field.onChange} options={Object.entries(HABIT_TYPE_LABELS).map(([value, label]) => ({ value, label }))} />
                )} />
              </Field>
              {type !== "check" && (
                <>
                  <Field label={type === "duration" ? "Минут" : "Цель"} htmlFor="t-target" error={errors.target_value?.message}><Input id="t-target" inputMode="decimal" {...register("target_value")} /></Field>
                  {type === "quantity" && <Field label="Единица" htmlFor="t-unit" error={errors.unit?.message}><Input id="t-unit" {...register("unit")} /></Field>}
                </>
              )}
            </div>
            <Field label="Периодичность">
              <Controller control={control} name="frequency_type" render={({ field }) => (
                <Select aria-label="Периодичность" value={field.value} onValueChange={field.onChange} options={Object.entries(FREQUENCY_LABELS).map(([value, label]) => ({ value, label }))} />
              )} />
            </Field>
            {freq === "weekdays" && (
              <Field error={errors.weekdays?.message}><Controller control={control} name="weekdays" render={({ field }) => <WeekdayPicker value={field.value} onChange={field.onChange} />} /></Field>
            )}
            {freq === "times_per_week" && (
              <Field label="Раз в неделю">
                <Controller control={control} name="times_per_week" render={({ field }) => (
                  <Select aria-label="Раз в неделю" value={field.value} onValueChange={field.onChange} options={[1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: String(n), label: String(n) }))} />
                )} />
              </Field>
            )}
            <label className="flex items-center justify-between rounded-md border border-border px-3.5 py-2.5">
              <span className="text-[13px] font-medium">Показывать пользователям</span>
              <Controller control={control} name="is_active" render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Активен" />} />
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
