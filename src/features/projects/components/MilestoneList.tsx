"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, Plus, CalendarPlus, ChevronDown, ChevronRight, Flag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createTaskAction, toggleTaskStatusAction, createMilestoneAction, deleteMilestoneAction, deleteTaskAction } from "../actions";
import { QuickAddToTodoModal } from "@/components/shared/QuickAddToTodoModal";
import { createTodoAction } from "@/features/todos/actions";
import { cn } from "@/lib/utils";

interface TaskItemData {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate?: Date | string | null;
}

interface MilestoneData {
  id: string;
  name: string;
  description: string | null;
  status: string;
  position: number;
  tasks: TaskItemData[];
}

interface MilestoneListProps {
  projectId: string;
  milestones: MilestoneData[];
}

export function MilestoneList({ projectId, milestones }: MilestoneListProps) {
  const [expandedMilestones, setExpandedMilestones] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    milestones.forEach((m, idx) => {
      initial[m.id] = idx === 0 || m.status === "IN_PROGRESS";
    });
    return initial;
  });

  const [newTaskMilestoneId, setNewTaskMilestoneId] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isAddingMilestone, setIsAddingMilestone] = useState(false);
  const [newMilestoneName, setNewMilestoneName] = useState("");

  const [selectedTaskForTodo, setSelectedTaskForTodo] = useState<{ id: string; title: string } | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedMilestones((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateTask = async (milestoneId: string) => {
    if (!newTaskTitle.trim()) return;
    await createTaskAction(milestoneId, projectId, newTaskTitle.trim());
    setNewTaskTitle("");
    setNewTaskMilestoneId(null);
  };

  const handleCreateMilestone = async () => {
    if (!newMilestoneName.trim()) return;
    await createMilestoneAction(projectId, newMilestoneName.trim());
    setNewMilestoneName("");
    setIsAddingMilestone(false);
  };

  const handleDeleteMilestone = async (e: React.MouseEvent, milestoneId: string, name: string) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete milestone "${name}" and its tasks?`)) return;
    await deleteMilestoneAction(milestoneId, projectId);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    await deleteTaskAction(taskId, projectId);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
          <Flag className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
          <span>Milestones & Tasks</span>
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsAddingMilestone(true)}
          className="text-xs h-8 gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Milestone</span>
        </Button>
      </div>

      {isAddingMilestone && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-3 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900/90">
          <label className="text-xs text-zinc-700 dark:text-zinc-300 font-semibold">New Milestone Name</label>
          <div className="flex gap-2">
            <Input
              value={newMilestoneName}
              onChange={(e) => setNewMilestoneName(e.target.value)}
              placeholder="e.g. Authentication & RBAC"
              autoFocus
              className="h-9 text-xs"
            />
            <Button size="sm" onClick={handleCreateMilestone} className="h-9 text-xs">
              Save
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsAddingMilestone(false)}
              className="h-9 text-xs"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {milestones.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200/90 bg-white/50 p-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/30">
            No milestones created yet. Click above to add your first milestone.
          </div>
        ) : (
          milestones.map((milestone) => {
            const isExpanded = expandedMilestones[milestone.id];
            const completedTasks = milestone.tasks.filter((t) => t.status === "COMPLETED").length;

            return (
              <div
                key={milestone.id}
                className="rounded-2xl border border-zinc-200/90 bg-white shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-950/60 overflow-hidden transition-all"
              >
                {/* Milestone Header Bar */}
                <div
                  onClick={() => toggleExpand(milestone.id)}
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-zinc-400" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-zinc-400" />
                    )}
                    <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate">
                      {milestone.name}
                    </span>
                    {milestone.status === "COMPLETED" && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700 font-semibold">
                        Done
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="text-[11px] font-mono">
                      {completedTasks}/{milestone.tasks.length}
                    </span>
                    <button
                      onClick={(e) => handleDeleteMilestone(e, milestone.id, milestone.name)}
                      className="text-zinc-400 hover:text-red-500 p-1 transition-colors cursor-pointer"
                      title="Delete milestone"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Tasks List */}
                {isExpanded && (
                  <div className="p-4 pt-0 border-t border-zinc-100 dark:border-zinc-900 space-y-2">
                    {milestone.tasks.map((task) => {
                      const isCompleted = task.status === "COMPLETED";

                      return (
                        <div
                          key={task.id}
                          className={cn(
                            "group flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/60 px-3.5 py-2.5 transition-all dark:border-zinc-800/80 dark:bg-zinc-900/40",
                            isCompleted && "opacity-60 bg-zinc-50/30 dark:bg-zinc-950/30"
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <button
                              onClick={() => toggleTaskStatusAction(task.id, projectId, task.status)}
                              className="text-zinc-400 hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-white transition-colors cursor-pointer"
                            >
                              {isCompleted ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                              ) : (
                                <Circle className="h-4 w-4 text-zinc-300 hover:text-zinc-500 dark:text-zinc-600 dark:hover:text-zinc-400" />
                              )}
                            </button>
                            <span
                              className={cn(
                                "text-xs font-medium truncate",
                                isCompleted
                                  ? "line-through text-zinc-400 dark:text-zinc-500"
                                  : "text-zinc-800 dark:text-zinc-200"
                              )}
                            >
                              {task.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                            {task.priority === "HIGH" && (
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700 font-semibold">
                                HIGH
                              </span>
                            )}
                            <button
                              onClick={() =>
                                setSelectedTaskForTodo({ id: task.id, title: task.title })
                              }
                              title="Schedule for Today or Tomorrow"
                              className="flex items-center gap-1 text-[11px] text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-2 py-0.5 rounded-lg transition-colors cursor-pointer shadow-2xs"
                            >
                              <CalendarPlus className="h-3 w-3" />
                              <span className="hidden sm:inline">Add to Todo</span>
                            </button>
                            <button
                              onClick={() => handleDeleteTask(task.id)}
                              title="Delete task"
                              className="text-zinc-400 hover:text-red-500 p-1 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {/* Add Task Input */}
                    {newTaskMilestoneId === milestone.id ? (
                      <div className="pt-2 flex gap-2">
                        <Input
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleCreateTask(milestone.id)}
                          placeholder="Task title..."
                          autoFocus
                          className="h-8 text-xs"
                        />
                        <Button
                          size="sm"
                          onClick={() => handleCreateTask(milestone.id)}
                          className="h-8 text-xs"
                        >
                          Add
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setNewTaskMilestoneId(null);
                            setNewTaskTitle("");
                          }}
                          className="h-8 text-xs"
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setNewTaskMilestoneId(milestone.id)}
                        className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white pt-2 transition-colors cursor-pointer font-medium"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Task</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {selectedTaskForTodo && (
        <QuickAddToTodoModal
          isOpen={true}
          onClose={() => setSelectedTaskForTodo(null)}
          defaultTitle={selectedTaskForTodo.title}
          projectId={projectId}
          projectTaskId={selectedTaskForTodo.id}
          onAddTodo={async (data) => {
            await createTodoAction(data);
          }}
        />
      )}
    </div>
  );
}
