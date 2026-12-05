import { evaluateDeadline } from "@/lib/deadline";
import type {
  CourseColorValue,
  TaskItemDTO,
  TaskSummaryDTO,
} from "@/lib/validations/task";

interface TaskOverviewProps {
  summary: TaskSummaryDTO;
  tasks: TaskItemDTO[];
}

const STRIP_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

export const COURSE_MARK_COLORS: Record<CourseColorValue, string> = {
  blue: "bg-blue-500",
  emerald: "bg-emerald-500",
  violet: "bg-violet-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  cyan: "bg-cyan-500",
};

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function buildHeadline(
  summary: TaskSummaryDTO,
  dueThisWeek: number,
): string {
  const active = summary.todo + summary.inProgress;
  if (summary.total === 0) return "Belum ada tugas yang dicatat.";
  if (active === 0) return "Semua tugas sudah selesai.";
  if (summary.overdue > 0 && dueThisWeek > 0) {
    return `${summary.overdue} tugas lewat tenggat, ${dueThisWeek} lagi jatuh tempo minggu ini.`;
  }
  if (summary.overdue > 0) return `${summary.overdue} tugas lewat tenggat.`;
  if (dueThisWeek > 0) return `${dueThisWeek} tugas jatuh tempo minggu ini.`;
  return "Tidak ada tenggat dalam 7 hari ke depan.";
}

export function TaskOverview({ summary, tasks }: TaskOverviewProps) {
  const now = new Date();
  const today = startOfDay(now);
  const weekEnd = today.getTime() + 7 * DAY_MS;

  const byDay = new Map<string, TaskItemDTO[]>();
  let dueThisWeek = 0;
  for (const task of tasks) {
    if (task.status === "done") continue;
    const due = new Date(task.deadline);
    if (due.getTime() >= now.getTime() && due.getTime() < weekEnd) dueThisWeek += 1;
    const key = dayKey(due);
    byDay.set(key, [...(byDay.get(key) ?? []), task]);
  }

  const days = Array.from({ length: STRIP_DAYS }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    return { date, tasks: byDay.get(dayKey(date)) ?? [] };
  });

  const weekday = new Intl.DateTimeFormat("id-ID", { weekday: "short" });
  const longDate = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const stats = [
    { key: "todo", label: "belum dikerjakan", value: summary.todo },
    { key: "inProgress", label: "sedang dikerjakan", value: summary.inProgress },
    { key: "done", label: "selesai", value: summary.done },
  ] as const;

  return (
    <section aria-labelledby="overview-heading" className="space-y-6">
      <div className="space-y-3">
        <p className="text-sm text-ink-500 dark:text-ink-400">
          {longDate.format(today)}
        </p>
        <h2
          id="overview-heading"
          className="max-w-[18ch] text-[clamp(2rem,5.5vw,3.5rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance text-ink-900 dark:text-ink-50"
        >
          {buildHeadline(summary, dueThisWeek)}
        </h2>
        <p
          aria-label="Ringkasan statistik tugas"
          className="text-sm text-pretty text-ink-600 dark:text-ink-300"
        >
          <span data-testid="summary-total" className="font-semibold text-ink-900 dark:text-ink-50">
            {summary.total}
          </span>{" "}
          tugas tercatat:{" "}
          {stats.map((stat, index) => (
            <span key={stat.key}>
              <span data-testid={`summary-${stat.key}`} className="font-semibold text-ink-900 dark:text-ink-50">
                {stat.value}
              </span>{" "}
              {stat.label}
              {index < stats.length - 1 ? ", " : ""}
            </span>
          ))}
          {summary.overdue > 0 ? (
            <>
              , dan{" "}
              <span className="stabilo stabilo-pink font-semibold text-ink-900 dark:text-ink-50">
                <span data-testid="summary-overdue">{summary.overdue}</span>{" "}
                terlambat
              </span>
            </>
          ) : (
            <span data-testid="summary-overdue" hidden>
              0
            </span>
          )}
          .
        </p>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ol
          aria-label="Tenggat 14 hari ke depan"
          className="grid min-w-[42rem] grid-cols-14 border-y border-ink-200 dark:border-ink-800"
        >
          {days.map(({ date, tasks: dayTasks }, index) => {
            const isToday = index === 0;
            const isWeekend = date.getDay() === 0 || date.getDay() === 6;
            const isWeekBreak = index === 7;
            const label = `${longDate.format(date)}: ${
              dayTasks.length === 0
                ? "tidak ada tenggat"
                : dayTasks.map((t) => t.title).join(", ")
            }`;

            return (
              <li
                key={date.toISOString()}
                aria-label={label}
                title={dayTasks.length > 0 ? dayTasks.map((t) => t.title).join("\n") : undefined}
                className={`flex min-h-28 flex-col gap-2 px-1.5 py-3 ${
                  isWeekBreak ? "border-s border-ink-300 dark:border-ink-700" : ""
                } ${isWeekend ? "bg-ink-100/60 dark:bg-ink-900/40" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className={`text-[11px] ${isToday ? "font-semibold text-ink-900 dark:text-ink-50" : "text-ink-500 dark:text-ink-400"}`}
                >
                  {weekday.format(date)}
                </span>
                <span
                  aria-hidden="true"
                  className={`grid size-7 place-items-center rounded-full text-sm font-semibold tabular-nums ${
                    isToday
                      ? "bg-ink-900 text-ink-50 dark:bg-ink-50 dark:text-ink-900"
                      : "text-ink-800 dark:text-ink-200"
                  }`}
                >
                  {date.getDate()}
                </span>
                <span aria-hidden="true" className="mt-auto flex flex-col gap-1">
                  {dayTasks.slice(0, 4).map((task) => {
                    const info = evaluateDeadline(task.deadline, task.status);
                    return (
                      <span
                        key={task.id}
                        className={`h-1.5 rounded-full ${
                          COURSE_MARK_COLORS[task.courseColor as CourseColorValue] ?? "bg-ink-500"
                        } ${info.isOverdue ? "opacity-40" : ""}`}
                      />
                    );
                  })}
                  {dayTasks.length > 4 && (
                    <span className="text-[10px] text-ink-500">+{dayTasks.length - 4}</span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
