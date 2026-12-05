"use client";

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

const COLUMN_DOT: Record<TaskStatusValue, string> = {
  todo: "border border-ink-400 bg-transparent dark:border-ink-500",
  in_progress: "bg-blue-500",
  done: "bg-emerald-500",
};

const COLUMN_EMPTY_COPY: Record<TaskStatusValue, string> = {
  todo: "Tidak ada tugas yang belum dikerjakan.",
  in_progress: "Belum ada tugas yang sedang dikerjakan.",
  done: "Belum ada tugas yang selesai.",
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
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {TASK_STATUS_VALUES.map((statusKey) => {
        const columnTasks = grouped[statusKey] ?? [];

        return (
          <section
            key={statusKey}
            aria-label={`Kolom ${TASK_STATUS_LABELS[statusKey]}`}
            className="flex flex-col gap-2.5 rounded-xl border border-ink-200/70 bg-ink-100/40 p-3 dark:border-ink-800/80 dark:bg-ink-900/40"
          >
            <div className="flex items-center justify-between px-1 py-1">
              <h3 className="inline-flex items-center gap-2 text-xs font-medium text-ink-700 dark:text-ink-300">
                <span
                  aria-hidden="true"
                  className={`size-2 rounded-full ${COLUMN_DOT[statusKey]}`}
                />
                {TASK_STATUS_LABELS[statusKey]}
              </h3>
              <span className="text-xs tabular-nums text-ink-400 dark:text-ink-500">
                {columnTasks.length}
              </span>
            </div>

            {columnTasks.length === 0 ? (
              <div className="flex min-h-28 items-center justify-center rounded-lg border border-dashed border-ink-200/90 px-4 py-6 text-center text-xs text-ink-400 dark:border-ink-800 dark:text-ink-500">
                {COLUMN_EMPTY_COPY[statusKey]}
              </div>
            ) : (
              <ul role="list" className="flex list-none flex-col gap-2.5">
                {columnTasks.map((task) => (
                  <li key={task.id}>
                    <TaskCard
                      task={task}
                      variant="board"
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
