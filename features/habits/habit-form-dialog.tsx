"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Bell, Check, Plus } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useCategories, useSaveHabit } from "@/hooks/use-habits";
import { useSession } from "@/hooks/use-session";
import { ApiError, errorMessage } from "@/lib/api";
import { FREQUENCY_LABELS, HABIT_COLORS, HABIT_TYPE_HINTS, HABIT_TYPE_LABELS, formatMinutes } from "@/lib/constants";
import { todayIn } from "@/lib/dates";
import { CATEGORY_ICON_OPTIONS, HABIT_ICON_OPTIONS } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { categoriesService } from "@/services/categories.service";
import { useQueryClient } from "@tanstack/react-query";
import { qk } from "@/lib/query-keys";
import type { Habit, HabitPayload, HabitType, Template } from "@/types";
import { HabitIcon } from "./habit-icon";
import { ColorPicker, IconPicker, WeekdayPicker } from "./pickers";

/** Схема формы: те же правила, что и на сервере (HabitService::validate) — сервер всё равно перепроверяет. */
const schema = z
  .object({
    name: z.string().trim().min(2, "Минимум 2 символа").max(100, "Максимум 100 символов"),
    description: z.string().max(500, "Максимум 500 символов"),
    category_id: z.string(),
    icon: z.string().min(1),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    habit_type: z.enum(["check", "quantity", "duration"]),
    target_value: z.string(),
    unit: z.string().trim().max(24, "Максимум 24 символа"),
    frequency_type: z.enum(["daily", "weekdays", "times_per_week"]),
    weekdays: z.array(z.number().int().min(1).max(7)),
    times_per_week: z.number().int().min(1).max(7),
    start_date: z.string().min(1, "Укажите дату начала"),
    end_date: z.string(),
    reminder_enabled: z.boolean(),
    reminder_time: z.string(),
  })
  .superRefine((v, ctx) => {
    if (v.habit_type !== "check") {
      const n = Number(v.target_value.replace(",", "."));
      if (!v.target_value || !Number.isFinite(n) || n <= 0) {
        ctx.addIssue({ code: "custom", path: ["target_value"], message: "Укажите положительное число" });
      } else if (v.habit_type === "duration" && n > 1440) {
        ctx.addIssue({ code: "custom", path: ["target_value"], message: "Не больше 1440 минут в сутки" });
      }
    }
    if (v.habit_type === "quantity" && !v.unit) {
      ctx.addIssue({ code: "custom", path: ["unit"], message: "Например: стр., л, шагов" });
    }
    if (v.frequency_type === "weekdays" && v.weekdays.length === 0) {
      ctx.addIssue({ code: "custom", path: ["weekdays"], message: "Выберите хотя бы один день" });
    }
    if (v.end_date && v.end_date < v.start_date) {
      ctx.addIssue({ code: "custom", path: ["end_date"], message: "Не раньше даты начала" });
    }
    if (v.reminder_enabled && !/^\d{2}:\d{2}$/.test(v.reminder_time)) {
      ctx.addIssue({ code: "custom", path: ["reminder_time"], message: "Укажите время" });
    }
  });

type FormValues = z.infer<typeof schema>;

function defaults(today: string, habit?: Habit, template?: Template): FormValues {
  const src = habit ?? template;
  return {
    name: src?.name ?? "",
    description: src?.description ?? "",
    category_id: src?.category_id ? String(src.category_id) : "none",
    icon: src?.icon ?? "target",
    color: src?.color ?? HABIT_COLORS[0],
    habit_type: src?.habit_type ?? "check",
    target_value: src && src.habit_type !== "check" ? String(src.target_value) : "",
    unit: src?.unit ?? "",
    frequency_type: src?.frequency_type ?? "daily",
    weekdays: src?.weekdays?.length ? src.weekdays : [1, 2, 3, 4, 5],
    times_per_week: src?.times_per_week ?? 3,
    start_date: habit?.start_date ?? today,
    end_date: habit?.end_date ?? "",
    reminder_enabled: Boolean(habit?.reminder),
    reminder_time: habit?.reminder?.time ?? "09:00",
  };
}

function toPayload(v: FormValues, templateId?: number): HabitPayload {
  return {
    name: v.name.trim(),
    description: v.description.trim(),
    category_id: v.category_id === "none" ? null : Number(v.category_id),
    template_id: templateId ?? null,
    icon: v.icon,
    color: v.color,
    habit_type: v.habit_type,
    target_value: v.habit_type === "check" ? 1 : Number(v.target_value.replace(",", ".")),
    unit: v.habit_type === "duration" ? "мин" : v.habit_type === "check" ? "" : v.unit.trim(),
    frequency_type: v.frequency_type,
    weekdays: v.frequency_type === "weekdays" ? v.weekdays : [],
    times_per_week: v.frequency_type === "times_per_week" ? v.times_per_week : null,
    start_date: v.start_date,
    end_date: v.end_date || null,
    reminder_time: v.reminder_enabled ? v.reminder_time : null,
  };
}

