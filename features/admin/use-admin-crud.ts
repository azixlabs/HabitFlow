"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { errorMessage } from "@/lib/api";

/** Общая логика CRUD-мутаций справочников админки: тосты и обновление кэша. */
export function useAdminCrud<P>(opts: {
  queryKey: readonly unknown[];
  create: (p: P) => Promise<unknown>;
  update: (id: number, p: P) => Promise<unknown>;
  remove: (id: number) => Promise<unknown>;
  noun: string;
}) {
  const qc = useQueryClient();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: opts.queryKey });
    qc.invalidateQueries({ queryKey: ["templates"] });
    qc.invalidateQueries({ queryKey: ["categories"] });
    qc.invalidateQueries({ queryKey: ["achievements"] });
  };

  const save = useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: P }) => (id ? opts.update(id, payload) : opts.create(payload)),
    onSuccess: (_d, v) => {
      toast.success(v.id ? `${opts.noun}: изменения сохранены` : `${opts.noun}: создано`);
      refresh();
    },
  });
  const remove = useMutation({
    mutationFn: (id: number) => opts.remove(id),
    onSuccess: () => {
      toast.success(`${opts.noun}: удалено`);
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return { save, remove };
}
