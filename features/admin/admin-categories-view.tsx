"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { FolderTree, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ColorPicker, IconPicker } from "@/features/habits/pickers";
import { ApiError, errorMessage } from "@/lib/api";
import { CATEGORY_ICON_OPTIONS, DynamicIcon } from "@/lib/icons";
import { qk } from "@/lib/query-keys";
import { adminService } from "@/services/admin.service";
import type { CategoryPayload } from "@/services/categories.service";
import type { Category } from "@/types";
import { useAdminCrud } from "./use-admin-crud";

const schema = z.object({
  name: z.string().trim().min(2, "Минимум 2 символа").max(60),
  icon: z.string(),
  color: z.string(),
  sort_order: z.number().int().min(0).max(1000),
});

const PALETTE = ["#e0607e", "#e8834e", "#5b8def", "#10b981", "#c99a2e", "#8b7cf6", "#6872c4", "#7fa54a", "#3fa7a7", "#8a8f98", "#c06c9c", "#5f7f6e"];

export function AdminCategoriesView() {
  const { data, error, refetch, isLoading } = useQuery({ queryKey: qk.admin.categories, queryFn: adminService.categories });
  const crud = useAdminCrud<CategoryPayload>({
    queryKey: qk.admin.categories,
    create: adminService.createCategory,
    update: adminService.updateCategory,
    remove: adminService.deleteCategory,
    noun: "Категория",
  });
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Category | null>(null);

  return (
    <div>
      <PageHeader title="Категории" description="Стандартные категории доступны всем пользователям и используются в шаблонах." actions={<Button onClick={() => setEditing("new")}><Plus /> Новая категория</Button>} />
      <Card className="overflow-hidden">
        {error ? <ErrorState error={error} onRetry={() => refetch()} /> : isLoading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-11" />)}</div>
        ) : data?.length === 0 ? (
          <EmptyState icon={FolderTree} title="Категорий нет" />
        ) : (
          <ul className="divide-y divide-border">
            {data?.map((c) => (
              <li key={c.id} className="flex items-center gap-3 px-5 py-2.5">
                <span className="flex size-8 items-center justify-center rounded-md" style={{ backgroundColor: `color-mix(in oklab, ${c.color} 15%, transparent)`, color: c.color }}>
                  <DynamicIcon name={c.icon} className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground tabular">{c.habits_count} привычек · {c.templates_count} шаблонов · порядок {c.sort_order}</p>
                </div>
                <Button variant="ghost" size="icon-sm" aria-label={`Изменить «${c.name}»`} onClick={() => setEditing(c)}><Pencil /></Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Удалить «${c.name}»`} onClick={() => setToDelete(c)}><Trash2 /></Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {editing && (
        <CategoryDialog
          category={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSave={(payload) => crud.save.mutateAsync({ id: editing === "new" ? undefined : editing.id, payload })}
          saving={crud.save.isPending}
        />
      )}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(v) => !v && setToDelete(null)}
        title={`Удалить категорию «${toDelete?.name}»?`}
        description={`Привычки (${toDelete?.habits_count ?? 0}) и шаблоны (${toDelete?.templates_count ?? 0}) этой категории останутся без категории.`}
        loading={crud.remove.isPending}
        onConfirm={() => toDelete && crud.remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      />
    </div>
  );
}

function CategoryDialog({ category, onClose, onSave, saving }: { category?: Category; onClose: () => void; onSave: (p: CategoryPayload) => Promise<unknown>; saving: boolean }) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: category?.name ?? "", icon: category?.icon ?? "shapes", color: category?.color ?? PALETTE[3], sort_order: category?.sort_order ?? 0 },
  });
  const color = useWatch({ control, name: "color" });

  const submit = handleSubmit(async (v) => {
    try {
      await onSave(v);
      onClose();
    } catch (e) {
      setError("name", { message: e instanceof ApiError ? (e.fieldErrors().name ?? e.message) : errorMessage(e) });
    }
  });

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{category ? "Изменить категорию" : "Новая категория"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
          <DialogBody className="space-y-4">
            <div className="grid grid-cols-[1fr_110px] gap-3">
              <Field label="Название" htmlFor="c-name" error={errors.name?.message}><Input id="c-name" aria-invalid={!!errors.name} {...register("name")} /></Field>
              <Field label="Порядок" htmlFor="c-sort"><Input id="c-sort" type="number" min={0} {...register("sort_order", { valueAsNumber: true })} /></Field>
            </div>
            <Field label="Цвет"><Controller control={control} name="color" render={({ field }) => <ColorPicker value={field.value} onChange={field.onChange} colors={PALETTE} />} /></Field>
            <Field label="Иконка"><Controller control={control} name="icon" render={({ field }) => <IconPicker value={field.value} onChange={field.onChange} icons={CATEGORY_ICON_OPTIONS} color={color} />} /></Field>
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
