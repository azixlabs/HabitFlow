"use client";

import { motion } from "framer-motion";
import { ArrowRight, BellRing, CalendarRange, ChartColumn, Layers, Sparkles, Timer } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useSession } from "@/hooks/use-session";
import { DynamicIcon } from "@/lib/icons";
import { cn, withAlpha } from "@/lib/utils";
import { HeroDemo } from "./hero-demo";
import { WeekDemo } from "./week-demo";

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
};

const CATEGORIES = [
  { name: "Здоровье", icon: "heart-pulse", color: "#e0607e", example: "2 литра воды" },
  { name: "Спорт", icon: "dumbbell", color: "#e8834e", example: "Тренировка 3 раза в неделю" },
  { name: "Образование", icon: "graduation-cap", color: "#5b8def", example: "Английский 30 минут" },
  { name: "Продуктивность", icon: "target", color: "#10b981", example: "Три главные задачи дня" },
  { name: "Финансы", icon: "wallet", color: "#c99a2e", example: "Записывать расходы" },
  { name: "Саморазвитие", icon: "sprout", color: "#8b7cf6", example: "Дневник на ночь" },
  { name: "Сон", icon: "moon", color: "#6872c4", example: "Отбой до 23:30" },
  { name: "Питание", icon: "apple", color: "#7fa54a", example: "День без сладкого" },
  { name: "Осознанность", icon: "leaf", color: "#3fa7a7", example: "Медитация 10 минут" },
  { name: "Другое", icon: "shapes", color: "#8a8f98", example: "Ваша собственная цель" },
];

const FAQ = [
  {
    q: "Чем HabitFlow отличается от обычного чек-листа?",
    a: "Чек-лист отвечает на вопрос «сделал ли я сегодня». HabitFlow учитывает расписание каждой привычки, частичное выполнение и историю: он считает серии, процент выполнения за неделю, месяц и год и показывает, какие привычки держатся стабильно, а какие чаще пропускаются.",
  },
  {
    q: "Что если я занимаюсь спортом не каждый день?",
    a: "Выберите конкретные дни недели или режим «N раз в неделю». Во втором случае пропуск засчитывается только тогда, когда недельную норму уже невозможно выполнить, — поэтому отдых в понедельник не портит статистику.",
  },
  {
    q: "Можно ли отметить вчерашний день?",
    a: "Да. В календаре можно открыть любой прошедший день и отметить выполнение задним числом. Будущие дни отметить нельзя.",
  },
  {
    q: "Как начисляется опыт и уровни?",
    a: "За каждое выполнение — 10 XP, за день, в котором выполнены все запланированные привычки, — ещё 25 XP, плюс награды за достижения. Всё считается на сервере: повторная отметка не даёт повторного опыта, а снятая отметка списывает начисленное.",
  },
  {
    q: "Как работают напоминания?",
    a: "Для привычки можно задать время. Серверный планировщик проверяет, выполнена ли привычка, и, если нет, создаёт уведомление во внутреннем центре уведомлений. Время считается в вашем часовом поясе.",
  },
  {
    q: "Где хранятся мои данные?",
    a: "Все привычки, отметки и настройки хранятся в базе данных MySQL на сервере. Пароль хранится только в виде хеша, а сессия — в защищённой cookie, недоступной из JavaScript.",
  },
];

