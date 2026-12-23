"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useLogin, useSession } from "@/hooks/use-session";
import { ApiError, errorMessage } from "@/lib/api";
import { PasswordInput } from "./password-input";

const schema = z.object({
  email: z.string().trim().min(1, "Введите email").email("Некорректный email"),
  password: z.string().min(1, "Введите пароль"),
});
type Values = z.infer<typeof schema>;

const DEMO = [
  { label: "Пользователь", email: "demo@habitflow.ru", password: "Demo12345" },
  { label: "Администратор", email: "admin@habitflow.ru", password: "Admin12345" },
];

/** Безопасный внутренний адрес для редиректа после входа. */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { data: session } = useSession();
  const login = useLogin();
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (session) router.replace(safeNext(params.get("next")) ?? (session.user.role === "admin" ? "/admin" : "/dashboard"));
  }, [session, params, router]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await login.mutateAsync(values);
    } catch (e) {
      setFormError(e instanceof ApiError && e.status === 422 ? "Проверьте email и пароль" : errorMessage(e));
    }
  });

  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight">Вход в HabitFlow</h1>
      <p className="mt-1.5 text-[13px] text-muted-foreground">
        Нет аккаунта?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">Зарегистрируйтесь</Link>
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-7 space-y-4">
        {formError && (
          <div role="alert" className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3 py-2.5 text-[13px] text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" /> {formError}
          </div>
        )}
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label="Пароль" htmlFor="password" error={errors.password?.message}>
          <PasswordInput id="password" autoComplete="current-password" aria-invalid={!!errors.password} {...register("password")} />
        </Field>
        <Button type="submit" className="w-full" size="lg" loading={login.isPending}>
          Войти
        </Button>
      </form>

      <div className="mt-8 rounded-lg border border-dashed border-border-strong p-3.5">
        <p className="text-xs font-medium text-muted-foreground">Демо-аккаунты для локального запуска</p>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {DEMO.map((d) => (
            <button
              key={d.email}
              type="button"
              onClick={() => {
                setValue("email", d.email, { shouldValidate: true });
                setValue("password", d.password, { shouldValidate: true });
              }}
              className="rounded-md border border-border bg-surface px-3 py-2 text-left transition-colors hover:border-border-strong"
            >
              <span className="block text-[13px] font-medium">{d.label}</span>
              <span className="block truncate text-[11px] text-muted-foreground">{d.email}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
