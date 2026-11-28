"use client";

import React, { useState } from "react";
import { formatDisplayDate } from "@/lib/utils";

export interface DayActivity {
  date: string; // YYYY-MM-DD
  count: number;
  sessions: number;
  todos: number;
}

interface ActivityHeatmapProps {
  days: DayActivity[];
  totalActions: number;
  currentStreak: number;
  longestStreak: number;
}

export function ActivityHeatmap({
  days,
  totalActions,
  currentStreak,
  longestStreak,
}: ActivityHeatmapProps) {
  const [hoveredDay, setHoveredDay] = useState<DayActivity | null>(null);

  // Group days into weeks of 7 days (Sun -> Sat)
  const weeks: DayActivity[][] = [];
  let currentWeek: DayActivity[] = [];

  days.forEach((day, index) => {
    currentWeek.push(day);
    if (currentWeek.length === 7 || index === days.length - 1) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  const getIntensityClass = (count: number) => {
    if (count === 0)
      return "bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/40";
    if (count <= 2)
      return "bg-emerald-200 border border-emerald-300 dark:bg-emerald-950/80 dark:border-emerald-800/60";
    if (count <= 4)
      return "bg-emerald-400 border border-emerald-500 dark:bg-emerald-800/80 dark:border-emerald-700";
    if (count <= 7)
      return "bg-emerald-500 border border-emerald-600 dark:bg-emerald-600 dark:border-emerald-500";
    return "bg-emerald-600 border border-emerald-700 dark:bg-emerald-400 dark:border-emerald-300 shadow-2xs";
  };

  return (
    <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-4 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900/30">
      {/* Header with Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
            Activity & Continuity Graph
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {totalActions} actions logged over the past year
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div>
            <span className="text-zinc-400 dark:text-zinc-500 mr-1">Streak:</span>
            <span className="font-bold text-zinc-900 dark:text-white">
              {currentStreak} {currentStreak === 1 ? "day" : "days"}
            </span>
          </div>
          <div>
            <span className="text-zinc-400 dark:text-zinc-500 mr-1">Longest:</span>
            <span className="font-bold text-zinc-700 dark:text-zinc-300">
              {longestStreak} {longestStreak === 1 ? "day" : "days"}
            </span>
          </div>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="inline-flex gap-1 min-w-full">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1">
              {week.map((day) => (
                <div
                  key={day.date}
                  onMouseEnter={() => setHoveredDay(day)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className={`h-3 w-3 rounded-xs transition-colors cursor-pointer ${getIntensityClass(
                    day.count
                  )}`}
                  title={`${formatDisplayDate(day.date)}: ${day.count} actions (${day.sessions} sessions, ${day.todos} tasks)`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Tooltip & Legend */}
      <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 pt-1 border-t border-zinc-100 dark:border-zinc-800/60">
        <div>
          {hoveredDay ? (
            <span className="font-mono text-zinc-800 dark:text-zinc-200">
              {formatDisplayDate(hoveredDay.date)}:{" "}
              <strong className="text-zinc-900 dark:text-white">{hoveredDay.count}</strong> actions (
              {hoveredDay.sessions} sessions, {hoveredDay.todos} tasks)
            </span>
          ) : (
            <span>Hover a square for day details</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <span>Less</span>
          <div className="h-2.5 w-2.5 rounded-xs bg-zinc-100 border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800" />
          <div className="h-2.5 w-2.5 rounded-xs bg-emerald-200 dark:bg-emerald-950" />
          <div className="h-2.5 w-2.5 rounded-xs bg-emerald-400 dark:bg-emerald-800" />
          <div className="h-2.5 w-2.5 rounded-xs bg-emerald-500 dark:bg-emerald-600" />
          <div className="h-2.5 w-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-400" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
