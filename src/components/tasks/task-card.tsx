"use client";

import * as React from "react";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  CircleDashedIcon,
  ClockIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COURSE_MARK_COLORS as COURSE_DOT_COLORS } from "@/components/tasks/task-overview";
import { evaluateDeadline } from "@/lib/deadline";
import {
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  type CourseColorValue,
  type TaskItemDTO,
  type TaskPriorityValue,
  type TaskStatusValue,
} from "@/lib/validations/task";

interface TaskCardProps {
  task: TaskItemDTO;
  variant?: "row" | "board";
  isUpdatingStatus?: boolean;
  onStatusChange: (task: TaskItemDTO, nextStatus: TaskStatusValue) => void;
  onEdit: (task: TaskItemDTO) => void;
  onDeleteRequest: (task: TaskItemDTO) => void;
}

const PRIORITY_META: Record<
  TaskPriorityValue,
  { bars: number; colorClass: string }
> = {
  high: { bars: 3, colorClass: "text-ink-900 dark:text-ink-50" },
  medium: { bars: 2, colorClass: "text-ink-600 dark:text-ink-300" },
  low: { bars: 1, colorClass: "text-ink-400 dark:text-ink-500" },
};

const STATUS_META: Record<
  TaskStatusValue,
  { Icon: React.ElementType; iconClass: string }
> = {
  todo: {
    Icon: CircleDashedIcon,
    iconClass: "text-ink-400 dark:text-ink-500",
  },
  in_progress: {
    Icon: ClockIcon,
    iconClass: "text-blue-600 dark:text-blue-400",
  },
  done: {
    Icon: CheckCircle2Icon,
    iconClass: "text-emerald-600 dark:text-emerald-400",
  },
};

function PrioritySignal({ priority }: { priority: TaskPriorityValue }) {
  const { bars, colorClass } = PRIORITY_META[priority];
  return (
    <span
      title={`Prioritas ${TASK_PRIORITY_LABELS[priority]}`}
      className={`inline-flex items-center gap-1 text-xs font-medium ${colorClass}`}
    >
      <span aria-hidden="true" className="inline-flex items-end gap-0.5">
        {[1, 2, 3].map((level) => (
          <span
            key={level}
            className={`w-0.5 rounded-xs ${
              level === 1 ? "h-1.5" : level === 2 ? "h-2.5" : "h-3"
            } ${
              level <= bars
                ? "bg-current"
                : "bg-ink-200 dark:bg-ink-700"
            }`}
          />
        ))}
      </span>
      <span>{TASK_PRIORITY_LABELS[priority]}</span>
    </span>
  );
}

