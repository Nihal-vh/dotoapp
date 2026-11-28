"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { StatusPill } from "@/components/shared/StatusPill";
import { RoadmapTimeline, RoadmapTopicData } from "./RoadmapTimeline";
import { UpdateLearningModal } from "./UpdateLearningModal";
import { deleteLearningItemAction } from "../actions";
import { useRouter } from "next/navigation";

interface LearningDetailViewProps {
  learning: {
    id: string;
    title: string;
    description: string | null;
    status: string;
    topics: RoadmapTopicData[];
  };
}

export function LearningDetailView({ learning }: LearningDetailViewProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const totalTopics = learning.topics.length;
  const completedTopics = learning.topics.filter((t) => t.status === "COMPLETED").length;
  const progressPercent = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${learning.title}"?`)) return;
    setIsDeleting(true);
    await deleteLearningItemAction(learning.id);
    router.push("/learning");
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Back & Actions */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/learning"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Learning Roadmaps</span>
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditOpen(true)}
            className="h-8 text-xs flex items-center gap-1.5"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit Roadmap</span>
          </Button>

          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="h-8 w-8 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-600 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:text-red-400 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            title="Delete roadmap"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Header Card */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-6 space-y-4 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-950">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">{learning.title}</h1>
              <StatusPill status={learning.status} />
            </div>
            {learning.description && (
              <p className="text-xs text-zinc-600 dark:text-zinc-400">{learning.description}</p>
            )}
          </div>

          <div className="text-left sm:text-right shrink-0">
            <div className="text-xs font-mono font-bold text-zinc-900 dark:text-white">
              {progressPercent}% Complete
            </div>
            <div className="text-[11px] text-zinc-500 font-mono">
              {completedTopics} of {totalTopics} topics
            </div>
          </div>
        </div>

        <Progress value={progressPercent} color="indigo" />
      </div>

      {/* Topics Timeline */}
      <RoadmapTimeline learningItemId={learning.id} topics={learning.topics} />

      {/* Edit Modal */}
      {isEditOpen && (
        <UpdateLearningModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          learning={learning}
        />
      )}
    </div>
  );
}
