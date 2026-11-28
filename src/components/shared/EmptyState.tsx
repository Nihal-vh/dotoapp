import React from "react";
import { LucideIcon } from "lucide-react";
import { Button } from "../ui/Button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200/90 bg-white/60 p-8 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100 border border-zinc-200/80 text-zinc-600 mb-3 dark:bg-zinc-800/80 dark:border-zinc-700 dark:text-zinc-300 shadow-2xs">
        <Icon className="h-6 w-6" />
      </div>
      <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h4>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 max-w-sm leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} size="sm" variant="secondary" className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
