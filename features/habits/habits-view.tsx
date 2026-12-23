"use client";

import { Archive, FolderCog, ListChecks, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories, useHabits } from "@/hooks/use-habits";
import { cn } from "@/lib/utils";
import { CategoryManager } from "./category-manager";
import { HabitCard } from "./habit-card";
import { useHabitDialog } from "./habit-dialog-provider";

export function HabitsView() {
  const [status, setStatus] = useState<"active" | "archived">("active");
  const [category, setCategory] = useState<number | "none" | null>(null);
  const [query, setQuery] = useState("");
  const [manageOpen, setManageOpen] = useState(false);
  const { data, isLoading, error, refetch } = useHabits(status);
  const { data: categories = [] } = useCategories();
  const { openCreate } = useHabitDialog();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter(
      (h) =>
        (category === null || (category === "none" ? h.category_id === null : h.category_id === category)) &&
        (!q || h.name.toLowerCase().includes(q) || h.description.toLowerCase().includes(q)),
    );
  }, [data, category, query]);

  const usedCategories = categories.filter((c) => data?.some((h) => h.category_id === c.id));

  return (
    <div>
      <PageHeader
        title="Привычки"
        description="Создавайте, редактируйте и архивируйте привычки. Архив сохраняет историю для статистики."
        actions={
          <>
            <Button variant="outline" onClick={() => setManageOpen(true)}><FolderCog /> Категории</Button>
            <Button onClick={() => openCreate()}><Plus /> Новая привычка</Button>
          </>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Segmented
          aria-label="Статус привычек"
          value={status}
          onChange={setStatus}
          options={[
            { value: "active", label: <><ListChecks /> Активные</> },
            { value: "archived", label: <><Archive /> Архив</> },
          ]}
        />
        <div className="relative sm:ml-auto sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск по названию" className="pl-9" aria-label="Поиск привычек" />
        </div>
      </div>

      {usedCategories.length > 0 && (
        <div className="-mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Фильтр по категориям">
          <FilterChip active={category === null} onClick={() => setCategory(null)}>Все</FilterChip>
          {usedCategories.map((c) => (
            <FilterChip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
              <span className="size-1.5 rounded-full" style={{ backgroundColor: c.color }} /> {c.name}
            </FilterChip>
          ))}
          {data?.some((h) => h.category_id === null) && (
            <FilterChip active={category === "none"} onClick={() => setCategory("none")}>Без категории</FilterChip>
          )}
        </div>
      )}

      {error ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[196px]" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border-strong">
          {status === "archived" ? (
            <EmptyState icon={Archive} title="Архив пуст" description="Сюда попадают привычки, которые вы завершили или поставили на паузу. Их история продолжает учитываться в статистике." />
          ) : data?.length ? (
            <EmptyState icon={Search} title="Ничего не найдено" description="Измените запрос или сбросьте фильтр категории." action={<Button size="sm" variant="outline" onClick={() => { setQuery(""); setCategory(null); }}>Сбросить фильтры</Button>} />
          ) : (
            <EmptyState
              icon={ListChecks}
              title="Создайте первую привычку"
              description="Начните с одной-двух простых привычек — например, утренней зарядки или чтения."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button size="sm" onClick={() => openCreate()}><Plus /> Новая привычка</Button>
                  <Button size="sm" variant="outline" asChild><Link href="/templates">Выбрать из библиотеки</Link></Button>
                </div>
              }
            />
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((h) => <HabitCard key={h.id} habit={h} />)}
        </div>
      )}

      <CategoryManager open={manageOpen} onOpenChange={setManageOpen} />
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors",
        active ? "border-foreground bg-foreground text-background" : "border-border bg-surface text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
