import Link from "next/link";
import { LogoMark } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <LogoMark className="size-10" />
      <p className="mt-6 text-sm font-medium text-primary">404</p>
      <h1 className="mt-2 text-xl font-semibold tracking-tight">Страница не найдена</h1>
      <p className="mt-2 max-w-sm text-[13px] text-muted-foreground">Возможно, ссылка устарела или привычка была удалена.</p>
      <Button asChild className="mt-6"><Link href="/">На главную</Link></Button>
    </div>
  );
}
