"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, LogOut, Monitor, Moon, Sun, Trash2 } from "lucide-react";
import { useTheme } from "next-themes";
import { useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PageHeader } from "@/components/layout/page-header";
import { UserAvatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { PasswordInput } from "@/features/auth/password-input";
import { useLogout } from "@/hooks/use-session";
import { ApiError } from "@/lib/api";
import { TIMEZONES } from "@/lib/constants";
import { formatLongDate } from "@/lib/dates";
import type { Profile, Theme, UserSettings } from "@/types";
import { useAvatar, useChangePassword, useProfile, useUpdateProfile, useUpdateSettings } from "./use-profile";

export function ProfileView() {
  const { data, error, refetch } = useProfile();
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <div>
      <PageHeader title="Профиль" description="Личные данные, безопасность и настройки приложения." />
      {!data ? (
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]"><Skeleton className="h-96" /><Skeleton className="h-[600px]" /></div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <ProfileCard profile={data} />
          <div className="space-y-6">
            <PersonalForm profile={data} />
            <SettingsCard settings={data.user.settings!} />
            <PasswordForm />
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileCard({ profile }: { profile: Profile }) {
  const { user, level, stats } = profile;
  const fileRef = useRef<HTMLInputElement>(null);
  const { upload, remove } = useAvatar();
  const logout = useLogout();

  return (
    <Card className="h-fit">
      <CardContent className="pt-6">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <UserAvatar src={user.avatar_url} firstName={user.first_name} lastName={user.last_name} className="size-20 text-2xl" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={upload.isPending}
              className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full border-2 border-surface bg-foreground text-background transition-transform hover:scale-105"
              aria-label="Загрузить аватар"
            >
              <Camera className="size-3.5" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) upload.mutate(file);
                e.target.value = "";
              }}
            />
          </div>
          <p className="mt-3 text-base font-semibold">{user.full_name}</p>
          <p className="text-[13px] text-muted-foreground">{user.email}</p>
          <div className="mt-2 flex gap-1.5">
            <Badge variant="primary">Уровень {level.level}</Badge>
            {user.role === "admin" && <Badge variant="sage">Администратор</Badge>}
          </div>
          {user.avatar_url && (
            <Button variant="ghost" size="sm" className="mt-2 h-7 text-xs" onClick={() => remove.mutate()} loading={remove.isPending}>
              <Trash2 /> Удалить фото
            </Button>
          )}
        </div>

        <div className="mt-6">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">До уровня {level.level + 1}</span>
            <span className="font-medium tabular">{level.xp_to_next} XP</span>
          </div>
          <Progress value={level.progress} className="mt-2" label="Прогресс уровня" />
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-border pt-5 text-[13px]">
          {[
            ["Активных привычек", stats.active_habits],
            ["Всего выполнений", stats.total_completions],
            ["Текущая серия", `${stats.current_streak} дн.`],
            ["Рекорд серии", `${stats.longest_streak} дн.`],
            ["Достижений", stats.achievements],
            ["Дней с HabitFlow", stats.days_with_us],
          ].map(([label, value]) => (
            <div key={label as string}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-semibold tabular">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">Зарегистрирован {formatLongDate(user.created_at)}</p>
        <Button variant="outline" className="mt-4 w-full text-danger hover:text-danger" onClick={() => logout.mutate()} loading={logout.isPending}>
          <LogOut /> Выйти из аккаунта
        </Button>
      </CardContent>
    </Card>
  );
}

const personalSchema = z.object({
  first_name: z.string().trim().min(2, "Минимум 2 символа").max(60),
  last_name: z.string().trim().max(60),
  email: z.string().trim().email("Некорректный email"),
});

function PersonalForm({ profile }: { profile: Profile }) {
  const update = useUpdateProfile();
  const { register, handleSubmit, setError, formState: { errors, isDirty } } = useForm<z.infer<typeof personalSchema>>({
    resolver: zodResolver(personalSchema),
    values: { first_name: profile.user.first_name, last_name: profile.user.last_name, email: profile.user.email },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await update.mutateAsync(values);
    } catch (e) {
      if (e instanceof ApiError) {
        const fields = e.fieldErrors();
        if (Object.keys(fields).length) Object.entries(fields).forEach(([f, m]) => setError(f as "email", { message: m }));
        else setError("email", { message: e.message });
      }
    }
  });

  return (
    <Card>
      <CardHeader><div><CardTitle>Личные данные</CardTitle><CardDescription>Имя отображается в приветствии на дашборде</CardDescription></div></CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Имя" htmlFor="p-first" error={errors.first_name?.message}><Input id="p-first" aria-invalid={!!errors.first_name} {...register("first_name")} /></Field>
            <Field label="Фамилия" htmlFor="p-last" error={errors.last_name?.message}><Input id="p-last" {...register("last_name")} /></Field>
          </div>
          <Field label="Email" htmlFor="p-email" error={errors.email?.message}><Input id="p-email" type="email" aria-invalid={!!errors.email} {...register("email")} /></Field>
          <div className="flex justify-end"><Button type="submit" disabled={!isDirty} loading={update.isPending}>Сохранить</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}

function SettingsCard({ settings }: { settings: UserSettings }) {
  const update = useUpdateSettings();
  const { setTheme } = useTheme();

  const toggles: { key: keyof Pick<UserSettings, "notify_reminders" | "notify_achievements" | "notify_weekly_summary">; title: string; text: string }[] = [
    { key: "notify_reminders", title: "Напоминания о привычках", text: "В выбранное для привычки время, если она ещё не отмечена" },
    { key: "notify_achievements", title: "Достижения и уровни", text: "Когда открывается новая награда или уровень" },
    { key: "notify_weekly_summary", title: "Еженедельные итоги", text: "Сводка за прошедшую неделю каждый понедельник" },
  ];

  return (
    <Card>
      <CardHeader><div><CardTitle>Настройки</CardTitle><CardDescription>Сохраняются в аккаунте и применяются на всех устройствах</CardDescription></div></CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Тема оформления">
            <Segmented<Theme>
              aria-label="Тема оформления"
              value={settings.theme}
              onChange={(theme) => {
                setTheme(theme);
                update.mutate({ theme });
              }}
              options={[
                { value: "light", label: <><Sun /> Светлая</> },
                { value: "dark", label: <><Moon /> Тёмная</> },
                { value: "system", label: <><Monitor /> Авто</> },
              ]}
              className="w-full"
            />
          </Field>
          <Field label="Часовой пояс" hint="Определяет, когда начинается «сегодня» и приходят напоминания">
            <Select
              aria-label="Часовой пояс"
              value={settings.timezone}
              onValueChange={(timezone) => update.mutate({ timezone })}
              options={Array.from(new Set([settings.timezone, ...TIMEZONES])).map((tz) => ({ value: tz, label: tz.replace("_", " ") }))}
            />
          </Field>
        </div>
        <div className="divide-y divide-border rounded-lg border border-border">
          {toggles.map((t) => (
            <label key={t.key} className="flex cursor-pointer items-center gap-4 px-4 py-3">
              <span className="flex-1">
                <span className="block text-[13px] font-medium">{t.title}</span>
                <span className="block text-xs text-muted-foreground">{t.text}</span>
              </span>
              <Switch checked={settings[t.key]} onCheckedChange={(v) => update.mutate({ [t.key]: v })} aria-label={t.title} />
            </label>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

const passwordSchema = z
  .object({
    current_password: z.string().min(1, "Введите текущий пароль"),
    new_password: z.string().min(8, "Минимум 8 символов").max(72).regex(/[A-Za-zА-Яа-я]/, "Нужна буква").regex(/\d/, "Нужна цифра"),
    confirm: z.string(),
  })
  .refine((v) => v.new_password === v.confirm, { path: ["confirm"], message: "Пароли не совпадают" });

function PasswordForm() {
  const change = useChangePassword();
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current_password: "", new_password: "", confirm: "" },
  });

  const onSubmit = handleSubmit(async ({ current_password, new_password }) => {
    try {
      await change.mutateAsync({ current_password, new_password });
      reset();
    } catch (e) {
      if (e instanceof ApiError) {
        const f = e.fieldErrors();
        if (f.current_password) setError("current_password", { message: f.current_password });
        else if (f.new_password) setError("new_password", { message: f.new_password });
        else setError("current_password", { message: e.message });
      }
    }
  });

  return (
    <Card>
      <CardHeader><div><CardTitle>Смена пароля</CardTitle><CardDescription>Минимум 8 символов, буквы и цифры</CardDescription></div></CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <Field label="Текущий пароль" htmlFor="pw-current" error={errors.current_password?.message}>
            <PasswordInput id="pw-current" autoComplete="current-password" aria-invalid={!!errors.current_password} {...register("current_password")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Новый пароль" htmlFor="pw-new" error={errors.new_password?.message}>
              <PasswordInput id="pw-new" autoComplete="new-password" aria-invalid={!!errors.new_password} {...register("new_password")} />
            </Field>
            <Field label="Повторите пароль" htmlFor="pw-confirm" error={errors.confirm?.message}>
              <PasswordInput id="pw-confirm" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} />
            </Field>
          </div>
          <div className="flex justify-end"><Button type="submit" variant="outline" loading={change.isPending}>Изменить пароль</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
