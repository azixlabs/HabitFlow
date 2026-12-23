"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { useUpdateSettings } from "@/features/profile/use-profile";
import type { Theme } from "@/types";

const NEXT: Record<Theme, Theme> = { light: "dark", dark: "system", system: "light" };
const LABEL: Record<Theme, string> = { light: "Светлая тема", dark: "Тёмная тема", system: "Как в системе" };

/**
 * Переключатель темы. Для авторизованного пользователя выбор сохраняется
 * в user_settings на сервере (persist = true).
 */
export function ThemeToggle({ persist = false }: { persist?: boolean }) {
  const { theme, setTheme } = useTheme();
  // true только в браузере: тема известна лишь после гидратации
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const update = useUpdateSettings({ silent: true });

  const current = (mounted ? theme : "system") as Theme;
  const Icon = current === "light" ? Sun : current === "dark" ? Moon : Monitor;

  return (
    <Tooltip content={`${LABEL[current]} — нажмите, чтобы сменить`}>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Тема: ${LABEL[current]}`}
        onClick={() => {
          const next = NEXT[current];
          setTheme(next);
          if (persist) update.mutate({ theme: next });
        }}
      >
        <Icon />
      </Button>
    </Tooltip>
  );
}
