"use client";

import React, { useState } from "react";
import {
  CalendarCheck,
  FolderKanban,
  GraduationCap,
  BookOpen,
  Plus,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createTodoAction } from "../actions";
import { TodoItem, TodoItemData } from "./TodoItem";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface QuickSourceProject {
  id: string;
  name: string;
  startHere?: string | null;
  tasks: { id: string; title: string; milestoneName: string }[];
}

interface QuickSourceLearning {
  id: string;
  title: string;
  currentTopicTitle?: string;
  resources: { id: string; title: string; resumePoint?: string | null }[];
}

interface QuickSourceReading {
  id: string;
  title: string;
  resumePoint?: string | null;
  currentChapter?: string | null;
}

interface PlanTomorrowWizardProps {
  tomorrowDate: string;
  existingTomorrowTodos: TodoItemData[];
  projects: QuickSourceProject[];
  learnings: QuickSourceLearning[];
  readings: QuickSourceReading[];
}

export function PlanTomorrowWizard({
  tomorrowDate,
  existingTomorrowTodos,
  projects,
  learnings,
  readings,
}: PlanTomorrowWizardProps) {
  const [customTitle, setCustomTitle] = useState("");
  const [customPriority, setCustomPriority] = useState("MEDIUM");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addedItemIds, setAddedItemIds] = useState<Record<string, boolean>>({});

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    setIsSubmitting(true);
    try {
      await createTodoAction({
        title: customTitle.trim(),
        date: tomorrowDate,
        priority: customPriority,
      });
      setCustomTitle("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddProjectTask = async (proj: QuickSourceProject, task: { id: string; title: string }) => {
    setAddedItemIds((prev) => ({ ...prev, [`task-${task.id}`]: true }));
    await createTodoAction({
      title: task.title,
      date: tomorrowDate,
      priority: "HIGH",
      projectId: proj.id,
      projectTaskId: task.id,
    });
  };

  const handleAddProjectStartHere = async (proj: QuickSourceProject) => {
    if (!proj.startHere) return;
    setAddedItemIds((prev) => ({ ...prev, [`proj-${proj.id}`]: true }));
    await createTodoAction({
      title: `${proj.name}: ${proj.startHere}`,
      date: tomorrowDate,
      priority: "HIGH",
      projectId: proj.id,
    });
  };

  const handleAddLearningResource = async (
    learning: QuickSourceLearning,
    res: { id: string; title: string; resumePoint?: string | null }
  ) => {
    setAddedItemIds((prev) => ({ ...prev, [`res-${res.id}`]: true }));
    await createTodoAction({
      title: `Continue ${learning.title}: ${res.title}`,
      description: res.resumePoint || undefined,
      date: tomorrowDate,
      priority: "MEDIUM",
      learningItemId: learning.id,
      resourceId: res.id,
    });
  };

  const handleAddReading = async (reading: QuickSourceReading) => {
    setAddedItemIds((prev) => ({ ...prev, [`read-${reading.id}`]: true }));
    await createTodoAction({
      title: reading.resumePoint
        ? `${reading.title}: ${reading.resumePoint}`
        : `Read ${reading.title}`,
      description: reading.currentChapter ? `Chapter: ${reading.currentChapter}` : undefined,
      date: tomorrowDate,
      priority: "MEDIUM",
      readingItemId: reading.id,
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Wizard Header */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 dark:text-zinc-400 font-mono text-xs font-bold uppercase tracking-wider mb-1">
              <CalendarCheck className="h-4 w-4" />
              <span>Evening Planning Routine</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Plan Tomorrow ({tomorrowDate})
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-xl leading-relaxed">
              Line up your exact next actions from your active projects, learning roadmaps, and reading lists so you wake up ready to execute with zero friction.
            </p>
          </div>

          <Link href="/">
            <Button variant="secondary" size="sm" className="text-xs">
              <span>Back to Dashboard</span>
              <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Quick-Add Drawers from Modules (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Quick Custom Task Form */}
          <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-3.5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950">
            <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-200 flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5 text-zinc-400" />
              <span>Add Custom Standalone Task</span>
            </h3>
            <form onSubmit={handleAddCustom} className="space-y-2">
              <Input
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. Call client / verify staging deploy..."
                className="text-xs h-9"
              />
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="inline-flex items-center p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-xs">
                  {["LOW", "MEDIUM", "HIGH"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setCustomPriority(p)}
                      className={cn(
                        "px-2.5 py-0.5 rounded-md text-[10px] font-mono font-medium transition-colors cursor-pointer",
                        customPriority === p
                          ? "bg-white text-zinc-900 font-bold shadow-2xs dark:bg-zinc-800 dark:text-white"
                          : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <Button
                  type="submit"
                  size="sm"
                  variant="default"
                  isLoading={isSubmitting}
                  className="text-xs h-8"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add for Tomorrow
                </Button>
              </div>
            </form>
          </div>

          {/* Quick Add from Projects */}
          <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-3.5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950/80">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-200">
              <FolderKanban className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>From Active Projects</span>
            </div>

            {projects.length === 0 ? (
              <p className="text-xs text-zinc-500">No active projects available.</p>
            ) : (
              <div className="space-y-3">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3.5 space-y-2 dark:border-zinc-800 dark:bg-zinc-900/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-200 truncate">
                        {proj.name}
                      </span>
                      {proj.startHere && (
                        <button
                          onClick={() => handleAddProjectStartHere(proj)}
                          disabled={addedItemIds[`proj-${proj.id}`]}
                          className="flex items-center gap-1 text-[11px] font-medium text-zinc-700 hover:text-zinc-900 bg-white hover:bg-zinc-100 px-2 py-0.5 rounded-md border border-zinc-200 dark:text-zinc-200 dark:hover:text-white dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:border-zinc-700 disabled:opacity-50 transition-colors shadow-2xs cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3 text-indigo-500" />
                          <span>
                            {addedItemIds[`proj-${proj.id}`] ? "Added" : "+ Add START HERE"}
                          </span>
                        </button>
                      )}
                    </div>

                    {proj.tasks.length > 0 && (
                      <div className="space-y-1 pt-1.5 border-t border-zinc-200/60 dark:border-zinc-800/60">
                        {proj.tasks.slice(0, 3).map((task) => {
                          const isAdded = addedItemIds[`task-${task.id}`];
                          return (
                            <div
                              key={task.id}
                              className="flex items-center justify-between gap-2 text-xs text-zinc-700 dark:text-zinc-300 py-1"
                            >
                              <span className="truncate">{task.title}</span>
                              <button
                                onClick={() => handleAddProjectTask(proj, task)}
                                disabled={isAdded}
                                className="text-[11px] text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-2 py-0.5 rounded-md shrink-0 disabled:opacity-40 transition-colors cursor-pointer shadow-2xs"
                              >
                                {isAdded ? "Added" : "+ Tomorrow"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Add from Learning Roadmaps */}
          <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-3.5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950/80">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-200">
              <GraduationCap className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>From Learning Roadmaps</span>
            </div>

            {learnings.length === 0 ? (
              <p className="text-xs text-zinc-500">No active learning items.</p>
            ) : (
              <div className="space-y-2">
                {learnings.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3 space-y-1.5 dark:border-zinc-800 dark:bg-zinc-900/60"
                  >
                    <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-200 block truncate">
                      {l.title}
                    </span>
                    {l.resources.map((res) => {
                      const isAdded = addedItemIds[`res-${res.id}`];
                      return (
                        <div
                          key={res.id}
                          className="flex items-center justify-between gap-2 text-xs text-zinc-700 dark:text-zinc-300"
                        >
                          <span className="truncate">{res.title}</span>
                          <button
                            onClick={() => handleAddLearningResource(l, res)}
                            disabled={isAdded}
                            className="text-[11px] text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-2 py-0.5 rounded-md shrink-0 disabled:opacity-40 transition-colors cursor-pointer shadow-2xs"
                          >
                            {isAdded ? "Added" : "+ Tomorrow"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Add from Readings */}
          <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-3.5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950/80">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-200">
              <BookOpen className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>From Reading List</span>
            </div>

            {readings.length === 0 ? (
              <p className="text-xs text-zinc-500">No active readings.</p>
            ) : (
              <div className="space-y-2">
                {readings.map((r) => {
                  const isAdded = addedItemIds[`read-${r.id}`];
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3 text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold truncate block text-zinc-900 dark:text-zinc-200">
                          {r.title}
                        </span>
                        {r.resumePoint && (
                          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate block">
                            Target: {r.resumePoint}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handleAddReading(r)}
                        disabled={isAdded}
                        className="text-[11px] text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-2 py-0.5 rounded-md shrink-0 disabled:opacity-40 transition-colors cursor-pointer shadow-2xs"
                      >
                        {isAdded ? "Added" : "+ Tomorrow"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Tomorrow's Live Plan (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="sticky top-20 rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-3.5 shadow-xs dark:border-zinc-700 dark:bg-zinc-950 start-here-glow">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Tomorrow&apos;s Queue ({existingTomorrowTodos.length})
                </h3>
              </div>
              <span className="text-[10px] font-mono text-zinc-400 font-semibold">
                {tomorrowDate}
              </span>
            </div>

            {existingTomorrowTodos.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 p-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/30">
                Nothing planned for tomorrow yet. Click &quot;+ Tomorrow&quot; on any item to the left or add a custom task.
              </div>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {existingTomorrowTodos.map((todo) => (
                  <TodoItem key={todo.id} todo={todo} />
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <span className="text-xs text-zinc-500">
                Ready for tomorrow?
              </span>
              <Link href="/">
                <Button variant="default" size="sm" className="text-xs font-semibold">
                  Finish Planning
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
