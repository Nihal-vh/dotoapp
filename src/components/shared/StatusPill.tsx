import React from "react";
import { Badge } from "../ui/Badge";
import { cn } from "@/lib/utils";

interface StatusPillProps {
  status: string;
  className?: string;
  showDot?: boolean;
}

export function StatusPill({ status, className, showDot = true }: StatusPillProps) {
  const normalized = status.toUpperCase();

  const dotClasses: Record<string, string> = {
    ACTIVE: "bg-emerald-500",
    IN_PROGRESS: "bg-blue-500",
    COMPLETED: "bg-zinc-500 dark:bg-zinc-400",
    PAUSED: "bg-amber-500",
    ARCHIVED: "bg-zinc-400",
    NOT_STARTED: "bg-zinc-400",
    TODO: "bg-zinc-400",
    SKIPPED: "bg-zinc-400",
    CARRIED_FORWARD: "bg-amber-500",
  };

  const currentDot = dotClasses[normalized] || "bg-zinc-400";

  const renderBadge = (variant: "default" | "secondary" | "outline" | "amber" | "emerald" | "blue" | "white", label: string) => (
    <Badge variant={variant} className={cn("gap-1.5 font-sans font-medium text-[11px] py-0.5", className)}>
      {showDot && <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", currentDot)} />}
      <span>{label}</span>
    </Badge>
  );

  switch (normalized) {
    case "ACTIVE":
      return renderBadge("emerald", "Active");
    case "IN_PROGRESS":
      return renderBadge("blue", "In Progress");
    case "COMPLETED":
      return renderBadge("default", "Completed");
    case "PAUSED":
      return renderBadge("amber", "Paused");
    case "ARCHIVED":
      return renderBadge("outline", "Archived");
    case "NOT_STARTED":
    case "TODO":
      return renderBadge("secondary", "Todo");
    case "SKIPPED":
      return renderBadge("outline", "Skipped");
    case "CARRIED_FORWARD":
      return renderBadge("amber", "Carried Forward");
    default:
      return renderBadge("secondary", status);
  }
}
