"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Lock, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories } from "@/hooks/use-habits";
import { ApiError, errorMessage } from "@/lib/api";
import { HABIT_COLORS } from "@/lib/constants";
import { CATEGORY_ICON_OPTIONS, DynamicIcon } from "@/lib/icons";
import { qk } from "@/lib/query-keys";
import { categoriesService, type CategoryPayload } from "@/services/categories.service";
import type { Category } from "@/types";
import { ColorPicker, IconPicker } from "./pickers";

/** Управление собственными категориями. Системные категории доступны только для чтения. */
export function CategoryManager({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { data, isLoading } = useCategories();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Category | null>(null);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: qk.categories });
    qc.invalidateQueries({ queryKey: qk.habitsAll });
  };
  const remove = useMutation({
    mutationFn: (id: number) => categoriesService.remove(id),
    onSuccess: () => {
      toast.success("Категория удалена");
      setToDelete(null);
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const own = data?.filter((c) => !c.is_system) ?? [];
  const system = data?.filter((c) => c.is_system) ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Категории</DialogTitle>
          <DialogDescription>Свои категории можно создавать, переименовывать и удалять.</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">Мои категории</p>
              {editing !== "new" && (
                <Button size="sm" variant="ghost" className="h-7" onClick={() => setEditing("new")}><Plus /> Добавить</Button>
              )}
            </div>
            <div className="space-y-1.5">
              {editing === "new" && <CategoryEditor onDone={() => { setEditing(null); refresh(); }} />}
              {own.map((c) =>
                editing !== "new" && editing?.id === c.id ? (
                  <CategoryEditor key={c.id} category={c} onDone={() => { setEditing(null); refresh(); }} />
                ) : (
                  <CategoryRow key={c.id} category={c}>
                    <Button size="icon-sm" variant="ghost" aria-label={`Изменить «${c.name}»`} onClick={() => setEditing(c)}><Pencil /></Button>
                    <Button size="icon-sm" variant="ghost" aria-label={`Удалить «${c.name}»`} onClick={() => setToDelete(c)}><Trash2 /></Button>
                  </CategoryRow>
                ),
              )}
              {!isLoading && own.length === 0 && editing !== "new" && (
                <p className="rounded-md border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                  Своих категорий пока нет
                </p>
              )}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Стандартные</p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {isLoading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10" />)}
              {system.map((c) => (
                <CategoryRow key={c.id} category={c}>
                  <Lock className="mr-2 size-3.5 text-subtle-foreground" aria-label="Системная категория" />
                </CategoryRow>
              ))}
            </div>
          </div>
        </DialogBody>
        <ConfirmDialog
          open={!!toDelete}
          onOpenChange={(v) => !v && setToDelete(null)}
          title={`Удалить категорию «${toDelete?.name}»?`}
          description="Привычки из этой категории не удалятся — они останутся без категории."
          loading={remove.isPending}
          onConfirm={() => toDelete && remove.mutate(toDelete.id)}
        />
      </DialogContent>
    </Dialog>
  );
}

function CategoryRow({ category, children }: { category: Category; children?: React.ReactNode }) {
  return (
    <div className="flex h-10 items-center gap-2.5 rounded-md border border-border px-2.5">
      <span className="flex size-6 items-center justify-center rounded" style={{ backgroundColor: `color-mix(in oklab, ${category.color} 15%, transparent)`, color: category.color }}>
        <DynamicIcon name={category.icon} className="size-3.5" />
      </span>
      <span className="flex-1 truncate text-[13px]">{category.name}</span>
      {category.habits_count ? <span className="text-[11px] text-muted-foreground tabular">{category.habits_count}</span> : null}
      {children}
    </div>
  );
}

function CategoryEditor({ category, onDone }: { category?: Category; onDone: () => void }) {
  const [values, setValues] = useState<CategoryPayload>({
    name: category?.name ?? "",
    color: category?.color ?? HABIT_COLORS[4],
    icon: category?.icon ?? "shapes",
  });
  const [error, setError] = useState<string>();
  const save = useMutation({
    mutationFn: () => (category ? categoriesService.update(category.id, values) : categoriesService.create(values)),
    onSuccess: () => {
      toast.success(category ? "Категория обновлена" : "Категория создана");
      onDone();
    },
    onError: (e) => setError(e instanceof ApiError ? (e.fieldErrors().name ?? e.message) : errorMessage(e)),
  });

  return (
    <form
      className="space-y-3 rounded-lg border border-border-strong bg-surface-2 p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (values.name.trim().length < 2) return setError("Минимум 2 символа");
        save.mutate();
      }}
    >
      <Input
        autoFocus
        value={values.name}
        onChange={(e) => setValues({ ...values, name: e.target.value })}
        placeholder="Название категории"
        aria-label="Название категории"
        aria-invalid={!!error}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
      <ColorPicker value={values.color} onChange={(color) => setValues({ ...values, color })} colors={HABIT_COLORS.slice(0, 10)} />
      <IconPicker value={values.icon} onChange={(icon) => setValues({ ...values, icon })} icons={CATEGORY_ICON_OPTIONS.slice(0, 16)} color={values.color} />
      <div className="flex justify-end gap-2">
        <Button type="button" size="sm" variant="ghost" onClick={onDone}><X /> Отмена</Button>
        <Button type="submit" size="sm" loading={save.isPending}><Check /> Сохранить</Button>
      </div>
    </form>
  );
}
