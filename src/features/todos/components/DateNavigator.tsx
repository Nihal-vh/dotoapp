"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTodayDateString, getTomorrowDateString, getOffsetDateString, formatDisplayDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface DateNavigatorProps {
  currentDate: string;
  onSelectDate: (date: string) => void;
}

export function DateNavigator({ currentDate, onSelectDate }: DateNavigatorProps) {
  const today = getTodayDateString();
  const tomorrow = getTomorrowDateString();
  const yesterday = getOffsetDateString(-1);

  const handlePrevDay = () => {
    const [y, m, d] = currentDate.split("-").map(Number);
    const dateObj = new Date(y, m - 1, d);
    dateObj.setDate(dateObj.getDate() - 1);
    onSelectDate(dateObj.toISOString().split("T")[0]);
  };

  const handleNextDay = () => {
    const [y, m, d] = currentDate.split("-").map(Number);
    const dateObj = new Date(y, m - 1, d);
    dateObj.setDate(dateObj.getDate() + 1);
    onSelectDate(dateObj.toISOString().split("T")[0]);
  };

  return (
    <div className="flex items-center justify-between gap-2 py-1">
      {/* Quick Filter Buttons */}
      <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 text-xs">
        {[
          { label: "Yesterday", date: yesterday },
          { label: "Today", date: today },
          { label: "Tomorrow", date: tomorrow },
        ].map((item) => {
          const isSelected = currentDate === item.date;
          return (
            <button
              key={item.label}
              onClick={() => onSelectDate(item.date)}
              className={cn(
                "px-3 py-1 rounded-lg font-medium transition-all cursor-pointer",
                isSelected
                  ? "bg-white text-zinc-900 shadow-2xs font-semibold dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Date Switcher */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={handlePrevDay}
          className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer border border-transparent hover:border-zinc-200/80 dark:hover:border-zinc-800"
          title="Previous Day"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span className="text-xs text-zinc-700 dark:text-zinc-300 font-medium px-1.5 font-mono">
          {formatDisplayDate(currentDate)}
        </span>

        <button
          onClick={handleNextDay}
          className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer border border-transparent hover:border-zinc-200/80 dark:hover:border-zinc-800"
          title="Next Day"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
