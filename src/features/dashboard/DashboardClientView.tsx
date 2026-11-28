"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  BookOpen,
  GraduationCap,
  ArrowRight,
  Plus,
  Compass,
} from "lucide-react";
import { TodoItem, TodoItemData } from "../todos/components/TodoItem";
import { CreateTodoInline } from "../todos/components/CreateTodoInline";
import { EndSessionModal } from "../projects/components/EndSessionModal";
import { CarryForwardBanner } from "../todos/components/CarryForwardBanner";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export interface DashboardClientProps {
  todayDate: string;
  tomorrowDate: string;
  overdueTodos: { id: string; title: string; date: string }[];
  todayTodos: TodoItemData[];
  tomorrowTodos: TodoItemData[];
  activeProjects: {
    id: string;
    name: string;
    description: string | null;
    status: string;
    startHere: string | null;
    lastWorked: Date | string | null;
    lastSession?: {
      stoppedAt: string;
      nextAction: string;
      createdAt: Date | string;
    } | null;
  }[];
  activeLearning?: {
    id: string;
    title: string;
    currentTopicTitle: string;
    resourceTitle: string;
    resourceType: string;
    currentProgress: string | null;
    totalDuration: string | null;
    resumePoint: string | null;
  } | null;
  activeReading?: {
    id: string;
    title: string;
    currentChapter: string | null;
    currentPage: number | null;
    totalPages: number | null;
    resumePoint: string | null;
  } | null;
}

