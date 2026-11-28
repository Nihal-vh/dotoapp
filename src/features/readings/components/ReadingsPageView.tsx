"use client";

import React, { useState } from "react";
import { ReadingCard, ReadingItemData } from "./ReadingCard";
import { CreateReadingModal } from "./CreateReadingModal";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface ReadingsPageViewProps {
  readings: ReadingItemData[];
}

export function ReadingsPageView({ readings }: ReadingsPageViewProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>("ALL");

  const filteredReadings = readings.filter((r) => {
    if (filterType === "ALL") return true;
    return r.type === filterType;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Readings</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Technical books, RFCs, research papers, and documentation queues.
          </p>
        </div>
        <Button
          onClick={() => setIsCreateOpen(true)}
          size="sm"
          className="gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Reading</span>
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 text-xs overflow-x-auto">
        {[
          { id: "ALL", label: "All Items" },
          { id: "BOOK", label: "Books" },
          { id: "PAPER", label: "Papers" },
          { id: "ARTICLE", label: "Articles" },
          { id: "DOCS", label: "Docs" },
        ].map((tab) => {
          const isSelected = filterType === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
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
      {filteredReadings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200/90 bg-white/50 p-12 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/30">
          No reading items found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReadings.map((reading) => (
            <ReadingCard key={reading.id} reading={reading} />
          ))}
        </div>
      )}

      {isCreateOpen && (
        <CreateReadingModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
        />
      )}
    </div>
  );
}
