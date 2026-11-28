"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatRelativeTime } from "@/lib/utils";
import { ArrowRight, Edit3 } from "lucide-react";
import { Progress } from "@/components/ui/Progress";
import { UpdateLearningModal } from "./UpdateLearningModal";
import { StatusPill } from "@/components/shared/StatusPill";

export interface LearningSummary {
  id: string;
  title: string;
  description: string | null;
  status: string;
  updatedAt: Date | string;
  currentTopic?: {
    id: string;
    title: string;
    status: string;
    activeResource?: {
      id: string;
      title: string;
      type: string;
      currentProgress: string | null;
      totalDuration: string | null;
      resumePoint: string | null;
    } | null;
  } | null;
  progressPercent: number;
  totalTopics: number;
  completedTopics: number;
}

interface LearningCardProps {
  learning: LearningSummary;
}

export function LearningCard({ learning }: LearningCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const activeResource = learning.currentTopic?.activeResource;

  return (
    <>
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 hover:border-zinc-300 shadow-2xs hover:shadow-xs transition-all dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/70 flex flex-col justify-between space-y-3.5">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/learning/${learning.id}`}
              className="font-bold text-sm text-zinc-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 transition-colors truncate"
            >
              {learning.title}
            </Link>
            <div className="flex items-center gap-1.5 shrink-0">
              <StatusPill status={learning.status} />
              <button
                onClick={() => setIsEditOpen(true)}
                className="text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200 p-1 rounded-md transition-colors cursor-pointer"
                title="Edit Roadmap"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
              <span>{learning.completedTopics}/{learning.totalTopics} topics</span>
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">{learning.progressPercent}%</span>
            </div>
            <Progress value={learning.progressPercent} />
          </div>

          {activeResource && (
            <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/80 p-2.5 border border-zinc-200/80 dark:border-zinc-800/80 space-y-0.5">
              <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider block font-semibold">
                CURRENT RESOURCE
              </span>
              <p className="text-xs text-zinc-800 dark:text-zinc-200 font-medium truncate">
                {activeResource.title}
              </p>
              {activeResource.resumePoint && (
                <p className="text-[11px] text-indigo-600 dark:text-indigo-400 truncate">
                  &rarr; {activeResource.resumePoint}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800/60 text-xs">
          <span className="text-[11px] text-zinc-400 font-mono">
            {formatRelativeTime(learning.updatedAt)}
          </span>

          <Link
            href={`/learning/${learning.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 transition-colors"
          >
            <span>Roadmap</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {isEditOpen && (
        <UpdateLearningModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          learning={learning}
        />
      )}
    </>
  );
}
