"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Глобальная граница ошибок: неожиданный сбой интерфейса не превращается в белый экран. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center">
      <h1 className="text-lg font-semibold">Что-то пошло не так</h1>
      <p className="mt-2 max-w-md text-[13px] text-muted-foreground">{error.message || "Произошла непредвиденная ошибка."}</p>
      <Button variant="outline" className="mt-5" onClick={reset}><RefreshCw /> Попробовать снова</Button>
    </div>
  );
}
