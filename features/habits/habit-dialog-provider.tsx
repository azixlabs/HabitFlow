"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { Habit, Template } from "@/types";
import { HabitFormDialog } from "./habit-form-dialog";

interface HabitDialogState {
  open: boolean;
  habit?: Habit;
  template?: Template;
  nonce: number;
}

const Ctx = createContext<{
  openCreate: (template?: Template) => void;
  openEdit: (habit: Habit) => void;
}>({ openCreate: () => {}, openEdit: () => {} });

export function useHabitDialog() {
  return useContext(Ctx);
}

/** Единый диалог создания/редактирования привычки, доступный из любой страницы. */
export function HabitDialogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<HabitDialogState>({ open: false, nonce: 0 });
  const openCreate = useCallback((template?: Template) => setState((s) => ({ open: true, template, nonce: s.nonce + 1 })), []);
  const openEdit = useCallback((habit: Habit) => setState((s) => ({ open: true, habit, nonce: s.nonce + 1 })), []);
  const value = useMemo(() => ({ openCreate, openEdit }), [openCreate, openEdit]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <HabitFormDialog
        key={state.nonce}
        open={state.open}
        habit={state.habit}
        template={state.template}
        onOpenChange={(open) => setState((s) => ({ ...s, open }))}
      />
    </Ctx.Provider>
  );
}
