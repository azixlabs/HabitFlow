import { DynamicIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import type { Achievement } from "@/types";

const TIER_RING: Record<Achievement["tier"], string> = {
  bronze: "ring-[#c8996b]/50",
  silver: "ring-[#a7afb8]/60",
  gold: "ring-[#d6b24a]/60",
};

/** Медальон достижения. Заблокированные — приглушены, без цвета. */
export function AchievementBadge({ achievement, size = "md" }: { achievement: Achievement; size?: "sm" | "md" | "lg" }) {
  const unlocked = Boolean(achievement.unlocked);
  const box = { sm: "size-9", md: "size-11", lg: "size-14" }[size];
  const icon = { sm: "size-4", md: "size-5", lg: "size-6" }[size];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full ring-2 ring-offset-2 ring-offset-surface",
        box,
        unlocked ? cn("bg-primary-soft text-primary-soft-foreground", TIER_RING[achievement.tier]) : "bg-muted text-subtle-foreground ring-border",
      )}
    >
      <DynamicIcon name={achievement.icon} className={icon} strokeWidth={1.9} />
    </span>
  );
}