export function TaskCard({
  task,
  variant = "row",
  isUpdatingStatus = false,
  onStatusChange,
  onEdit,
  onDeleteRequest,
}: TaskCardProps) {
  const statusSelectId = React.useId();
  const deadlineInfo = evaluateDeadline(task.deadline, task.status);
  const { Icon: StatusIcon, iconClass: statusIconClass } =
    STATUS_META[task.status];

  const courseColorKey =
    task.courseColor && task.courseColor in COURSE_DOT_COLORS
      ? (task.courseColor as CourseColorValue)
      : "blue";

  const isDone = task.status === "done";
  const isUrgentOrToday =
    deadlineInfo.urgency === "due_today" || deadlineInfo.urgency === "urgent";
  const deadlineMark = deadlineInfo.isOverdue
    ? "stabilo stabilo-pink font-semibold text-ink-900 dark:text-ink-50"
    : isUrgentOrToday
      ? "stabilo font-semibold text-ink-900 dark:text-ink-50"
      : "text-ink-700 dark:text-ink-300";

  const statusSelector = (
    <div className="shrink-0">
      <Label htmlFor={statusSelectId} className="sr-only">
        Status untuk tugas {task.title}
      </Label>
      <Select
        value={task.status}
        disabled={isUpdatingStatus}
        onValueChange={(val) => {
          if (val && val !== task.status) {
            onStatusChange(task, val as TaskStatusValue);
          }
        }}
      >
        <SelectTrigger
          id={statusSelectId}
          size="sm"
          aria-label={`Status pengerjaan ${task.title}: ${TASK_STATUS_LABELS[task.status]}`}
          className="min-h-7 gap-1.5 border-ink-200/80 bg-transparent px-2 text-xs font-normal text-ink-700 hover:bg-ink-100/70 dark:border-ink-800 dark:text-ink-300 dark:hover:bg-ink-800/60"
        >
          <SelectValue>
            <span className="inline-flex items-center gap-1.5">
              <StatusIcon
                className={`size-3.5 ${statusIconClass}`}
                aria-hidden="true"
              />
              <span>{TASK_STATUS_LABELS[task.status]}</span>
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todo">Belum Dikerjakan</SelectItem>
          <SelectItem value="in_progress">Sedang Dikerjakan</SelectItem>
          <SelectItem value="done">Selesai</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  const actionButtons = (
    <div className="flex shrink-0 items-center gap-0.5">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={() => onEdit(task)}
        aria-label={`Edit tugas ${task.title}`}
        className="text-ink-400 hover:text-ink-900 dark:text-ink-500 dark:hover:text-ink-100"
      >
        <PencilIcon className="size-3.5" aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={() => onDeleteRequest(task)}
        aria-label={`Hapus tugas ${task.title}`}
        className="text-ink-400 hover:bg-rose-500/10 hover:text-rose-600 dark:text-ink-500 dark:hover:text-rose-400"
      >
        <Trash2Icon className="size-3.5" aria-hidden="true" />
      </Button>
    </div>
  );

  if (variant === "board") {
    return (
      <article
        className={`flex flex-col gap-3 rounded-md border border-ink-200 bg-card p-3.5 dark:border-ink-800 ${
          isDone ? "opacity-75" : ""
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-ink-500 dark:text-ink-400">
            <span
              aria-hidden="true"
              className={`size-1.5 shrink-0 rounded-full ${COURSE_DOT_COLORS[courseColorKey]}`}
            />
            <span className="truncate">{task.courseName}</span>
          </span>
          <PrioritySignal priority={task.priority} />
        </div>

        <div className="space-y-1">
          <h4
            className={`text-sm leading-snug font-medium text-ink-950 dark:text-ink-100 ${
              isDone ? "line-through decoration-ink-400 text-ink-500" : ""
            }`}
          >
            {task.title}
          </h4>
          {task.description && (
            <p className="line-clamp-2 text-xs leading-relaxed text-pretty text-ink-500 dark:text-ink-400">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-ink-100 pt-2.5 dark:border-ink-800/80">
          <span className={`inline-flex items-center gap-1 text-xs ${deadlineMark}`}>
            {deadlineInfo.isOverdue && (
              <AlertCircleIcon className="size-3" aria-hidden="true" />
            )}
            <time dateTime={task.deadline}>{deadlineInfo.formattedDate}</time>
          </span>
          {actionButtons}
        </div>

        <div>{statusSelector}</div>
      </article>
    );
  }

  return (
    <article
      className={`group flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between ${
        isDone ? "opacity-70" : ""
      }`}
    >
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h3
            className={`text-base font-semibold tracking-[-0.01em] text-ink-900 dark:text-ink-50 ${
              isDone
                ? "line-through decoration-ink-400 text-ink-500 dark:text-ink-500"
                : ""
            }`}
          >
            {task.title}
          </h3>
          <span className="inline-flex items-center gap-1.5 text-sm text-ink-600 dark:text-ink-300">
            <span
              aria-hidden="true"
              className={`h-3 w-1 shrink-0 rounded-full ${COURSE_DOT_COLORS[courseColorKey]}`}
            />
            <span>{task.courseName}</span>
          </span>
        </div>

        {task.description && (
          <p className="line-clamp-2 max-w-[68ch] text-sm leading-relaxed text-pretty text-ink-500 dark:text-ink-400">
            {task.description}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 sm:shrink-0 sm:justify-end">
        <PrioritySignal priority={task.priority} />

        <div className="flex flex-col items-start text-xs sm:min-w-36 sm:items-end">
          <span className={`inline-flex items-center gap-1 text-sm ${deadlineMark}`}>
            {deadlineInfo.isOverdue && (
              <AlertCircleIcon className="size-3" aria-hidden="true" />
            )}
            <time dateTime={task.deadline}>{deadlineInfo.formattedDate}</time>
          </span>
          <span className="text-xs text-ink-500 dark:text-ink-400">
            {deadlineInfo.relativeText}
          </span>
        </div>

        {statusSelector}
        {actionButtons}
      </div>
    </article>
  );
}
