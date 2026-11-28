"use client";

import React, { useState } from "react";
import { LearningCard, LearningSummary } from "./LearningCard";
import { CreateLearningModal } from "./CreateLearningModal";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface LearningPageViewProps {
  learnings: LearningSummary[];
}

export function LearningPageView({ learnings }: LearningPageViewProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  const filteredLearnings = learnings.filter((l) => {
    if (filterStatus === "ALL") return true;
    return l.status === filterStatus;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Learning</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Structured subject roadmaps and timestamp bookmarks.
          </p>
        </div>
        <Button
          onClick={() => setIsCreateOpen(true)}
          size="sm"
          className="gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Roadmap</span>
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 text-xs overflow-x-auto">
        {[
          { id: "ALL", label: "All Roadmaps" },
          { id: "IN_PROGRESS", label: "In Progress" },
          { id: "COMPLETED", label: "Completed" },
          { id: "PAUSED", label: "Paused" },
        ].map((tab) => {
          const isSelected = filterStatus === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={cn(
                "px-3 py-1 rounded-lg font-medium transition-all shrink-0 cursor-pointer",
                isSelected
                  ? "bg-white text-zinc-900 shadow-2xs font-semibold dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {filteredLearnings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200/90 bg-white/50 p-12 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/30">
          No learning roadmaps found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLearnings.map((learning) => (
            <LearningCard key={learning.id} learning={learning} />
          ))}
        </div>
      )}

      {isCreateOpen && (
        <CreateLearningModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
        />
      )}
    </div>
  );
}
