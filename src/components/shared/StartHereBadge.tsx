import React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface StartHereBadgeProps {
  actionText: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
}

export function StartHereBadge({
  actionText,
  className,
  size = "md",
  label = "START HERE",
}: StartHereBadgeProps) {
  if (!actionText) return null;

  return (
    <div
      className={cn(
        "rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-3.5 text-zinc-900 shadow-2xs transition-all dark:border-indigo-500/20 dark:bg-indigo-950/20 dark:text-zinc-100 dark:shadow-none start-here-glow",
        size === "sm" && "p-2.5 text-xs",
        size === "lg" && "p-4 text-base",
        className
      )}
    >
      <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider text-indigo-700 dark:text-indigo-400 uppercase">
        <Sparkles className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
        <span>{label}</span>
      </div>
      <div className="mt-1 flex items-start gap-2 font-medium leading-snug text-zinc-900 dark:text-zinc-100">
        <ArrowRight className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400 mt-0.5" />
        <span className="break-words">{actionText}</span>
      </div>
    </div>
  );
}
