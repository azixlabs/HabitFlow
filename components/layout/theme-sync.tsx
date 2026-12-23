"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

/** Применяет тему из настроек пользователя (хранятся в MySQL) после загрузки сессии. */
export function ThemeSync({ theme }: { theme?: "light" | "dark" | "system" }) {
  const { setTheme } = useTheme();
  const applied = useRef<string | null>(null);
  useEffect(() => {
    if (theme && applied.current !== theme) {
      applied.current = theme;
      setTheme(theme);
    }
  }, [theme, setTheme]);
  return null;
}
