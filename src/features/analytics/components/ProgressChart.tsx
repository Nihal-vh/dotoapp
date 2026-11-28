"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

export interface PeriodProgressData {
  label: string;
  shortLabel: string;
  totalActions: number;
  sessions: number;
  todos: number;
  isCurrent?: boolean;
}

interface ProgressChartProps {
  weeklyData: PeriodProgressData[];
  monthlyData: PeriodProgressData[];
}

export function ProgressChart({ weeklyData, monthlyData }: ProgressChartProps) {
  const [viewMode, setViewMode] = useState<"WEEKLY" | "MONTHLY">("WEEKLY");
  const [hoveredItem, setHoveredItem] = useState<PeriodProgressData | null>(null);

  const activeData = viewMode === "WEEKLY" ? weeklyData : monthlyData;
  const maxActions = Math.max(...activeData.map((d) => d.totalActions), 5);

  const totalPeriodActions = activeData.reduce((sum, d) => sum + d.totalActions, 0);
  const averageActions =
    activeData.length > 0
      ? Math.round((totalPeriodActions / activeData.length) * 10) / 10
      : 0;

  return (
    <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-4 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900/30">
      {/* Header & Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
            Activity Trends & Velocity
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {viewMode === "WEEKLY"
              ? `Past ${weeklyData.length} weeks (avg. ${averageActions} actions/week)`
              : `Past ${monthlyData.length} months (avg. ${averageActions} actions/month)`}
          </p>
        </div>

        {/* Weekly / Monthly Toggle */}
        <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 self-start sm:self-auto text-xs">
          <button
            type="button"
            onClick={() => {
              setViewMode("WEEKLY");
              setHoveredItem(null);
            }}
            className={cn(
              "px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer",
              viewMode === "WEEKLY"
                ? "bg-white text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-white"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
            )}
          >
            Weekly
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode("MONTHLY");
              setHoveredItem(null);
            }}
            className={cn(
              "px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer",
              viewMode === "MONTHLY"
                ? "bg-white text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-white"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
            )}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* Bar Chart Container */}
      <div className="space-y-2">
        <div className="flex items-end gap-2 h-44 pt-6 px-1">
          {activeData.map((item, idx) => {
            const heightPercent =
              maxActions > 0 ? Math.round((item.totalActions / maxActions) * 100) : 0;
            const isHovered = hoveredItem?.label === item.label;

            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredItem(item)}
                onMouseLeave={() => setHoveredItem(null)}
                className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
              >
                {/* Bar */}
                <div className="w-full flex justify-center">
                  <div
                    style={{ height: `${Math.max(heightPercent, 4)}%` }}
                    className={cn(
                      "w-full max-w-[28px] rounded-t-md transition-all duration-200",
                      isHovered
                        ? "bg-indigo-600 dark:bg-white"
                        : item.isCurrent
                        ? "bg-zinc-700 dark:bg-zinc-300"
                        : "bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                    )}
                  />
                </div>

                {/* X-axis Label */}
                <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 mt-2 truncate w-full text-center">
                  {item.shortLabel}
                </span>
              </div>
            );
          })}
        </div>

        {/* Hover detail caption */}
        <div className="h-5 text-center text-xs font-mono text-zinc-600 dark:text-zinc-400 pt-1 border-t border-zinc-100 dark:border-zinc-800/60">
          {hoveredItem ? (
            <span>
              <strong className="text-zinc-900 dark:text-white">{hoveredItem.label}:</strong> {hoveredItem.totalActions}{" "}
              total actions ({hoveredItem.sessions} sessions, {hoveredItem.todos} tasks)
            </span>
          ) : (
            <span className="text-zinc-400">Hover over any bar to view breakdown</span>
          )}
        </div>
      </div>
    </div>
  );
}
