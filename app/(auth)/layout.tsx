import { CalendarCheck, LineChart, Repeat } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,520px)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[380px]">{children}</div>
        </div>
        <p className="text-center text-xs text-subtle-foreground">© {new Date().getFullYear()} HabitFlow</p>
      </div>

      <aside className="hidden border-l border-border bg-surface-2 lg:flex lg:flex-col lg:justify-center lg:px-14">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">Как это работает</p>
        <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight">Ритм важнее рывка</h2>
        <ul className="mt-8 space-y-6">
          {[
            { icon: Repeat, title: "Гибкое расписание", text: "Каждый день, по будням или «3 раза в неделю» — пропуск засчитывается, только когда норму уже не выполнить." },
            { icon: CalendarCheck, title: "Частичное выполнение", text: "Литры, страницы, минуты: отмечайте прогресс частями в течение дня." },
            { icon: LineChart, title: "Честная статистика", text: "Серии, процент выполнения и сравнение периодов строятся по вашим реальным отметкам." },
          ].map((f) => (
            <li key={f.title} className="flex gap-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-primary">
                <f.icon className="size-4" strokeWidth={1.9} />
              </span>
              <div>
                <p className="text-sm font-medium">{f.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{f.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
