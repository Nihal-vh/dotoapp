"use client";

import React from "react";
import { LogOut, Calendar } from "lucide-react";
import { logoutAction } from "@/lib/auth/actions";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

interface AppHeaderProps {
  userEmail: string;
  userName?: string | null;
}

export function AppHeader({ userEmail, userName }: AppHeaderProps) {
  const todayFormatted = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date());

  return (
    <header className="flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md border-b border-zinc-200/70 dark:border-zinc-800/60 sticky top-0 z-30 transition-colors">
      <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
        <Calendar className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
        <span>{todayFormatted}</span>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle className="md:hidden" />
        <span className="text-xs text-zinc-500 dark:text-zinc-400 hidden sm:inline">
          {userName || userEmail}
        </span>
        <form action={logoutAction} className="md:hidden">
          <button
            type="submit"
            title="Sign out"
            className="text-zinc-500 hover:text-red-500 dark:text-zinc-400 dark:hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </form>
      </div>
    </header>
  );
}
