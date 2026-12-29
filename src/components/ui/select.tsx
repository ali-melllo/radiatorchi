"use client";

import * as S from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";

type Props = { id?: string; label?: string; value: string; onValueChange: (v: string) => void; options: { value: string; label: string }[]; className?: string };
const NONE = "__all";

export function Select({ id, label, value, onValueChange, options, className }: Props) {
  return (
    <S.Root dir={useLocale() === "fa" ? "rtl" : "ltr"} value={value || NONE} onValueChange={(v) => onValueChange(v === NONE ? "" : v)}>
      <S.Trigger id={id} aria-label={label} className={cn("group flex h-11 items-center justify-between gap-3 rounded-xl bg-surface-2 px-4 text-sm font-medium outline-none transition hover:bg-surface focus-visible:shadow-md active:scale-[.98]", className)}>
        <S.Value />
        <ChevronDown aria-hidden="true" className="size-4 text-muted transition-transform duration-300 group-data-[state=open]:rotate-180" />
      </S.Trigger>
      <S.Portal>
        <S.Content position="popper" sideOffset={8} className="z-[70] max-h-72 min-w-(--radix-select-trigger-width) overflow-hidden rounded-2xl bg-background/90 p-1.5 shadow-2xl backdrop-blur-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0">
          <S.Viewport>
            {options.map((o) => (
              <S.Item key={o.value} value={o.value || NONE} className="flex h-10 cursor-pointer select-none items-center justify-between gap-6 rounded-xl px-3 text-sm outline-none transition-colors data-[highlighted]:bg-surface-2">
                <S.ItemText>{o.label}</S.ItemText>
                <S.ItemIndicator><Check className="size-4 text-brand" /></S.ItemIndicator>
              </S.Item>
            ))}
          </S.Viewport>
        </S.Content>
      </S.Portal>
    </S.Root>
  );
}
