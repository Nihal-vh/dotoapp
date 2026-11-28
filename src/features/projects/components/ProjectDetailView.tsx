"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2, Edit3, Sparkles } from "lucide-react";
import { MilestoneList } from "./MilestoneList";
import { SessionHistoryList } from "./SessionHistoryList";
import { EndSessionModal } from "./EndSessionModal";
import { UpdateProjectModal } from "./UpdateProjectModal";
import { formatRelativeTime } from "@/lib/utils";
import { updateProjectStatusAction, deleteProjectAction } from "../actions";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

interface ProjectDetailViewProps {
  project: {
    id: string;
    name: string;
    description: string | null;
    status: string;
    startHere: string | null;
    lastWorked: Date | string | null;
    createdAt: Date | string;
    milestones: {
      id: string;
      name: string;
      description: string | null;
      status: string;
      position: number;
      tasks: {
        id: string;
        title: string;
        description: string | null;
        status: string;
        priority: string;
        dueDate?: Date | string | null;
      }[];
    }[];
    sessions: {
      id: string;
      workedOn: string;
      completed: string;
      stoppedAt: string;
      nextAction: string;
      durationMins?: number | null;
      createdAt: Date | string;
    }[];
  };
}

export function ProjectDetailView({ project }: ProjectDetailViewProps) {
  const router = useRouter();
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${project.name}"?`)) return;
    setIsDeleting(true);
    await deleteProjectAction(project.id);
    router.push("/projects");
  };

  const handleStatusChange = async (newStatus: string) => {
    await updateProjectStatusAction(project.id, newStatus);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Projects</span>
        </Link>

        <div className="flex items-center gap-2">
          <select
            value={project.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-800 shadow-2xs focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 cursor-pointer"
          >
            <option value="ACTIVE">Active</option>
            <option value="PAUSED">Paused</option>
            <option value="COMPLETED">Completed</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditModalOpen(true)}
            className="h-8 text-xs gap-1.5"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit</span>
          </Button>

          <Button
            variant="default"
            size="sm"
            onClick={() => setIsSessionModalOpen(true)}
            className="h-8 text-xs font-semibold gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Log Session</span>
          </Button>

          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="h-8 w-8 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-600 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:text-red-400 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            title="Delete project"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Project Card */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-6 space-y-3.5 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900/40">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">{project.name}</h1>
          <span className="text-xs font-mono text-zinc-400">
            {formatRelativeTime(project.lastWorked)}
          </span>
        </div>

        {project.description && (
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {project.description}
          </p>
        )}

        {project.startHere && (
          <div className="pt-2">
            <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-3.5 text-xs dark:border-zinc-700 dark:bg-zinc-900/80 space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-indigo-700 dark:text-zinc-400 block">
                START HERE / NEXT ACTION
              </span>
              <p className="text-sm font-semibold text-zinc-900 dark:text-white leading-snug">
                {project.startHere}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Milestones & Tasks */}
      <div className="space-y-6">
        <MilestoneList projectId={project.id} milestones={project.milestones} />
        <SessionHistoryList sessions={project.sessions} />
      </div>

      {/* Modals */}
      {isEditModalOpen && (
        <UpdateProjectModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          project={project}
        />
      )}

      {sessionModalStateIsOpen(isSessionModalOpen) && (
        <EndSessionModal
          isOpen={isSessionModalOpen}
          onClose={() => setIsSessionModalOpen(false)}
          projectId={project.id}
          projectName={project.name}
        />
      )}
    </div>
  );
}

function sessionModalStateIsOpen(open: boolean) {
  return open;
}
