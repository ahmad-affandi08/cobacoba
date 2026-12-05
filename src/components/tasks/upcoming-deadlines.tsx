"use client";

import {
  AlertTriangleIcon,
  CalendarClockIcon,
  CheckIcon,
  FlameIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
      className="rounded-xl border border-amber-200/90 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/30"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex size-7 items-center justify-center rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200">
            <FlameIcon className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="urgent-spotlight-heading"
              className="text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              Perhatian Segera ({urgentItems.length} tugas mendesak / terlambat)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tugas aktif yang sudah melewati batas waktu atau harus dikumpulkan
              dalam 48 jam ke depan.
            </p>
          </div>
        </div>
      </div>

      <ul role="list" className="grid list-none grid-cols-1 gap-2.5 md:grid-cols-2">
        {urgentItems.map(({ task, info }) => {
          const isOverdue = info.isOverdue;
          const isBusy = updatingTaskIds.has(task.id);

          return (
            <li
              key={task.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/90 bg-white p-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className={
                      isOverdue
                        ? "min-h-5 gap-1 border-rose-300 bg-rose-100 px-2 text-[11px] font-semibold text-rose-900 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200"
                        : "min-h-5 gap-1 border-amber-300 bg-amber-100 px-2 text-[11px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
                    }
                  >
                    {isOverdue ? (
                      <AlertTriangleIcon className="size-3" aria-hidden="true" />
                    ) : (
                      <CalendarClockIcon className="size-3" aria-hidden="true" />
                    )}
                    {info.label}
                  </Badge>
                  <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {task.courseName}
                  </span>
                </div>
                <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {task.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <time dateTime={task.deadline}>{info.formattedDate}</time> •{" "}
                  <span
                    className={
                      isOverdue
                        ? "font-medium text-rose-700 dark:text-rose-400"
                        : "font-medium text-amber-800 dark:text-amber-300"
                    }
                  >
                    {info.relativeText}
                  </span>
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBusy}
                onClick={() => onStatusChange(task, "done")}
                aria-label={`Tandai selesai tugas ${task.title}`}
                className="min-h-8 shrink-0 gap-1 text-xs"
              >
                <CheckIcon className="size-3.5" aria-hidden="true" />
                Tandai Selesai
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

