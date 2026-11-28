import React from "react";
import Link from "next/link";
import { formatRelativeTime } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { StatusPill } from "@/components/shared/StatusPill";

export interface ProjectSummary {
  id: string;
  name: string;
  description: string | null;
  status: string;
  startHere: string | null;
  lastWorked: Date | string | null;
  currentMilestone?: {
    id: string;
    name: string;
    status: string;
  } | null;
  tasksCount?: {
    total: number;
    completed: number;
  };
}

interface ProjectCardProps {
  project: ProjectSummary;
  onOpenSessionModal?: (projectId: string, projectName: string) => void;
}

export function ProjectCard({ project, onOpenSessionModal }: ProjectCardProps) {
  return (
    <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 hover:border-zinc-300 shadow-2xs hover:shadow-xs transition-all dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/70 flex flex-col justify-between space-y-3.5">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/projects/${project.id}`}
            className="font-bold text-sm text-zinc-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 transition-colors truncate"
          >
            {project.name}
          </Link>
          <StatusPill status={project.status} />
        </div>

        {project.startHere ? (
          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/80 p-2.5 border border-zinc-200/80 dark:border-zinc-800/80 space-y-0.5">
            <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block font-semibold">
              NEXT ACTION
            </span>
            <p className="text-xs text-zinc-800 dark:text-zinc-200 font-medium line-clamp-2 leading-relaxed">
              {project.startHere}
            </p>
          </div>
        ) : (
          <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
            {project.description || "No next action set."}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800/60 text-xs">
        <span className="text-[11px] text-zinc-400 font-mono">
          {formatRelativeTime(project.lastWorked)}
        </span>

        <div className="flex items-center gap-2">
          {onOpenSessionModal && (
            <button
              onClick={() => onOpenSessionModal(project.id, project.name)}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
            >
              Log Session
            </button>
          )}
          <Link
            href={`/projects/${project.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 transition-colors"
          >
            <span>Open</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
