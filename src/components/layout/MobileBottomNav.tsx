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
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileBottomNavProps {
  pendingTodosCount?: number;
}

export function MobileBottomNav({
  pendingTodosCount = 0,
}: MobileBottomNavProps) {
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
      name: "Stats",
      href: "/analytics",
      icon: BarChart2,
      active: pathname.startsWith("/analytics"),
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-zinc-200/80 bg-white/95 px-1 backdrop-blur-lg pb-safe dark:border-zinc-800/80 dark:bg-zinc-950/95 transition-colors">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center gap-1 px-2 py-1 text-[10px] font-medium transition-all relative",
              item.active
                ? "text-zinc-900 font-semibold dark:text-white"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            )}
          >
            <div className="relative">
              <Icon
                className={cn(
                  "h-4 w-4 transition-transform",
                  item.active
                    ? "text-zinc-950 dark:text-white scale-110"
                    : "text-zinc-500 dark:text-zinc-400"
                )}
              />
              {item.badge !== undefined && (
                <span className="absolute -top-1 -right-2.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-zinc-900 px-1 text-[8px] font-bold text-white dark:bg-white dark:text-zinc-950">
                  {item.badge}
                </span>
              )}
            </div>
            <span>{item.name}</span>
            {item.active && (
              <span className="absolute -bottom-1 h-0.5 w-5 rounded-full bg-zinc-900 dark:bg-white" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
