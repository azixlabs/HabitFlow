"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useRegister, useSession } from "@/hooks/use-session";
import { ApiError, errorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { PasswordInput } from "./password-input";

const schema = z
  .object({
    first_name: z.string().trim().min(2, "Минимум 2 символа").max(60),
    last_name: z.string().trim().max(60),
    email: z.string().trim().min(1, "Введите email").email("Некорректный email"),
    password: z
      .string()
      .min(8, "Минимум 8 символов")
      .max(72, "Максимум 72 символа")
      .regex(/[A-Za-zА-Яа-я]/, "Добавьте хотя бы одну букву")
      .regex(/\d/, "Добавьте хотя бы одну цифру"),
    password_confirm: z.string(),
  })
  .refine((v) => v.password === v.password_confirm, { path: ["password_confirm"], message: "Пароли не совпадают" });
type Values = z.infer<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const { data: session } = useSession();
  const reg = useRegister();
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, setError, control, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { first_name: "", last_name: "", email: "", password: "", password_confirm: "" },
  });
  const password = useWatch({ control, name: "password" });

  useEffect(() => {
    if (session) router.replace("/dashboard");
  }, [session, router]);

  const onSubmit = handleSubmit(async (form) => {
    setFormError(null);
    const values = { first_name: form.first_name, last_name: form.last_name, email: form.email, password: form.password };
    try {
      await reg.mutateAsync({ ...values, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.details).length) {
        Object.entries(e.fieldErrors()).forEach(([f, m]) => f in values && setError(f as keyof Values, { message: m }));
      } else {
        setFormError(errorMessage(e));
      }
    }
  });

  const rules = [
    { ok: password.length >= 8, label: "8+ символов" },
    { ok: /[A-Za-zА-Яа-я]/.test(password), label: "буква" },
    { ok: /\d/.test(password), label: "цифра" },
  ];

  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight">Создать аккаунт</h1>
      <p className="mt-1.5 text-[13px] text-muted-foreground">
        Уже есть аккаунт? <Link href="/login" className="font-medium text-primary hover:underline">Войти</Link>
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-7 space-y-4">
        {formError && (
          <div role="alert" className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3 py-2.5 text-[13px] text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" /> {formError}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Имя" htmlFor="first_name" error={errors.first_name?.message}>
            <Input id="first_name" autoComplete="given-name" aria-invalid={!!errors.first_name} {...register("first_name")} />
          </Field>
          <Field label="Фамилия" htmlFor="last_name" error={errors.last_name?.message}>
            <Input id="last_name" autoComplete="family-name" {...register("last_name")} />
          </Field>
        </div>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label="Пароль" htmlFor="password" error={errors.password?.message}>
          <PasswordInput id="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
        </Field>
        <div className="-mt-1 flex gap-3 text-[11px]">
          {rules.map((r) => (
            <span key={r.label} className={cn("flex items-center gap-1", r.ok ? "text-primary" : "text-subtle-foreground")}>
              <Check className="size-3" /> {r.label}
            </span>
          ))}
        </div>
        <Field label="Повторите пароль" htmlFor="password_confirm" error={errors.password_confirm?.message}>
          <PasswordInput id="password_confirm" autoComplete="new-password" aria-invalid={!!errors.password_confirm} {...register("password_confirm")} />
        </Field>
        <Button type="submit" className="w-full" size="lg" loading={reg.isPending}>
          Создать аккаунт
        </Button>
        <p className="text-center text-[11px] leading-relaxed text-subtle-foreground">
          Пароль хранится только в виде хеша. Часовой пояс определён автоматически — его можно изменить в профиле.
        </p>
      </form>
    </div>
  );
}
