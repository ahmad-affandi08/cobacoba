"use client";

import * as React from "react";
import { CheckCircle2Icon, CircleDashedIcon, ClockIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TaskCard } from "@/components/tasks/task-card";
import {
  TASK_STATUS_LABELS,
  TASK_STATUS_VALUES,
  type TaskItemDTO,
  type TaskStatusValue,
} from "@/lib/validations/task";

interface TaskKanbanBoardProps {
  tasks: TaskItemDTO[];
  updatingTaskIds: Set<number>;
  onStatusChange: (task: TaskItemDTO, nextStatus: TaskStatusValue) => void;
  onEdit: (task: TaskItemDTO) => void;
  onDeleteRequest: (task: TaskItemDTO) => void;
}

const COLUMN_META: Record<
  TaskStatusValue,
  {
    Icon: React.ElementType;
    headerAccent: string;
    emptyText: string;
  }
> = {
  todo: {
    Icon: CircleDashedIcon,
    headerAccent:
      "border-slate-200 bg-slate-100/80 text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200",
    emptyText: "Tidak ada tugas yang belum dikerjakan.",
  },
  in_progress: {
    Icon: ClockIcon,
    headerAccent:
      "border-blue-200 bg-blue-50/80 text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200",
    emptyText: "Belum ada tugas yang sedang dikerjakan.",
  },
  done: {
    Icon: CheckCircle2Icon,
    headerAccent:
      "border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200",
    emptyText: "Belum ada tugas yang selesai.",
  },
};

export function TaskKanbanBoard({
  tasks,
  updatingTaskIds,
  onStatusChange,
  onEdit,
  onDeleteRequest,
}: TaskKanbanBoardProps) {
  const grouped = Object.groupBy(tasks, (task) => task.status);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      {TASK_STATUS_VALUES.map((statusKey) => {
        const columnTasks = grouped[statusKey] ?? [];
        const { Icon, headerAccent, emptyText } = COLUMN_META[statusKey];

        return (
          <section
            key={statusKey}
            aria-label={`Kolom ${TASK_STATUS_LABELS[statusKey]}`}
            className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-slate-100/50 p-3 dark:border-slate-800 dark:bg-slate-900/50"
          >
            <div
              className={`flex items-center justify-between rounded-lg border px-3 py-2 ${headerAccent}`}
            >
              <h3 className="inline-flex items-center gap-2 text-sm font-semibold">
                <Icon className="size-4" aria-hidden="true" />
                {TASK_STATUS_LABELS[statusKey]}
              </h3>
              <Badge
                variant="secondary"
                className="min-h-5 px-2 text-xs font-semibold"
              >
                {columnTasks.length}
              </Badge>
            </div>

            {columnTasks.length === 0 ? (
              <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed border-slate-300/80 bg-white/60 p-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                {emptyText}
              </div>
            ) : (
              <ul role="list" className="flex list-none flex-col gap-3">
                {columnTasks.map((task) => (
                  <li key={task.id}>
                    <TaskCard
                      task={task}
                      isUpdatingStatus={updatingTaskIds.has(task.id)}
                      onStatusChange={onStatusChange}
                      onEdit={onEdit}
                      onDeleteRequest={onDeleteRequest}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

