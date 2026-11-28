"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { updateReadingItemAction, deleteReadingItemAction } from "../actions";
import { Bookmark, Sparkles, BookOpen, Trash2, ExternalLink } from "lucide-react";

interface UpdateReadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  reading: {
    id: string;
    title: string;
    author?: string | null;
    type?: string;
    url?: string | null;
    currentPage?: number | null;
    totalPages?: number | null;
    currentChapter?: string | null;
    resumePoint?: string | null;
    progressNotes?: string | null;
    status: string;
  };
}

export function UpdateReadingModal({
  isOpen,
  onClose,
  reading,
}: UpdateReadingModalProps) {
  const [title, setTitle] = useState(reading.title);
  const [author, setAuthor] = useState(reading.author || "");
  const [type, setType] = useState(reading.type || "BOOK");
  const [url, setUrl] = useState(reading.url || "");
  const [currentPage, setCurrentPage] = useState<number | "">(reading.currentPage ?? 0);
  const [totalPages, setTotalPages] = useState<number | "">(reading.totalPages ?? "");
  const [currentChapter, setCurrentChapter] = useState(reading.currentChapter || "");
  const [resumePoint, setResumePoint] = useState(reading.resumePoint || "");
  const [progressNotes, setProgressNotes] = useState(reading.progressNotes || "");
  const [status, setStatus] = useState(reading.status || "IN_PROGRESS");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await updateReadingItemAction({
        id: reading.id,
        title: title.trim(),
        author: author.trim() || null,
        type,
        url: url.trim() || null,
        currentPage: currentPage !== "" ? Number(currentPage) : null,
        totalPages: totalPages !== "" ? Number(totalPages) : null,
        currentChapter: currentChapter.trim() || null,
        resumePoint: resumePoint.trim() || null,
        progressNotes: progressNotes.trim() || null,
        status,
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update reading item");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${reading.title}"?`)) return;
    setIsDeleting(true);
    try {
      await deleteReadingItemAction(reading.id);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete reading");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Reading Item"
      description={`Update progress and details for "${reading.title}"`}
    >
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        {error && (
          <div className="rounded-lg bg-red-950/40 border border-red-800 p-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">Title</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Operating Systems: Three Easy Pieces"
            required
            autoFocus
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">Author / Source</label>
            <Input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. Remzi Arpaci-Dusseau"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full h-8 rounded-lg border border-zinc-800 bg-zinc-900 px-2 text-xs text-zinc-200 focus:outline-none"
            >
              <option value="BOOK">Book</option>
              <option value="ARTICLE">Article</option>
              <option value="DOCS">Documentation</option>
              <option value="PDF">PDF</option>
              <option value="PAPER">Research Paper</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-zinc-300">Resource URL (Optional)</label>
            {url && (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1"
              >
                <span>Visit Link</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            type="url"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1 mb-1">
              <Bookmark className="h-3.5 w-3.5 text-zinc-400" />
              <span>Current Page / %</span>
            </label>
            <Input
              type="number"
              value={currentPage}
              onChange={(e) => setCurrentPage(e.target.value ? Number(e.target.value) : "")}
              placeholder="e.g. 47"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
              Total Pages / %
            </label>
            <Input
              type="number"
              value={totalPages}
              onChange={(e) => setTotalPages(e.target.value ? Number(e.target.value) : "")}
              placeholder="e.g. 300"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1 mb-1">
            <BookOpen className="h-3.5 w-3.5 text-zinc-400" />
            <span>Current Chapter / Section</span>
          </label>
          <Input
            value={currentChapter}
            onChange={(e) => setCurrentChapter(e.target.value)}
            placeholder="e.g. Chapter 15: Address Translation"
          />
        </div>

        <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-3">
          <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5 mb-1.5">
            <Sparkles className="h-3.5 w-3.5 text-zinc-400" />
            <span>NEXT Reading Target / Resume Point</span>
          </label>
          <Textarea
            value={resumePoint}
            onChange={(e) => setResumePoint(e.target.value)}
            placeholder="e.g. Read pages 48–60 (Hardware-based Relocation)"
            rows={2}
            className="bg-zinc-950 border-zinc-700"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
            Notes / Insights
          </label>
          <Textarea
            value={progressNotes}
            onChange={(e) => setProgressNotes(e.target.value)}
            placeholder="Key takeaways or summary..."
            rows={2}
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">Status</label>
          <div className="flex gap-2">
            {[
              { id: "IN_PROGRESS", label: "In Progress" },
              { id: "COMPLETED", label: "Completed" },
              { id: "PAUSED", label: "Paused" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatus(s.id)}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-medium transition-all ${
                  status === s.id
                    ? "border-zinc-500 bg-zinc-100 text-zinc-950 font-bold"
                    : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            isLoading={isDeleting}
            className="text-red-400 hover:text-red-300 hover:bg-red-950/30"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            Delete Reading
          </Button>

          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="default" size="sm" isLoading={isSubmitting}>
              <Sparkles className="h-3.5 w-3.5 mr-1" />
              Save Changes
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
