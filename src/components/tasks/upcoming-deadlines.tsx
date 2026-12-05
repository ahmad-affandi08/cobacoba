"use client";

import { CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { evaluateDeadline } from "@/lib/deadline";
import type { TaskItemDTO, TaskStatusValue } from "@/lib/validations/task";

interface UpcomingDeadlinesProps {
  tasks: TaskItemDTO[];
  updatingTaskIds: Set<number>;
  onStatusChange: (task: TaskItemDTO, nextStatus: TaskStatusValue) => void;
}

export function UpcomingDeadlines({
  tasks,
  updatingTaskIds,
  onStatusChange,
}: UpcomingDeadlinesProps) {
  const urgentItems = tasks
    .filter((task) => task.status !== "done")
    .map((task) => ({
      task,
      info: evaluateDeadline(task.deadline, task.status),
    }))
    .filter(
      ({ info }) =>
        info.urgency === "overdue" ||
        info.urgency === "due_today" ||
        info.urgency === "urgent",
    )
    .toSorted((a, b) => a.task.deadline.localeCompare(b.task.deadline))
    .slice(0, 4);

  if (urgentItems.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="urgent-spotlight-heading"
      className="space-y-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="urgent-spotlight-heading"
          className="text-xl font-bold tracking-[-0.02em] text-ink-900 dark:text-ink-50"
        >
          Kerjakan dulu
        </h2>
        <span className="text-sm text-ink-500 dark:text-ink-400">
          Tenggat dalam 48 jam atau sudah lewat
        </span>
      </div>

      <ul
        role="list"
        className="list-none border-y border-ink-200 [&>li:not(:last-child)]:border-b [&>li:not(:last-child)]:border-ink-200 dark:border-ink-800 dark:[&>li:not(:last-child)]:border-ink-800"
      >
        {urgentItems.map(({ task, info }) => {
          const isOverdue = info.isOverdue;
          const isBusy = updatingTaskIds.has(task.id);

          return (
            <li
              key={task.id}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span className="truncate font-semibold text-ink-900 dark:text-ink-50">
                  {task.title}
                </span>
                <span className="hidden truncate text-ink-500 sm:inline dark:text-ink-400">
                  {task.courseName}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`stabilo font-semibold text-ink-900 dark:text-ink-50 ${
                    isOverdue ? "stabilo-pink" : ""
                  }`}
                >
                  {info.relativeText}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  disabled={isBusy}
                  onClick={() => onStatusChange(task, "done")}
                  aria-label={`Tandai selesai tugas ${task.title}`}
                  className="min-h-8 gap-1 px-2.5 text-sm text-ink-600 hover:text-ink-900 dark:text-ink-300 dark:hover:text-ink-50"
                >
                  <CheckIcon className="size-3" aria-hidden="true" />
                  Selesai
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
