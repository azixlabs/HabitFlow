"use client";

import { Check } from "lucide-react";
import { HABIT_COLORS } from "@/lib/constants";
import { WEEKDAYS_SHORT } from "@/lib/dates";
import { DynamicIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";

export function WeekdayPicker({ value, onChange, invalid }: { value: number[]; onChange: (v: number[]) => void; invalid?: boolean }) {
  const toggle = (d: number) => onChange(value.includes(d) ? value.filter((x) => x !== d) : [...value, d].sort());
  return (
    <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Дни недели">
      {WEEKDAYS_SHORT.map((label, i) => {
        const day = i + 1;
        const on = value.includes(day);
        return (
          <button
            key={day}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(day)}
            className={cn(
              "h-9 rounded-md border text-[13px] font-medium transition-colors",
              on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-surface text-muted-foreground hover:text-foreground",
              invalid && !on && "border-danger/60",
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function ColorPicker({ value, onChange, colors = HABIT_COLORS }: { value: string; onChange: (v: string) => void; colors?: string[] }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Цвет">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          aria-label={`Цвет ${c}`}
          onClick={() => onChange(c)}
          className={cn(
            "flex size-7 items-center justify-center rounded-full ring-offset-2 ring-offset-surface transition-transform hover:scale-110",
            value === c && "ring-2 ring-foreground/70",
          )}
          style={{ backgroundColor: c }}
        >
          {value === c && <Check className="size-3.5 text-white" strokeWidth={3} />}
        </button>
      ))}
    </div>
  );
}

export function IconPicker({ value, onChange, icons, color }: { value: string; onChange: (v: string) => void; icons: string[]; color: string }) {
  return (
    <div className="grid grid-cols-8 gap-1.5" role="radiogroup" aria-label="Иконка">
      {icons.map((name) => {
        const on = value === name;
        return (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={name}
            onClick={() => onChange(name)}
            className={cn(
              "flex aspect-square items-center justify-center rounded-md border transition-colors",
              on ? "border-transparent" : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
            style={on ? { backgroundColor: `color-mix(in oklab, ${color} 16%, transparent)`, color } : undefined}
          >
            <DynamicIcon name={name} className="size-[18px]" />
          </button>
        );
      })}
    </div>
  );
}
