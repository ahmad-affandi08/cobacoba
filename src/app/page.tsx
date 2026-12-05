import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DashboardSkeleton, TaskDashboard } from "@/components/tasks/task-dashboard";
import { signOut } from "@/app/login/actions";
import { getCurrentUser } from "@/lib/supabase/server";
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
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let tasks: TaskItemDTO[] = [];
  let summary: TaskSummaryDTO = EMPTY_SUMMARY;
  let courses: CourseOptionDTO[] = [];
  let dbError: string | null = null;

  try {
    const result = await taskService.listTasksWithSummary(user.id);
    tasks = result.tasks;
    summary = result.summary;
    courses = result.courses ?? [];
  } catch (err) {
    dbError =
      err instanceof DatabaseServiceError
        ? err.message
        : "Tidak dapat terhubung ke database.";
  }

  return (
    <TaskDashboard
      initialTasks={tasks}
      initialSummary={summary}
      initialCourses={courses}
      initialDbError={dbError}
      userEmail={user.email}
      signOutAction={signOut}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <InitialTaskLoader />
    </Suspense>
  );
}
