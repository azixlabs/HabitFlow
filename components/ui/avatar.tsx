"use client";

import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn, initials } from "@/lib/utils";

export function UserAvatar({
  src,
  firstName,
  lastName,
  className,
}: {
  src?: string | null;
  firstName: string;
  lastName?: string;
  className?: string;
}) {
  return (
    <AvatarPrimitive.Root className={cn("relative inline-flex size-8 shrink-0 overflow-hidden rounded-full", className)}>
      {src && <AvatarPrimitive.Image src={src} alt={`${firstName} ${lastName ?? ""}`.trim()} className="size-full object-cover" />}
      <AvatarPrimitive.Fallback
        delayMs={src ? 400 : 0}
        className="flex size-full items-center justify-center bg-sage text-[0.8em] font-semibold text-sage-foreground"
      >
        {initials(firstName, lastName)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