export function HabitFormDialog({
  open,
  onOpenChange,
  habit,
  template,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit?: Habit;
  template?: Template;
}) {
  const { data: session } = useSession();
  const today = todayIn(session?.user.settings?.timezone ?? "Europe/Moscow");
  const { data: categories = [] } = useCategories();
  const save = useSaveHabit();

  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: defaults(today, habit, template) });
  const { register, control, handleSubmit, setError, setValue, formState: { errors } } = form;
  const [type, frequency, color, icon, name, reminderOn, target] = useWatch({
    control,
    name: ["habit_type", "frequency_type", "color", "icon", "name", "reminder_enabled", "target_value"],
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await save.mutateAsync({ id: habit?.id, payload: toPayload(values, template?.id) });
      onOpenChange(false);
    } catch (e) {
      if (e instanceof ApiError) {
        const fields = e.fieldErrors();
        Object.entries(fields).forEach(([field, message]) => {
          const key = (field === "reminder_time" || field in values ? field : "name") as keyof FormValues;
          setError(key, { message });
        });
        if (!Object.keys(fields).length) toast.error(e.message);
      } else {
        toast.error(errorMessage(e));
      }
    }
  });

  const isEdit = Boolean(habit);
  const targetMinutes = Number(target);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Редактирование привычки" : template ? "Добавить из библиотеки" : "Новая привычка"}</DialogTitle>
          <DialogDescription>
            {template ? "Параметры шаблона можно изменить под себя." : "Небольшие и конкретные цели закрепляются быстрее."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <DialogBody className="space-y-6">
            {/* Название и оформление */}
            <div className="flex gap-3">
              <HabitIcon icon={icon} color={color} size="lg" />
              <Field label="Название" htmlFor="habit-name" error={errors.name?.message} className="flex-1">
                <Input id="habit-name" placeholder="Например, читать 20 страниц" autoFocus={!isEdit} aria-invalid={!!errors.name} {...register("name")} />
              </Field>
            </div>

            <Field label="Описание" htmlFor="habit-description" optional error={errors.description?.message}>
              <Textarea id="habit-description" rows={2} placeholder="Зачем это вам и как именно выполнять" {...register("description")} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Категория" htmlFor="habit-category">
                <div className="flex gap-2">
                  <Controller
                    control={control}
                    name="category_id"
                    render={({ field }) => (
                      <Select
                        id="habit-category"
                        value={field.value}
                        onValueChange={field.onChange}
                        options={[
                          { value: "none", label: "Без категории" },
                          ...categories.map((c) => ({
                            value: String(c.id),
                            label: (
                              <span className="flex items-center gap-2">
                                <span className="size-2 rounded-full" style={{ backgroundColor: c.color }} />
                                {c.name}
                              </span>
                            ),
                          })),
                        ]}
                      />
                    )}
                  />
                  <QuickCategory onCreated={(id) => setValue("category_id", String(id))} />
                </div>
              </Field>
              <Field label="Цвет">
                <Controller control={control} name="color" render={({ field }) => <ColorPicker value={field.value} onChange={field.onChange} />} />
              </Field>
            </div>

            <Field label="Иконка">
              <Controller
                control={control}
                name="icon"
                render={({ field }) => <IconPicker value={field.value} onChange={field.onChange} icons={HABIT_ICON_OPTIONS} color={color} />}
              />
            </Field>

            {/* Тип цели */}
            <fieldset className="space-y-2">
              <legend className="mb-1.5 text-[13px] font-medium">Тип цели</legend>
              <Controller
                control={control}
                name="habit_type"
                render={({ field }) => (
                  <div className="grid grid-cols-3 gap-2" role="radiogroup">
                    {(Object.keys(HABIT_TYPE_LABELS) as HabitType[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        role="radio"
                        aria-checked={field.value === t}
                        onClick={() => field.onChange(t)}
                        className={cn(
                          "rounded-md border px-3 py-2.5 text-left transition-colors",
                          field.value === t ? "border-primary bg-primary-soft/60" : "border-input hover:border-border-strong",
                        )}
                      >
                        <span className="block text-[13px] font-medium">{HABIT_TYPE_LABELS[t]}</span>
                        <span className="mt-0.5 block text-[11px] leading-tight text-muted-foreground">{HABIT_TYPE_HINTS[t]}</span>
                      </button>
                    ))}
                  </div>
                )}
              />
              {type !== "check" && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Field
                    label={type === "duration" ? "Цель, минут в день" : "Целевое значение"}
                    htmlFor="habit-target"
                    error={errors.target_value?.message}
                    hint={type === "duration" && targetMinutes >= 60 ? `= ${formatMinutes(targetMinutes)}` : undefined}
                  >
                    <Input id="habit-target" inputMode="decimal" placeholder={type === "duration" ? "30" : "20"} aria-invalid={!!errors.target_value} {...register("target_value")} />
                  </Field>
                  {type === "quantity" ? (
                    <Field label="Единица измерения" htmlFor="habit-unit" error={errors.unit?.message}>
                      <Input id="habit-unit" placeholder="стр., л, шагов" aria-invalid={!!errors.unit} {...register("unit")} />
                    </Field>
                  ) : (
                    <Field label="Единица измерения">
                      <Input value="минуты" disabled readOnly />
                    </Field>
                  )}
                </div>
              )}
            </fieldset>

            {/* Периодичность */}
            <fieldset className="space-y-3">
              <legend className="mb-1.5 text-[13px] font-medium">Периодичность</legend>
              <Controller
                control={control}
                name="frequency_type"
                render={({ field }) => (
                  <Select
                    aria-label="Периодичность"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={Object.entries(FREQUENCY_LABELS).map(([value, label]) => ({ value, label }))}
                  />
                )}
              />
              {frequency === "weekdays" && (
                <Field error={errors.weekdays?.message}>
                  <Controller
                    control={control}
                    name="weekdays"
                    render={({ field }) => <WeekdayPicker value={field.value} onChange={field.onChange} invalid={!!errors.weekdays} />}
                  />
                </Field>
              )}
              {frequency === "times_per_week" && (
                <Controller
                  control={control}
                  name="times_per_week"
                  render={({ field }) => (
                    <div className="flex items-center gap-3">
                      <div className="grid flex-1 grid-cols-7 gap-1.5" role="radiogroup" aria-label="Раз в неделю">
                        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                          <button
                            key={n}
                            type="button"
                            role="radio"
                            aria-checked={field.value === n}
                            onClick={() => field.onChange(n)}
                            className={cn(
                              "h-9 rounded-md border text-[13px] font-medium tabular transition-colors",
                              field.value === n ? "border-primary bg-primary text-primary-foreground" : "border-input text-muted-foreground hover:text-foreground",
                            )}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                      <span className="text-[13px] text-muted-foreground">раз в неделю</span>
                    </div>
                  )}
                />
              )}
            </fieldset>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Дата начала" htmlFor="habit-start" error={errors.start_date?.message}>
                <Input id="habit-start" type="date" aria-invalid={!!errors.start_date} {...register("start_date")} />
              </Field>
              <Field label="Дата окончания" htmlFor="habit-end" optional error={errors.end_date?.message}>
                <Input id="habit-end" type="date" aria-invalid={!!errors.end_date} {...register("end_date")} />
              </Field>
            </div>

            {/* Напоминание */}
            <div className="rounded-lg border border-border bg-surface-2 p-3.5">
              <div className="flex items-center gap-3">
                <Bell className="size-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-[13px] font-medium">Напоминание</p>
                  <p className="text-xs text-muted-foreground">Придёт в центр уведомлений, если привычка не отмечена</p>
                </div>
                <Controller
                  control={control}
                  name="reminder_enabled"
                  render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Включить напоминание" />}
                />
              </div>
              {reminderOn && (
                <Field htmlFor="habit-reminder" error={errors.reminder_time?.message} className="mt-3 max-w-40">
                  <Input id="habit-reminder" type="time" aria-label="Время напоминания" {...register("reminder_time")} />
                </Field>
              )}
            </div>
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" loading={save.isPending}>
              <Check /> {isEdit ? "Сохранить" : name ? `Создать «${name.length > 18 ? `${name.slice(0, 18)}…` : name}»` : "Создать привычку"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Быстрое создание собственной категории прямо из формы привычки. */
function QuickCategory({ onCreated }: { onCreated: (id: number) => void }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState(HABIT_COLORS[4]);
  const [error, setErr] = useState<string>();
  const [pending, setPending] = useState(false);

  const create = async () => {
    if (name.trim().length < 2) return setErr("Минимум 2 символа");
    setPending(true);
    try {
      const icon = CATEGORY_ICON_OPTIONS[Math.abs(name.length) % CATEGORY_ICON_OPTIONS.length];
      const category = await categoriesService.create({ name: name.trim(), color, icon });
      await qc.invalidateQueries({ queryKey: qk.categories });
      onCreated(category.id);
      toast.success(`Категория «${category.name}» создана`);
      setOpen(false);
      setName("");
      setErr(undefined);
    } catch (e) {
      setErr(e instanceof ApiError ? (e.fieldErrors().name ?? e.message) : errorMessage(e));
    } finally {
      setPending(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="icon" aria-label="Новая категория">
          <Plus />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 space-y-3 p-3.5">
        <p className="text-[13px] font-semibold">Своя категория</p>
        <Field error={error}>
          <Input
            value={name}
            placeholder="Название"
            aria-label="Название категории"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                create();
              }
            }}
          />
        </Field>
        <ColorPicker value={color} onChange={setColor} colors={HABIT_COLORS.slice(0, 8)} />
        <Button type="button" size="sm" className="w-full" loading={pending} onClick={create}>
          Создать
        </Button>
      </PopoverContent>
    </Popover>
  );
}