export function LandingPage() {
  const { data: session } = useSession();

  return (
    <div className="min-h-dvh overflow-x-hidden">
      {/* ---------------------------------------------------------- Навигация */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-5 text-[13px] text-muted-foreground md:flex" aria-label="Разделы страницы">
            <a href="#features" className="hover:text-foreground">Возможности</a>
            <a href="#progress" className="hover:text-foreground">Прогресс</a>
            <a href="#categories" className="hover:text-foreground">Категории</a>
            <a href="#faq" className="hover:text-foreground">Вопросы</a>
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            {session ? (
              <Button asChild size="sm"><Link href="/dashboard">Открыть приложение</Link></Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex"><Link href="/login">Войти</Link></Button>
                <Button asChild size="sm"><Link href="/register">Начать</Link></Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* ---------------------------------------------------------- Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-24 lg:pb-28">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" /> Трекер привычек и личной продуктивности
            </p>
            <h1 className="mt-6 text-[40px] leading-[1.05] font-semibold tracking-[-0.03em] sm:text-[56px]">
              Маленькие шаги.
              <br />
              <span className="text-primary">Большие перемены.</span>
            </h1>
            <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-muted-foreground">
              Отмечайте привычки за пару секунд, а HabitFlow посчитает серии, процент выполнения и покажет, что работает,
              а что стоит изменить.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href={session ? "/dashboard" : "/register"}>
                  {session ? "Перейти к привычкам" : "Создать аккаунт"} <ArrowRight />
                </Link>
              </Button>
              {!session && (
                <Button asChild size="lg" variant="outline"><Link href="/login">Войти</Link></Button>
              )}
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-border pt-6">
              {[
                ["3", "типа целей"],
                ["10", "категорий"],
                ["16", "готовых шаблонов"],
              ].map(([n, label]) => (
                <div key={label}>
                  <dt className="text-2xl font-semibold tabular">{n}</dt>
                  <dd className="mt-0.5 text-xs text-muted-foreground">{label}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}>
            <HeroDemo />
          </motion.div>
        </section>

        {/* ---------------------------------------------------------- Возможности */}
        <section id="features" className="scroll-mt-16 border-t border-border bg-surface-2 py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div {...fadeUp} className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-wider text-primary">Возможности</p>
              <h2 className="mt-3 text-[28px] leading-tight font-semibold tracking-tight sm:text-[34px]">Не просто галочки — понятная картина прогресса</h2>
            </motion.div>

            <div className="mt-12 grid gap-4 lg:grid-cols-6">
              <FeatureCard className="lg:col-span-3" icon={CalendarRange} title="Расписание под вашу жизнь" text="Каждый день, по выбранным дням недели или несколько раз в неделю — статистика учитывает только запланированные дни.">
                <div className="flex flex-wrap gap-2">
                  {["Каждый день", "Пн · Ср · Пт", "3 раза в неделю", "По будням"].map((s, i) => (
                    <span key={s} className={cn("rounded-md border px-2.5 py-1 text-xs", i === 2 ? "border-primary bg-primary-soft text-primary-soft-foreground" : "border-border bg-surface text-muted-foreground")}>{s}</span>
                  ))}
                </div>
              </FeatureCard>
              <FeatureCard className="lg:col-span-3" icon={Timer} title="Частичное выполнение" text="Литры, страницы, минуты. Добавляйте прогресс частями в течение дня — привычка закроется, когда цель будет достигнута.">
                <div className="space-y-2.5">
                  {[
                    { label: "Вода", v: 0.75, t: "1,5 / 2 л", c: "#3fa7a7" },
                    { label: "Программирование", v: 0.5, t: "1 ч / 2 ч", c: "#10b981" },
                  ].map((r) => (
                    <div key={r.label} className="flex items-center gap-3 text-xs">
                      <span className="w-32 text-muted-foreground">{r.label}</span>
                      <Progress value={r.v} color={r.c} className="h-1.5 flex-1" label={r.label} />
                      <span className="w-16 text-right tabular">{r.t}</span>
                    </div>
                  ))}
                </div>
              </FeatureCard>
              <FeatureCard className="lg:col-span-2" icon={ChartColumn} title="Аналитика" text="Неделя, месяц, год и сравнение с прошлым периодом.">
                <MiniBars />
              </FeatureCard>
              <FeatureCard className="lg:col-span-2" icon={Layers} title="Тепловая карта" text="Год активности на одном экране.">
                <MiniHeatmap />
              </FeatureCard>
              <FeatureCard className="lg:col-span-2" icon={BellRing} title="Напоминания" text="Приходят, только если привычка ещё не отмечена.">
                <div className="flex items-start gap-2.5 rounded-md border border-border bg-surface p-2.5">
                  <BellRing className="mt-0.5 size-3.5 text-muted-foreground" />
                  <div>
                    <p className="text-xs font-medium">Пора: «Английский 30 минут»</p>
                    <p className="text-[11px] text-muted-foreground">Напоминание на 19:00. Сегодня ещё не отмечено.</p>
                  </div>
                </div>
              </FeatureCard>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- Неделя */}
        <section id="progress" className="scroll-mt-16 py-20 lg:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
            <motion.div {...fadeUp}>
              <p className="text-xs font-medium uppercase tracking-wider text-primary">Недельный прогресс</p>
              <h2 className="mt-3 text-[28px] leading-tight font-semibold tracking-tight sm:text-[34px]">Честный процент выполнения</h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">
                Попробуйте: отметьте несколько дней в таблице. Процент считается от запланированных дней, а дни вне расписания не превращаются в пропуски.
              </p>
              <ul className="mt-6 space-y-3 text-[14px]">
                {["Серия активности — дни подряд с хотя бы одной отметкой", "Идеальный день — закрыты все запланированные привычки", "Сравнение с прошлой неделей, месяцем и годом"].map((t) => (
                  <li key={t} className="flex gap-2.5"><Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />{t}</li>
                ))}
              </ul>
            </motion.div>
            <motion.div {...fadeUp}>
              <WeekDemo />
            </motion.div>
          </div>
        </section>

        {/* ---------------------------------------------------------- Польза */}
        <section className="border-y border-border bg-surface-2 py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div {...fadeUp} className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-wider text-primary">Почему привычки</p>
              <h2 className="mt-3 text-[28px] leading-tight font-semibold tracking-tight sm:text-[34px]">Результат складывается из повторений</h2>
            </motion.div>
            <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2">
              {[
                ["66 дней", "В среднем столько понадобилось участникам исследования UCL (Lally et al., 2009), чтобы простое ежедневное действие стало автоматическим. Разброс — от 18 до 254 дней, поэтому важна не скорость, а регулярность."],
                ["Один пропуск", "В том же исследовании единичный пропуск почти не влиял на формирование привычки. Поэтому HabitFlow не «обнуляет» мотивацию: серия активности считает дни с любой отметкой, а гибкое расписание прощает отдых."],
                ["Меньше решений", "Привычка снимает необходимость каждый раз решать, делать ли полезное действие. Небольшие конкретные цели — «20 страниц», а не «больше читать» — проще превратить в автоматизм."],
                ["Видимый прогресс", "Отслеживание делает усилия заметными. Графики и тепловая карта показывают, в какие дни ритм держится лучше и где стоит упростить цель."],
              ].map(([title, text], i) => (
                <motion.div key={title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.05 }} className="flex gap-5">
                  <span className="text-sm font-medium text-subtle-foreground tabular">0{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- Категории */}
        <section id="categories" className="scroll-mt-16 py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div {...fadeUp} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <p className="text-xs font-medium uppercase tracking-wider text-primary">Категории</p>
                <h2 className="mt-3 text-[28px] leading-tight font-semibold tracking-tight sm:text-[34px]">Все сферы жизни в одном месте</h2>
              </div>
              <p className="max-w-xs text-[13px] text-muted-foreground">Десять стандартных категорий и возможность создать свои.</p>
            </motion.div>
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {CATEGORIES.map((c, i) => (
                <motion.div
                  key={c.name}
                  {...fadeUp}
                  transition={{ ...fadeUp.transition, delay: i * 0.03 }}
                  className="group rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong"
                >
                  <span className="flex size-9 items-center justify-center rounded-md transition-transform group-hover:scale-105" style={{ backgroundColor: withAlpha(c.color, 0.14), color: c.color }}>
                    <DynamicIcon name={c.icon} className="size-[18px]" />
                  </span>
                  <p className="mt-3 text-sm font-semibold">{c.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{c.example}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- FAQ */}
        <section id="faq" className="scroll-mt-16 border-t border-border py-20 lg:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
            <motion.div {...fadeUp}>
              <p className="text-xs font-medium uppercase tracking-wider text-primary">FAQ</p>
              <h2 className="mt-3 text-[28px] leading-tight font-semibold tracking-tight sm:text-[34px]">Частые вопросы</h2>
            </motion.div>
            <Accordion type="single" collapsible className="border-t border-border">
              {FAQ.map((f, i) => (
                <AccordionItem key={i} value={`q${i}`}>
                  <AccordionTrigger>{f.q}</AccordionTrigger>
                  <AccordionContent>{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* ---------------------------------------------------------- CTA */}
        <section className="px-4 pb-20 sm:px-6">
          <motion.div {...fadeUp} className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-xl bg-foreground px-6 py-10 text-background sm:flex-row sm:items-center sm:px-10">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Начните с одной привычки сегодня</h2>
              <p className="mt-2 text-[14px] opacity-70">Регистрация занимает меньше минуты.</p>
            </div>
            <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary-hover">
              <Link href={session ? "/dashboard" : "/register"}>{session ? "Открыть приложение" : "Создать аккаунт"} <ArrowRight /></Link>
            </Button>
          </motion.div>
        </section>
      </main>

      {/* ---------------------------------------------------------- Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-[13px] text-muted-foreground">Платформа для формирования полезных привычек и анализа личной продуктивности.</p>
          </div>
          <div className="grid grid-cols-2 gap-10 text-[13px]">
            <div className="space-y-2">
              <p className="font-medium">Продукт</p>
              <a href="#features" className="block text-muted-foreground hover:text-foreground">Возможности</a>
              <a href="#categories" className="block text-muted-foreground hover:text-foreground">Категории</a>
              <a href="#faq" className="block text-muted-foreground hover:text-foreground">Вопросы</a>
            </div>
            <div className="space-y-2">
              <p className="font-medium">Аккаунт</p>
              <Link href="/login" className="block text-muted-foreground hover:text-foreground">Вход</Link>
              <Link href="/register" className="block text-muted-foreground hover:text-foreground">Регистрация</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-border">
          <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-subtle-foreground sm:px-6">© {new Date().getFullYear()} HabitFlow</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, text, children, className }: { icon: typeof Sparkles; title: string; text: string; children: React.ReactNode; className?: string }) {
  return (
    <motion.div {...fadeUp} className={cn("flex flex-col rounded-xl border border-border bg-surface p-6", className)}>
      <Icon className="size-5 text-primary" strokeWidth={1.8} />
      <h3 className="mt-4 text-[15px] font-semibold">{title}</h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{text}</p>
      <div className="mt-6 flex-1 content-end">{children}</div>
    </motion.div>
  );
}

function MiniBars() {
  const values = [62, 78, 54, 88, 92, 70, 100, 84, 66, 95, 90, 76];
  return (
    <div className="flex h-20 items-end gap-1.5" aria-hidden>
      {values.map((v, i) => (
        <motion.span
          key={i}
          className="flex-1 rounded-t-[3px] bg-primary"
          initial={{ height: 0 }}
          whileInView={{ height: `${v}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
          style={{ opacity: i === values.length - 1 ? 1 : 0.85 }}
        />
      ))}
    </div>
  );
}

function MiniHeatmap() {
  // Детерминированный узор для иллюстрации (не пользовательские данные)
  const cells = Array.from({ length: 16 * 7 }, (_, i) => ((i * 37 + (i % 7) * 11) % 9) % 5);
  const cls = ["bg-heat-0", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"];
  return (
    <div className="grid grid-flow-col grid-rows-7 gap-[3px]" aria-hidden>
      {cells.map((l, i) => <span key={i} className={cn("aspect-square rounded-[2px]", cls[l])} />)}
    </div>
  );
}
