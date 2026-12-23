"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, TrendingUp } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/lib/icons";
import { TIER_LABELS } from "@/lib/constants";
import type { Achievement, Rewards } from "@/types";

/**
 * Показ наград, начисленных сервером: новые достижения и повышение уровня —
 * в аккуратной карточке поверх интерфейса, «идеальный день» — уведомлением.
 * Сами награды рассчитываются только на сервере; клиент лишь отображает результат.
 */

type Celebration = Pick<Rewards, "xp_delta" | "level_up" | "perfect_day" | "new_achievements"> & { level?: Rewards["level"] };

type QueueItem = { kind: "achievement"; achievement: Achievement } | { kind: "level"; level: number; xp: number };

const RewardsContext = createContext<{ celebrate: (r: Celebration) => void }>({ celebrate: () => {} });

export function useRewards() {
  return useContext(RewardsContext);
}

export function RewardsProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const current = queue[0];

  const celebrate = useCallback((r: Celebration) => {
    const items: QueueItem[] = r.new_achievements.map((achievement) => ({ kind: "achievement", achievement }));
    if (r.level_up && r.level) items.push({ kind: "level", level: r.level.level, xp: r.level.xp });
    if (items.length) setQueue((q) => [...q, ...items]);
    if (r.perfect_day && r.xp_delta > 0) {
      toast("Идеальный день", {
        description: "Все запланированные привычки выполнены. +25 XP",
        icon: <Sparkles className="size-4 text-primary" />,
      });
    }
  }, []);

  const dismiss = useCallback(() => setQueue((q) => q.slice(1)), []);

  useEffect(() => {
    if (!current) return;
    const t = setTimeout(dismiss, 5000);
    return () => clearTimeout(t);
  }, [current, dismiss]);

  const value = useMemo(() => ({ celebrate }), [celebrate]);

  return (
    <RewardsContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {current && (
          <motion.div
            key={current.kind === "achievement" ? `a-${current.achievement.id}` : `l-${current.level}`}
            className="fixed inset-x-0 bottom-20 z-[80] flex justify-center px-4 lg:bottom-8"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            role="status"
            aria-live="polite"
          >
            <div className="flex w-full max-w-sm items-center gap-4 rounded-xl border border-border bg-surface p-4 shadow-card">
              <div className="relative flex size-12 shrink-0 items-center justify-center">
                <motion.span
                  className="absolute inset-0 rounded-full bg-primary/20"
                  initial={{ scale: 0.6, opacity: 0.9 }}
                  animate={{ scale: 1.6, opacity: 0 }}
                  transition={{ duration: 1.1, repeat: 1, ease: "easeOut" }}
                />
                <motion.div
                  className="relative flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground"
                  initial={{ rotate: -20, scale: 0.4 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.05 }}
                >
                  {current.kind === "achievement" ? (
                    <DynamicIcon name={current.achievement.icon} className="size-5" strokeWidth={2} />
                  ) : (
                    <TrendingUp className="size-5" strokeWidth={2} />
                  )}
                </motion.div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium uppercase tracking-wider text-primary">
                  {current.kind === "achievement" ? `Достижение · ${TIER_LABELS[current.achievement.tier]}` : "Новый уровень"}
                </p>
                <p className="mt-0.5 truncate text-[15px] font-semibold">
                  {current.kind === "achievement" ? current.achievement.title : `Уровень ${current.level}`}
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                  {current.kind === "achievement"
                    ? `${current.achievement.description}${current.achievement.xp_reward ? ` +${current.achievement.xp_reward} XP` : ""}`
                    : `Всего опыта: ${current.xp} XP`}
                </p>
              </div>
              <Button size="sm" variant="ghost" onClick={dismiss}>
                ОК
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </RewardsContext.Provider>
  );
}
