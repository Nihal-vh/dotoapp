"use client";

import React, { useState } from "react";
import { formatRelativeTime } from "@/lib/utils";
import { Progress } from "@/components/ui/Progress";
import { UpdateReadingModal } from "./UpdateReadingModal";
import { StatusPill } from "@/components/shared/StatusPill";
import { Edit3 } from "lucide-react";

export interface ReadingItemData {
  id: string;
  title: string;
  author: string | null;
  type: string;
  url: string | null;
  status: string;
  totalPages: number | null;
  currentPage: number | null;
  currentChapter: string | null;
  resumePoint: string | null;
  progressNotes: string | null;
  lastRead: Date | string | null;
}

interface ReadingCardProps {
  reading: ReadingItemData;
}

export function ReadingCard({ reading }: ReadingCardProps) {
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);

  const currentPage = reading.currentPage || 0;
  const totalPages = reading.totalPages || 0;
  const progressPercent =
    totalPages > 0 ? Math.min(100, Math.round((currentPage / totalPages) * 100)) : 0;

  return (
    <>
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 hover:border-zinc-300 shadow-2xs hover:shadow-xs transition-all dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/70 flex flex-col justify-between space-y-3.5">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-sm text-zinc-900 dark:text-white truncate">
              {reading.title}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <StatusPill status={reading.status} />
              <button
                onClick={() => setIsUpdateOpen(true)}
                className="text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200 p-1 rounded-md transition-colors cursor-pointer"
                title="Update Progress"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {totalPages > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                <span>Page {currentPage}/{totalPages}</span>
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">{progressPercent}%</span>
              </div>
              <Progress value={progressPercent} color="emerald" />
            </div>
          )}

          {reading.resumePoint ? (
            <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/80 p-2.5 border border-zinc-200/80 dark:border-zinc-800/80 space-y-0.5">
              <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider block font-semibold">
                NEXT TARGET
              </span>
              <p className="text-xs text-zinc-800 dark:text-zinc-200 font-medium line-clamp-2 leading-relaxed">
                {reading.resumePoint}
              </p>
            </div>
          ) : (
            <p className="text-xs text-zinc-500 line-clamp-1">
              {reading.currentChapter || (reading.author ? `by ${reading.author}` : "No next target.")}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800/60 text-xs">
          <span className="text-[11px] text-zinc-400 font-mono">
            {formatRelativeTime(reading.lastRead)}
          </span>

          <button
            onClick={() => setIsUpdateOpen(true)}
            className="text-xs font-semibold text-zinc-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 transition-colors cursor-pointer"
          >
            Update &rarr;
          </button>
        </div>
      </div>

      {isUpdateOpen && (
        <UpdateReadingModal
          isOpen={isUpdateOpen}
          onClose={() => setIsUpdateOpen(false)}
          reading={reading}
        />
      )}
    </>
  );
}
