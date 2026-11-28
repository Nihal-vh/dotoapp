"use client";

import React from "react";
import { ActivityHeatmap, DayActivity } from "./ActivityHeatmap";
import { ProgressChart, PeriodProgressData } from "./ProgressChart";
import Link from "next/link";
import { ArrowRight, Activity, CheckCircle2, Clock, Flame } from "lucide-react";

export interface ProjectAnalytics {
  id: string;
  name: string;
  sessionsCount: number;
  totalDurationMins: number;
  completedTasksCount: number;
  lastWorked: Date | string | null;
}

export interface RecentSessionData {
  id: string;
  projectId: string;
  projectName: string;
  workedOn: string;
  stoppedAt: string;
  nextAction: string;
  durationMins: number | null;
  createdAt: Date | string;
}

interface AnalyticsPageViewProps {
  days: DayActivity[];
  totalActions: number;
  currentStreak: number;
  longestStreak: number;
  totalSessions: number;
  totalTasksCompleted: number;
  totalDurationMinutes: number;
  weeklyData: PeriodProgressData[];
  monthlyData: PeriodProgressData[];
  projects: ProjectAnalytics[];
  recentSessions: RecentSessionData[];
}

export function AnalyticsPageView({
  days,
  totalActions,
  currentStreak,
  longestStreak,
  totalSessions,
  totalTasksCompleted,
  totalDurationMinutes,
  weeklyData,
  monthlyData,
  projects,
  recentSessions,
}: AnalyticsPageViewProps) {
  const hours = Math.floor(totalDurationMinutes / 60);
  const minutes = totalDurationMinutes % 60;
  const timeFormatted =
    hours > 0 ? `${hours}h ${minutes > 0 ? `${minutes}m` : ""}` : `${minutes}m`;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Analytics</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          Continuity metrics, velocity trends, and activity heatmap.
        </p>
      </div>

      {/* 4 Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 space-y-1.5 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900/40">
          <div className="flex items-center gap-1.5 text-zinc-500">
            <Activity className="h-3.5 w-3.5 text-indigo-500" />
            <span className="text-[11px] font-mono uppercase tracking-wider block font-semibold">
              Sessions Logged
            </span>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">{totalSessions}</p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 space-y-1.5 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900/40">
          <div className="flex items-center gap-1.5 text-zinc-500">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            <span className="text-[11px] font-mono uppercase tracking-wider block font-semibold">
              Tasks Done
            </span>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">{totalTasksCompleted}</p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 space-y-1.5 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900/40">
          <div className="flex items-center gap-1.5 text-zinc-500">
            <Clock className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-[11px] font-mono uppercase tracking-wider block font-semibold">
              Focus Time
            </span>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
            {totalDurationMinutes > 0 ? timeFormatted : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 space-y-1.5 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900/40">
          <div className="flex items-center gap-1.5 text-zinc-500">
            <Flame className="h-3.5 w-3.5 text-rose-500" />
            <span className="text-[11px] font-mono uppercase tracking-wider block font-semibold">
              Active Streak
            </span>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
            {currentStreak} {currentStreak === 1 ? "day" : "days"}
          </p>
        </div>
      </div>

      {/* Weekly & Monthly Progress Chart */}
      <ProgressChart weeklyData={weeklyData} monthlyData={monthlyData} />

      {/* Contribution Heatmap */}
      <ActivityHeatmap
        days={days}
        totalActions={totalActions}
        currentStreak={currentStreak}
        longestStreak={longestStreak}
      />

      {/* 2-Column Split: Projects Summary + Recent Session Log */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Project Breakdown */}
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-3.5 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900/40">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
            Project Continuity
          </h2>

          {projects.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4 text-center">No projects yet.</p>
          ) : (
            <div className="space-y-2">
              {projects.map((proj) => (
                <Link
                  key={proj.id}
                  href={`/projects/${proj.id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100/80 border border-zinc-200/60 dark:bg-zinc-900/50 dark:hover:bg-zinc-900 dark:border-zinc-800 transition-colors group"
                >
                  <div className="space-y-0.5 truncate">
                    <span className="font-semibold text-xs text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate block">
                      {proj.name}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {proj.sessionsCount} {proj.sessionsCount === 1 ? "session" : "sessions"} · {proj.completedTasksCount} tasks
                    </span>
                  </div>

                  <ArrowRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors shrink-0 ml-2" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Sessions */}
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-3.5 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900/40">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
            Recent Work Sessions
          </h2>

          {recentSessions.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4 text-center">No logged sessions yet.</p>
          ) : (
            <div className="space-y-2">
              {recentSessions.map((session) => (
                <div
                  key={session.id}
                  className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/60 dark:bg-zinc-900/50 dark:border-zinc-800 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-zinc-900 dark:text-white truncate">
                      {session.projectName}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">
                      {new Date(session.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>

                  {session.nextAction && (
                    <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                      Next: {session.nextAction}
                    </div>
                  )}

                  {session.stoppedAt && (
                    <p className="text-zinc-500 text-[11px] line-clamp-1">
                      Stopped at: {session.stoppedAt}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
