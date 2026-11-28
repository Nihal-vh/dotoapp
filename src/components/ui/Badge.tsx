import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | "default"
    | "secondary"
    | "outline"
    | "amber"
    | "emerald"
    | "blue"
    | "rose"
    | "purple"
    | "white";
}

export function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  const variantStyles = {
    default:
      "bg-zinc-100 text-zinc-800 border-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700",
    secondary:
      "bg-zinc-100/70 text-zinc-600 border-zinc-200/60 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-800",
    outline:
      "border-zinc-200 text-zinc-600 bg-transparent dark:border-zinc-800 dark:text-zinc-400",
    white:
      "bg-white text-zinc-900 font-semibold border-zinc-200 shadow-2xs dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-200",
    amber:
      "bg-amber-50 text-amber-800 border-amber-200/80 font-medium dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30",
    emerald:
      "bg-emerald-50 text-emerald-800 border-emerald-200/80 font-medium dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30",
    blue:
      "bg-blue-50 text-blue-800 border-blue-200/80 font-medium dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/30",
    rose:
      "bg-rose-50 text-rose-800 border-rose-200/80 font-medium dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30",
    purple:
      "bg-purple-50 text-purple-800 border-purple-200/80 font-medium dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/30",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-mono transition-colors select-none",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
