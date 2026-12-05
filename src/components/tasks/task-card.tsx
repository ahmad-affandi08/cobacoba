"use client";

import * as React from "react";
import {
  AlertCircleIcon,
  BookOpenIcon,
  CalendarClockIcon,
  CheckCircle2Icon,
  CircleDashedIcon,
  ClockIcon,
  FlameIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { evaluateDeadline, type DeadlineUrgencyLevel } from "@/lib/deadline";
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
  isUpdatingStatus?: boolean;
  onStatusChange: (task: TaskItemDTO, nextStatus: TaskStatusValue) => void;
  onEdit: (task: TaskItemDTO) => void;
  onDeleteRequest: (task: TaskItemDTO) => void;
}

const COURSE_BADGE_STYLES: Record<CourseColorValue, string> = {
  blue: "border-blue-200 bg-blue-50/90 text-blue-900 dark:border-blue-900/70 dark:bg-blue-950/60 dark:text-blue-200",
  emerald:
    "border-emerald-200 bg-emerald-50/90 text-emerald-900 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-200",
  violet:
    "border-violet-200 bg-violet-50/90 text-violet-900 dark:border-violet-900/70 dark:bg-violet-950/60 dark:text-violet-200",
  amber:
    "border-amber-200 bg-amber-50/90 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/60 dark:text-amber-200",
  rose: "border-rose-200 bg-rose-50/90 text-rose-900 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-200",
  cyan: "border-cyan-200 bg-cyan-50/90 text-cyan-900 dark:border-cyan-900/70 dark:bg-cyan-950/60 dark:text-cyan-200",
};

const PRIORITY_STYLES: Record<TaskPriorityValue, string> = {
  high: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200",
  medium:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/70 dark:bg-amber-950/50 dark:text-amber-200",
  low: "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

const DEADLINE_BADGE_STYLES: Record<
  DeadlineUrgencyLevel,
  { className: string; Icon: React.ElementType }
> = {
  overdue: {
    className:
      "border-rose-300 bg-rose-100 text-rose-900 font-semibold dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200",
    Icon: AlertCircleIcon,
  },
  due_today: {
    className:
      "border-amber-300 bg-amber-100 text-amber-900 font-semibold dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200",
    Icon: FlameIcon,
  },
  urgent: {
    className:
      "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900/70 dark:bg-orange-950/50 dark:text-orange-200",
    Icon: ClockIcon,
  },
  scheduled: {
    className:
      "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300",
    Icon: CalendarClockIcon,
  },
  completed: {
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/50 dark:text-emerald-200",
    Icon: CheckCircle2Icon,
  },
};

const STATUS_ICONS: Record<TaskStatusValue, React.ElementType> = {
  todo: CircleDashedIcon,
  in_progress: ClockIcon,
  done: CheckCircle2Icon,
};

export function TaskCard({
  task,
  isUpdatingStatus = false,
  onStatusChange,
  onEdit,
  onDeleteRequest,
}: TaskCardProps) {
  const statusSelectId = React.useId();
  const deadlineInfo = evaluateDeadline(task.deadline, task.status);
  const { className: urgencyStyle, Icon: UrgencyIcon } =
    DEADLINE_BADGE_STYLES[deadlineInfo.urgency];
  const StatusIcon = STATUS_ICONS[task.status];
  const courseColorKey =
    task.courseColor && task.courseColor in COURSE_BADGE_STYLES
      ? (task.courseColor as CourseColorValue)
      : "blue";

  return (
    <Card
      className={`border-slate-200/90 bg-white transition-shadow hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 ${
        task.status === "done" ? "bg-slate-50/70 dark:bg-slate-900/60" : ""
      }`}
    >
      <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={`min-h-6 gap-1.5 px-2.5 py-0.5 text-xs font-medium ${COURSE_BADGE_STYLES[courseColorKey]}`}
            >
              <BookOpenIcon className="size-3.5" aria-hidden="true" />
              {task.courseName}
            </Badge>
            <Badge
              variant="outline"
              className={`min-h-6 px-2.5 py-0.5 text-xs ${PRIORITY_STYLES[task.priority]}`}
            >
              Prioritas {TASK_PRIORITY_LABELS[task.priority]}
            </Badge>
          </div>

          <Badge
            variant="outline"
            className={`min-h-6 gap-1.5 px-2.5 py-0.5 text-xs ${urgencyStyle}`}
          >
            <UrgencyIcon className="size-3.5" aria-hidden="true" />
            <span>{deadlineInfo.label}</span>
          </Badge>
        </div>

        <div className="space-y-1.5">
          <h3
            className={`text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50 ${
              task.status === "done"
                ? "line-through decoration-slate-400 text-slate-600 dark:text-slate-400"
                : ""
            }`}
          >
            {task.title}
          </h3>
          {task.description && (
            <p className="max-w-[75ch] text-sm leading-relaxed text-pretty text-slate-600 whitespace-pre-line dark:text-slate-300">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
              <CalendarClockIcon
                className="size-3.5 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
              <time dateTime={task.deadline}>{deadlineInfo.formattedDate}</time>
            </span>
            <span
              aria-hidden="true"
              className="text-slate-300 dark:text-slate-700"
            >
              •
            </span>
            <span
              className={
                deadlineInfo.isOverdue
                  ? "font-medium text-rose-700 dark:text-rose-400"
                  : "text-slate-500 dark:text-slate-400"
              }
            >
              {deadlineInfo.relativeText}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <div className="flex items-center gap-2">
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
                  aria-label={`Status pengerjaan ${task.title}: ${TASK_STATUS_LABELS[task.status]}`}
                  className="min-h-8 min-w-44 bg-white text-xs font-medium dark:bg-slate-950"
                >
                  <SelectValue>
                    <span className="inline-flex items-center gap-1.5">
                      <StatusIcon className="size-3.5" aria-hidden="true" />
                      {TASK_STATUS_LABELS[task.status]}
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

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onEdit(task)}
                aria-label={`Edit tugas ${task.title}`}
                className="min-h-8 px-2.5 text-xs"
              >
                <PencilIcon className="size-3.5" aria-hidden="true" />
                Edit
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => onDeleteRequest(task)}
                aria-label={`Hapus tugas ${task.title}`}
                className="min-h-8 px-2.5 text-xs"
              >
                <Trash2Icon className="size-3.5" aria-hidden="true" />
                Hapus
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
