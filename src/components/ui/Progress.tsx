import React from "react";
import { cn } from "@/lib/utils";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  color?: "amber" | "emerald" | "blue" | "zinc" | "white" | "indigo";
}

export function Progress({ value, color = "indigo", className, ...props }: ProgressProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  const colorClasses = {
    amber: "bg-amber-500 dark:bg-amber-400",
    emerald: "bg-emerald-500 dark:bg-emerald-400",
    blue: "bg-blue-500 dark:bg-blue-400",
    indigo: "bg-indigo-600 dark:bg-indigo-500",
    zinc: "bg-zinc-600 dark:bg-zinc-400",
    white: "bg-zinc-900 dark:bg-zinc-100",
  };

  return (
    <div
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-zinc-800", className)}
      {...props}
    >
      <div
        className={cn("h-full transition-all duration-300 rounded-full", colorClasses[color])}
        style={{ width: `${clampedValue}%` }}
      />
    </div>
  );
}
