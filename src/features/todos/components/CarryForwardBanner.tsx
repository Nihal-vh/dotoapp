"use client";

import React, { useState, useTransition } from "react";
import { ArrowRight, AlertCircle } from "lucide-react";
import { carryForwardTodosAction, skipTodosAction } from "../actions";
import { Button } from "@/components/ui/Button";

interface OverdueTodoData {
  id: string;
  title: string;
  date: string;
}

interface CarryForwardBannerProps {
  overdueTodos: OverdueTodoData[];
}

export function CarryForwardBanner({ overdueTodos }: CarryForwardBannerProps) {
  const [isPending, startTransition] = useTransition();
  const [isDismissed, setIsDismissed] = useState(false);

  if (overdueTodos.length === 0 || isDismissed) return null;

  const handleCarryForwardAll = () => {
    startTransition(async () => {
      const ids = overdueTodos.map((t) => t.id);
      await carryForwardTodosAction(ids);
    });
  };

  const handleSkipAll = () => {
    setIsDismissed(true);
    startTransition(async () => {
      const ids = overdueTodos.map((t) => t.id);
      await skipTodosAction(ids);
    });
  };

  return (
    <div className="rounded-2xl border border-amber-200/90 bg-amber-50/80 p-4 text-xs flex items-center justify-between gap-3 shadow-2xs dark:border-amber-500/20 dark:bg-amber-500/10 transition-colors">
      <div className="flex items-center gap-2.5 min-w-0">
        <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <p className="text-amber-900 dark:text-amber-200 font-medium truncate">
          {overdueTodos.length} unfinished {overdueTodos.length === 1 ? "task" : "tasks"} from earlier days.
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleSkipAll}
          disabled={isPending}
          className="text-amber-800/80 hover:text-amber-950 dark:text-amber-400/80 dark:hover:text-amber-200 text-xs px-2 py-1 transition-colors cursor-pointer"
        >
          Dismiss
        </button>
        <Button
          onClick={handleCarryForwardAll}
          disabled={isPending}
          size="sm"
          variant="default"
          className="h-7 text-xs gap-1"
        >
          <span>Move to Today</span>
          <ArrowRight className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}
