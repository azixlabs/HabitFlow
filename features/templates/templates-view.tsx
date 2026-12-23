"use client";

import { useQuery } from "@tanstack/react-query";
import { Library, Plus, Search, Users } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { HabitIcon } from "@/features/habits/habit-icon";
import { useHabitDialog } from "@/features/habits/habit-dialog-provider";
import { useCategories } from "@/hooks/use-habits";
import { useDebounce } from "@/hooks/use-debounce";
import { DIFFICULTY_LABELS, HABIT_TYPE_LABELS, describeSchedule, describeTarget } from "@/lib/constants";
import { qk } from "@/lib/query-keys";
import { templatesService } from "@/services/templates.service";
import type { HabitType, Template } from "@/types";

export function TemplatesView() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [type, setType] = useState("all");
  const debounced = useDebounce(search, 300);
  const { data: categories = [] } = useCategories();
  const filters = {
    search: debounced,
    category_id: category === "all" ? null : Number(category),
    type: type === "all" ? null : (type as HabitType),
  };
  const { data, error, refetch, isLoading, isFetching } = useQuery({
    queryKey: qk.templates(filters),
    queryFn: () => templatesService.list(filters),
    placeholderData: (p) => p,
  });
  const { openCreate } = useHabitDialog();

  return (
    <div>
      <PageHeader title="Библиотека привычек" description="Готовые шаблоны с продуманными целями. Добавьте шаблон и при необходимости измените параметры." />

      <div className="mb-5 grid gap-2 sm:grid-cols-[1fr_200px_180px]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск: чтение, сон, спорт…" className="pl-9" aria-label="Поиск шаблонов" />
        </div>
        <Select
          aria-label="Категория"
          value={category}
          onValueChange={setCategory}
          options={[{ value: "all", label: "Все категории" }, ...categories.filter((c) => c.is_system).map((c) => ({ value: String(c.id), label: c.name }))]}
        />
        <Select
          aria-label="Тип цели"
          value={type}
          onValueChange={setType}
          options={[{ value: "all", label: "Любой тип" }, ...Object.entries(HABIT_TYPE_LABELS).map(([value, label]) => ({ value, label }))]}
        />
      </div>

      {error ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44" />)}</div>
      ) : data?.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border-strong">
          <EmptyState icon={Library} title="Шаблоны не найдены" description="Попробуйте другой запрос или создайте собственную привычку."
            action={<Button size="sm" onClick={() => openCreate()}><Plus /> Своя привычка</Button>} />
        </div>
      ) : (
        <div className={`grid gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${isFetching ? "opacity-70" : ""}`}>
          {data?.map((t) => <TemplateCard key={t.id} template={t} onUse={() => openCreate(t)} />)}
        </div>
      )}
    </div>
  );
}

function TemplateCard({ template: t, onUse }: { template: Template; onUse: () => void }) {
  const target = describeTarget(t);
  return (
    <div className="flex flex-col rounded-lg border border-border bg-surface p-4 shadow-xs transition-colors hover:border-border-strong">
      <div className="flex items-start gap-3">
        <HabitIcon icon={t.icon} color={t.color} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{t.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{describeSchedule(t)}{target ? ` · ${target}` : ""}</p>
        </div>
      </div>
      <p className="mt-3 line-clamp-3 flex-1 text-[13px] leading-relaxed text-muted-foreground">{t.description}</p>
      <div className="mt-4 flex items-center gap-1.5">
        {t.category && <Badge variant="outline"><span className="size-1.5 rounded-full" style={{ backgroundColor: t.category.color }} />{t.category.name}</Badge>}
        <Badge variant={t.difficulty === "hard" ? "warning" : t.difficulty === "easy" ? "sage" : "default"}>{DIFFICULTY_LABELS[t.difficulty]}</Badge>
        <span className="ml-auto flex items-center gap-1 text-[11px] text-subtle-foreground tabular" title="Сколько раз шаблон добавляли"><Users className="size-3" /> {t.uses_count}</span>
      </div>
      <Button variant="soft" size="sm" className="mt-3 w-full" onClick={onUse}><Plus /> Добавить в мои привычки</Button>
    </div>
  );
}
