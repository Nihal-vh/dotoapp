"use client";

import React, { useState } from "react";
import { DateNavigator } from "./DateNavigator";
import { DailyTodoList } from "./DailyTodoList";
import { CarryForwardBanner } from "./CarryForwardBanner";
import { TodoItemData } from "./TodoItem";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface TodosPageViewProps {
  initialDate: string;
  todosByDate: Record<string, TodoItemData[]>;
  overdueTodos: { id: string; title: string; date: string }[];
}

export function TodosPageView({
  initialDate,
  todosByDate,
  overdueTodos,
}: TodosPageViewProps) {
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const currentTodos = todosByDate[selectedDate] || [];

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Daily Tasks</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Focus on what matters today, carry forward, or plan tomorrow.
          </p>
        </div>
        <Link
          href="/todos/plan-tomorrow"
          className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-200/80 dark:border-zinc-800"
        >
          <span>Plan Tomorrow</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Overdue Tasks Banner */}
      <CarryForwardBanner overdueTodos={overdueTodos} />

      {/* Date Navigator */}
      <DateNavigator
        currentDate={selectedDate}
        onSelectDate={(newDate) => setSelectedDate(newDate)}
      />

      {/* Daily Todos List */}
      <div className="pt-2">
        <DailyTodoList date={selectedDate} todos={currentTodos} />
      </div>
    </div>
  );
}
