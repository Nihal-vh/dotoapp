"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  FolderKanban,
  GraduationCap,
  BookOpen,
  CheckSquare,
  BarChart2,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { logoutAction } from "@/lib/auth/actions";

interface DesktopSidebarProps {
  userEmail?: string;
  userName?: string | null;
  pendingTodosCount?: number;
}

export function DesktopSidebar({
  userEmail,
  userName,
  pendingTodosCount = 0,
}: DesktopSidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      name: "Focus",
      href: "/",
      icon: Sparkles,
      active: pathname === "/",
    },
    {
      name: "Tasks",
      href: "/todos",
      icon: CheckSquare,
      active: pathname.startsWith("/todos"),
      badge: pendingTodosCount > 0 ? pendingTodosCount : undefined,
    },
    {
      name: "Projects",
      href: "/projects",
      icon: FolderKanban,
      active: pathname.startsWith("/projects"),
    },
    {
      name: "Learn",
      href: "/learning",
      icon: GraduationCap,
      active: pathname.startsWith("/learning"),
    },
    {
      name: "Read",
      href: "/readings",
      icon: BookOpen,
      active: pathname.startsWith("/readings"),
    },
    {
      name: "Analytics",
      href: "/analytics",
      icon: BarChart2,
      active: pathname.startsWith("/analytics"),
    },
  ];

  const userInitial = (userName || userEmail || "U").charAt(0).toUpperCase();

  return (
    <aside className="hidden md:flex h-screen w-60 flex-col justify-between border-r border-zinc-200/80 bg-white/70 backdrop-blur-md p-4 sticky top-0 dark:border-zinc-800/80 dark:bg-zinc-950/70 transition-colors">
      <div className="space-y-6">
        {/* Branding */}
        <div className="flex items-center justify-between px-2 pt-1">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900 text-white font-bold text-sm shadow-xs transition-transform group-hover:scale-105 dark:bg-white dark:text-zinc-950">
              d
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-zinc-900 dark:text-white leading-none">
                DOTO
              </span>
              <span className="text-[10px] text-zinc-500 font-mono tracking-wider mt-0.5">
                WORK OS
              </span>
            </div>
          </Link>
          <ThemeToggle className="scale-90" />
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium transition-all group",
                  item.active
                    ? "bg-zinc-900 text-white font-semibold shadow-xs dark:bg-zinc-100 dark:text-zinc-950"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-transform group-hover:scale-110",
                      item.active
                        ? "text-white dark:text-zinc-950"
                        : "text-zinc-400 group-hover:text-zinc-600 dark:text-zinc-500 dark:group-hover:text-zinc-300"
                    )}
                  />
                  <span>{item.name}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "flex h-4 min-w-4 items-center justify-center rounded-full px-1.5 text-[10px] font-mono",
                      item.active
                        ? "bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900"
                        : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Card & Sign Out */}
      <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-2">
        <div className="flex items-center justify-between px-2 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/60 dark:border-zinc-800/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-200 text-zinc-800 font-bold text-xs dark:bg-zinc-800 dark:text-zinc-200">
              {userInitial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                {userName || "Developer"}
              </p>
              <p className="text-[10px] text-zinc-500 truncate">{userEmail}</p>
            </div>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              title="Sign out"
              className="text-zinc-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 transition-colors p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