export function DashboardClientView({
  todayDate,
  tomorrowDate,
  overdueTodos,
  todayTodos,
  tomorrowTodos,
  activeProjects,
  activeLearning,
  activeReading,
}: DashboardClientProps) {
  const [activeTab, setActiveTab] = useState<"TODAY" | "TOMORROW">("TODAY");
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    activeProjects[0]?.id || ""
  );

  const [sessionModalState, setSessionModalState] = useState<{
    isOpen: boolean;
    projectId: string;
    projectName: string;
    startHere?: string | null;
  }>({
    isOpen: false,
    projectId: "",
    projectName: "",
  });

  const selectedProject =
    activeProjects.find((p) => p.id === selectedProjectId) || activeProjects[0];

  const displayedTodos = activeTab === "TODAY" ? todayTodos : tomorrowTodos;
  const currentDisplayedDate = activeTab === "TODAY" ? todayDate : tomorrowDate;

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      {/* Overdue alert if any */}
      <CarryForwardBanner overdueTodos={overdueTodos} />

      {/* ======================================================== */}
      {/* 1. CURRENT FOCUS CARD (Modern SaaS Hero Surface)          */}
      {/* ======================================================== */}
      {selectedProject ? (
        <section className="rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-4 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:backdrop-blur-sm transition-all">
          {/* Project Switcher Chips */}
          <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {activeProjects.map((p) => {
                const isSelected = p.id === selectedProject.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProjectId(p.id)}
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer",
                      isSelected
                        ? "bg-zinc-900 text-white shadow-2xs font-semibold dark:bg-zinc-100 dark:text-zinc-950"
                        : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80 hover:text-zinc-900 dark:bg-zinc-800/60 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                    )}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>

            <Link
              href={`/projects/${selectedProject.id}`}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors shrink-0 flex items-center gap-1 font-medium"
            >
              <span>Project view</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Next Action in large, calm typography */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono font-semibold uppercase tracking-wider">
                Immediate Next Action
              </span>
            </div>

            <p className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100 leading-snug tracking-tight">
              {selectedProject.startHere || "Click below to set your next action."}
            </p>

            {(selectedProject.lastSession?.stoppedAt || selectedProject.description) && (
              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/60 dark:border-zinc-800/60 p-3 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <span className="font-semibold text-zinc-500 mr-1.5 uppercase font-mono text-[10px]">
                  Previously:
                </span>
                {selectedProject.lastSession?.stoppedAt || selectedProject.description}
              </div>
            )}
          </div>

          {/* Single primary button */}
          <div className="pt-2">
            <Button
              onClick={() =>
                setSessionModalState({
                  isOpen: true,
                  projectId: selectedProject.id,
                  projectName: selectedProject.name,
                  startHere: selectedProject.startHere,
                })
              }
              size="lg"
              className="w-full text-xs sm:text-sm font-semibold gap-2"
            >
              <Sparkles className="h-4 w-4" />
              <span>Log Session & Set Next Action</span>
            </Button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-zinc-200 bg-white/60 p-8 text-center space-y-3 dark:border-zinc-800 dark:bg-zinc-900/30">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 mx-auto">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">No active projects yet</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Create a project to start tracking milestones and preserve context.
            </p>
          </div>
          <Link href="/projects" className="inline-block pt-1">
            <Button size="sm" variant="default" className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              <span>Create Project</span>
            </Button>
          </Link>
        </section>
      )}

      {/* ======================================================== */}
      {/* 2. TODAY'S TASKS (Minimal Modern Checklist)              */}
      {/* ======================================================== */}
      <section className="space-y-3.5">
        {/* Simple Tabs: Today / Tomorrow */}
        <div className="flex items-center justify-between pt-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 text-xs">
            <button
              onClick={() => setActiveTab("TODAY")}
              className={cn(
                "px-3 py-1 rounded-lg font-medium transition-all cursor-pointer",
                activeTab === "TODAY"
                  ? "bg-white text-zinc-900 shadow-2xs font-semibold dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              )}
            >
              Today ({todayTodos.filter((t) => t.status !== "COMPLETED").length})
            </button>
            <button
              onClick={() => setActiveTab("TOMORROW")}
              className={cn(
                "px-3 py-1 rounded-lg font-medium transition-all cursor-pointer",
                activeTab === "TOMORROW"
                  ? "bg-white text-zinc-900 shadow-2xs font-semibold dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              )}
            >
              Tomorrow ({tomorrowTodos.length})
            </button>
          </div>

          <Link
            href="/todos/plan-tomorrow"
            className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors flex items-center gap-1"
          >
            <span>Plan Tomorrow</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* Quick Task Input */}
        <CreateTodoInline date={currentDisplayedDate} />

        {/* Task List */}
        {displayedTodos.length === 0 ? (
          <div className="py-8 rounded-xl border border-dashed border-zinc-200 bg-white/40 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/20 dark:text-zinc-500">
            No tasks scheduled for {activeTab === "TODAY" ? "today" : "tomorrow"}.
          </div>
        ) : (
          <div className="space-y-2 pt-1">
            {displayedTodos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </div>
        )}
      </section>

      {/* ======================================================== */}
      {/* 3. CONTINUITY SHELF (Clean Modern Bookmarks)              */}
      {/* ======================================================== */}
      {(activeLearning || activeReading) && (
        <section className="pt-6 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono uppercase tracking-wider font-semibold">
              Learning & Reading Continuity
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeLearning && (
              <Link
                href={`/learning/${activeLearning.id}`}
                className="flex items-start justify-between p-3.5 rounded-xl bg-white border border-zinc-200/90 shadow-2xs hover:border-zinc-300 transition-all dark:bg-zinc-900/40 dark:border-zinc-800/80 dark:hover:border-zinc-700 group text-xs"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 border border-indigo-200/60 text-indigo-600 dark:bg-indigo-500/10 dark:border-indigo-500/20 dark:text-indigo-400 mt-0.5">
                    <GraduationCap className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors block truncate">
                      {activeLearning.title}
                    </span>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {activeLearning.currentTopicTitle}
                    </p>
                    {activeLearning.resumePoint && (
                      <p className="text-[10px] text-indigo-700 dark:text-indigo-400 font-mono truncate pt-0.5">
                        &rarr; {activeLearning.resumePoint}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            )}

            {activeReading && (
              <Link
                href="/readings"
                className="flex items-start justify-between p-3.5 rounded-xl bg-white border border-zinc-200/90 shadow-2xs hover:border-zinc-300 transition-all dark:bg-zinc-900/40 dark:border-zinc-800/80 dark:hover:border-zinc-700 group text-xs"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-200/60 text-emerald-600 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400 mt-0.5">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors block truncate">
                      {activeReading.title}
                    </span>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {activeReading.currentChapter || "Reading in progress"}
                    </p>
                    {activeReading.currentPage && (
                      <p className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono truncate pt-0.5">
                        Page {activeReading.currentPage}
                        {activeReading.totalPages ? ` / ${activeReading.totalPages}` : ""}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            )}
          </div>
        </section>
      )}

      {/* End / Log Session Modal */}
      {sessionModalState.isOpen && (
        <EndSessionModal
          isOpen={sessionModalState.isOpen}
          onClose={() =>
            setSessionModalState({
              isOpen: false,
              projectId: "",
              projectName: "",
            })
          }
          projectId={sessionModalState.projectId}
          projectName={sessionModalState.projectName}
          currentStartHere={sessionModalState.startHere}
        />
      )}
    </div>
  );
}
