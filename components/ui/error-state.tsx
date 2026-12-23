"use client";

import { RefreshCw, WifiOff } from "lucide-react";
import { errorMessage } from "@/lib/api";
import { Button } from "./button";
import { EmptyState } from "./empty-state";

/** Ошибка загрузки (в т.ч. недоступность сервера) с кнопкой повтора. */
export function ErrorState({ error, onRetry, className }: { error: unknown; onRetry?: () => void; className?: string }) {
  return (
    <EmptyState
      icon={WifiOff}
      title="Не удалось загрузить данные"
      description={errorMessage(error)}
      className={className}
      action={
        onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw /> Повторить
          </Button>
        )
      }
    />
  );
}
