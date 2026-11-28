import React from "react";
import { formatRelativeTime } from "@/lib/utils";
import { History, Sparkles, CheckCircle, StopCircle, ArrowRight } from "lucide-react";

interface SessionData {
  id: string;
  workedOn: string;
  completed: string;
  stoppedAt: string;
  nextAction: string;
  durationMins?: number | null;
  createdAt: Date | string;
}

interface SessionHistoryListProps {
  sessions: SessionData[];
}

export function SessionHistoryList({ sessions }: SessionHistoryListProps) {
  if (sessions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-200/90 bg-white/50 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40">
        No sessions logged yet. Log your first session to track continuity.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-200">
        <History className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
        <span>Session History</span>
        <span className="text-xs font-mono text-zinc-500">({sessions.length})</span>
      </div>

      <div className="space-y-3">
        {sessions.map((session, index) => {
          const isLatest = index === 0;

          return (
            <div
              key={session.id}
              className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                isLatest
                  ? "border-indigo-200/90 bg-white shadow-xs dark:border-zinc-700 dark:bg-zinc-900/90 start-here-glow"
                  : "border-zinc-200/80 bg-white shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-950/60"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-zinc-100 dark:border-zinc-800/80">
                <div className="flex items-center gap-2">
                  {isLatest ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80 font-mono dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700">
                      <Sparkles className="h-2.5 w-2.5" />
                      LATEST SESSION
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Session #{sessions.length - index}
                    </span>
                  )}
                </div>

                <span className="text-xs text-zinc-400 font-mono">
                  {formatRelativeTime(session.createdAt)}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {session.nextAction && (
                  <div className="flex items-start gap-2 text-zinc-900 dark:text-white font-medium">
                    <ArrowRight className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-zinc-500 dark:text-zinc-400 mr-1 font-mono text-[10px] uppercase">
                        Next:
                      </strong>
                      {session.nextAction}
                    </span>
                  </div>
                )}

                {session.stoppedAt && (
                  <div className="flex items-start gap-2 text-zinc-600 dark:text-zinc-400">
                    <StopCircle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-zinc-500 dark:text-zinc-500 mr-1 font-mono text-[10px] uppercase">
                        Stopped at:
                      </strong>
                      {session.stoppedAt}
                    </span>
                  </div>
                )}

                {session.completed && (
                  <div className="flex items-start gap-2 text-zinc-600 dark:text-zinc-400">
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-zinc-500 dark:text-zinc-500 mr-1 font-mono text-[10px] uppercase">
                        Completed:
                      </strong>
                      {session.completed}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
