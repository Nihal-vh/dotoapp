"use client";

import React, { useTransition, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Trash2,
  Bell,
  Calendar,
  Clock,
} from "lucide-react";
import { toggleTodoStatusAction, deleteTodoAction } from "../actions";
import { CreateReminderModal } from "@/features/reminders/components/CreateReminderModal";
import { cn } from "@/lib/utils";

export interface TodoItemData {
  id: string;
  title: string;
  description: string | null;
  date: string;
  status: string;
  priority: string;
  dueDate?: Date | string | null;
  remindAt?: Date | string | null;
  isGlobal?: boolean;
  project?: { id: string; name: string } | null;
  task?: { id: string; title: string } | null;
  learningItem?: { id: string; title: string } | null;
  resource?: { id: string; title: string } | null;
  readingItem?: { id: string; title: string } | null;
}

interface TodoItemProps {
  todo: TodoItemData;
}

export function TodoItem({ todo }: TodoItemProps) {
  const [isPending, startTransition] = useTransition();
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const isCompleted = todo.status === "COMPLETED";

  const dueDate = todo.dueDate ? new Date(todo.dueDate) : null;
  const remindAt = todo.remindAt ? new Date(todo.remindAt) : null;
  const now = new Date();
  const isExpired = dueDate ? dueDate.getTime() <= now.getTime() : false;

  const handleToggle = () => {
    startTransition(async () => {
      await toggleTodoStatusAction(todo.id, todo.status);
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      await deleteTodoAction(todo.id);
    });
  };

  const sourceLabel =
    todo.project?.name ||
    todo.learningItem?.title ||
    todo.readingItem?.title;

  return (
    <>
      <div
        className={cn(
          "group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl transition-all",
          isCompleted
            ? "bg-zinc-100/60 opacity-60 text-zinc-400 dark:bg-zinc-950/40 dark:opacity-40"
            : "bg-white hover:bg-zinc-50/80 border border-zinc-200/80 text-zinc-900 shadow-2xs dark:bg-zinc-900/40 dark:hover:bg-zinc-900/80 dark:border-zinc-800 dark:text-zinc-100"
        )}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            onClick={handleToggle}
            disabled={isPending}
            className="text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-white transition-colors shrink-0 p-0.5 cursor-pointer"
          >
            {isCompleted ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
            ) : (
              <Circle className="h-4 w-4 text-zinc-300 hover:text-zinc-500 dark:text-zinc-600 dark:hover:text-zinc-400" />
            )}
          </button>

          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <p
                className={cn(
                  "text-xs sm:text-sm font-medium leading-snug break-words",
                  isCompleted
                    ? "line-through text-zinc-400 dark:text-zinc-500"
                    : "text-zinc-800 dark:text-zinc-100"
                )}
              >
                {todo.title}
              </p>

              {todo.isGlobal && (
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-100 text-zinc-600 border border-zinc-200/80 font-mono dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700">
                  Ongoing
                </span>
              )}
            </div>

            {/* Badges: Source, Due Date, Reminder */}
            <div className="flex items-center gap-2 flex-wrap text-[11px] text-zinc-500 dark:text-zinc-400">
              {sourceLabel && (
                <span className="truncate max-w-[140px] font-medium text-zinc-600 dark:text-zinc-400">
                  {sourceLabel}
                </span>
              )}

              {dueDate && (
                <span
                  className={cn(
                    "flex items-center gap-1 font-medium",
                    isExpired && !isCompleted
                      ? "text-red-500 dark:text-red-400"
                      : "text-zinc-500 dark:text-zinc-400"
                  )}
                >
                  <Calendar className="h-3 w-3" />
                  {isExpired ? "Expired" : "Due"}:{" "}
                  {dueDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              )}

              {remindAt && (
                <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                  <Clock className="h-3 w-3" />
                  Alarm: {remindAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Add/View Reminder button */}
          <button
            onClick={() => setIsReminderModalOpen(true)}
            className="p-1 rounded-md text-zinc-400 hover:text-amber-500 dark:text-zinc-500 dark:hover:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            title="Set Reminder / Alarm"
          >
            <Bell className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={handleDelete}
            disabled={isPending}
            className="p-1 rounded-md text-zinc-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            title="Delete task"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {isReminderModalOpen && (
        <CreateReminderModal
          isOpen={isReminderModalOpen}
          onClose={() => setIsReminderModalOpen(false)}
          defaultTitle={todo.title}
          defaultDescription={todo.description || undefined}
          defaultDueDate={todo.dueDate ? new Date(todo.dueDate).toISOString().slice(0, 16) : undefined}
          todoId={todo.id}
          projectId={todo.project?.id}
          projectTaskId={todo.task?.id}
          learningItemId={todo.learningItem?.id}
          readingItemId={todo.readingItem?.id}
        />
      )}
    </>
  );
}
