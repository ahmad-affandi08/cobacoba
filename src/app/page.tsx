import { Suspense } from "react";
import { connection } from "next/server";
import { TaskDashboard } from "@/components/tasks/task-dashboard";
import type {
  CourseOptionDTO,
  TaskItemDTO,
  TaskSummaryDTO,
} from "@/lib/validations/task";
import { DatabaseServiceError, taskService } from "@/services/task.service";

const EMPTY_SUMMARY: TaskSummaryDTO = {
  total: 0,
  todo: 0,
  inProgress: 0,
  done: 0,
  overdue: 0,
};

async function InitialTaskLoader() {
  await connection();

  let tasks: TaskItemDTO[] = [];
  let summary: TaskSummaryDTO = EMPTY_SUMMARY;
  let courses: CourseOptionDTO[] = [];
  let dbError: string | null = null;

  try {
    const result = await taskService.listTasksWithSummary();
    tasks = result.tasks;
    summary = result.summary;
    courses = result.courses ?? [];
  } catch (err) {
    dbError =
      err instanceof DatabaseServiceError
        ? err.message
        : "Tidak dapat terhubung ke server database MySQL.";
  }

  return (
    <TaskDashboard
      initialTasks={tasks}
      initialSummary={summary}
      initialCourses={courses}
      initialDbError={dbError}
    />
  );
}

function DashboardLoadingFallback() {
  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-slate-950">
      <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="h-9 w-52 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="min-h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
        <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        <div className="space-y-3">
          <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
          <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <InitialTaskLoader />
    </Suspense>
  );
}
