"use client";

import * as React from "react";
import {
  AlertTriangleIcon,
  DownloadIcon,
  LogOutIcon,
  PlusIcon,
  RefreshCwIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DeleteTaskDialog } from "@/components/tasks/delete-task-dialog";
import { TaskCard } from "@/components/tasks/task-card";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { TaskKanbanBoard } from "@/components/tasks/task-kanban-board";
import { TaskOverview } from "@/components/tasks/task-overview";
import { ThemeToggle } from "@/components/tasks/theme-toggle";
import {
  EmptyNotebookIllustration,
  NoResultsIllustration,
} from "@/components/illustrations";
import {
  TaskToolbar,
  type PriorityFilterValue,
  type StatusFilterValue,
  type ViewModeValue,
} from "@/components/tasks/task-toolbar";
import { UpcomingDeadlines } from "@/components/tasks/upcoming-deadlines";
import { taskApiClient } from "@/lib/api-client";
import { evaluateDeadline } from "@/lib/deadline";
import { exportTasksToCsv } from "@/lib/export-tasks";
import {
  TASK_STATUS_LABELS,
  type CourseOptionDTO,
  type TaskFormValues,
  type TaskItemDTO,
  type TaskSortValue,
  type TaskSummaryDTO,
  type TaskStatusValue,
} from "@/lib/validations/task";

interface TaskDashboardProps {
  initialTasks: TaskItemDTO[];
  initialSummary: TaskSummaryDTO;
  initialCourses?: CourseOptionDTO[];
  initialDbError?: string | null;
  userEmail?: string;
  signOutAction?: () => Promise<void>;
}

const subscribeNoop = () => () => {};

export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat tugas" className="mx-auto w-full max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <div className="h-4 w-40 animate-pulse rounded bg-ink-200/80 dark:bg-ink-800" />
      <div className="h-12 w-3/4 animate-pulse rounded bg-ink-200/80 dark:bg-ink-800" />
      <div className="h-28 w-full animate-pulse rounded bg-ink-200/50 dark:bg-ink-800/60" />
      <div className="h-64 w-full animate-pulse rounded bg-ink-200/50 dark:bg-ink-800/60" />
    </div>
  );
}

// Every date on this screen is shown in the browser's time zone, which the server
// (UTC on Vercel) can't know, so the dashboard renders only after hydration.
export function TaskDashboard(props: TaskDashboardProps) {
  const hydrated = React.useSyncExternalStore(subscribeNoop, () => true, () => false);
  return hydrated ? <TaskDashboardView {...props} /> : <DashboardSkeleton />;
}

function recalculateClientSummary(tasks: TaskItemDTO[]): TaskSummaryDTO {
  const summary: TaskSummaryDTO = {
    total: tasks.length,
    todo: 0,
    inProgress: 0,
    done: 0,
    overdue: 0,
  };

  for (const task of tasks) {
    if (task.status === "todo") summary.todo += 1;
    else if (task.status === "in_progress") summary.inProgress += 1;
    else if (task.status === "done") summary.done += 1;

    if (evaluateDeadline(task.deadline, task.status).isOverdue) {
      summary.overdue += 1;
    }
  }

  return summary;
}

const PRIORITY_SCORE = { high: 3, medium: 2, low: 1 } as const;

function sortTasksClient(
  tasks: TaskItemDTO[],
  sortBy: TaskSortValue,
): TaskItemDTO[] {
  return tasks.toSorted((a, b) => {
    const aDone = a.status === "done" ? 1 : 0;
    const bDone = b.status === "done" ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;

    if (sortBy === "priority") {
      const prioDiff = PRIORITY_SCORE[b.priority] - PRIORITY_SCORE[a.priority];
      if (prioDiff !== 0) return prioDiff;
      return a.deadline.localeCompare(b.deadline);
    }

    if (sortBy === "newest") {
      const createdDiff = b.createdAt.localeCompare(a.createdAt);
      if (createdDiff !== 0) return createdDiff;
      return b.id - a.id;
    }

    const deadlineDiff = a.deadline.localeCompare(b.deadline);
    if (deadlineDiff !== 0) return deadlineDiff;
    return PRIORITY_SCORE[b.priority] - PRIORITY_SCORE[a.priority];
  });
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

function TaskDashboardView({
  initialTasks,
  initialSummary,
  initialCourses = [],
  initialDbError = null,
  userEmail,
  signOutAction,
}: TaskDashboardProps) {
  const [allTasks, setAllTasks] = React.useState<TaskItemDTO[]>(initialTasks);
  const [summary, setSummary] = React.useState<TaskSummaryDTO>(initialSummary);
  const [knownCourses, setKnownCourses] = React.useState<string[]>(() =>
    initialCourses.map((c) => c.name),
  );
  const [dbError, setDbError] = React.useState<string | null>(initialDbError);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const [statusFilter, setStatusFilter] =
    React.useState<StatusFilterValue>("all");
  const [priorityFilter, setPriorityFilter] =
    React.useState<PriorityFilterValue>("all");
  const [sortBy, setSortBy] = React.useState<TaskSortValue>("deadline");
  const [viewMode, setViewMode] = React.useState<ViewModeValue>("list");
  const [searchQuery, setSearchQuery] = React.useState("");

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<TaskItemDTO | null>(
    null,
  );
  const [taskToDelete, setTaskToDelete] = React.useState<TaskItemDTO | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [updatingTaskIds, setUpdatingTaskIds] = React.useState<Set<number>>(
    () => new Set(),
  );

  const searchInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        formOpen ||
        taskToDelete !== null ||
        isEditableTarget(event.target)
      ) {
        return;
      }

      if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        setEditingTask(null);
        setFormOpen(true);
      } else if (event.key === "/") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [formOpen, taskToDelete]);

  const courseSuggestions = React.useMemo(() => {
    const names = new Set<string>(knownCourses);
    for (const task of allTasks) {
      names.add(task.courseName);
    }
    return [...names].toSorted((a, b) => a.localeCompare(b, "id-ID"));
  }, [knownCourses, allTasks]);

  const syncWithNextTasks = React.useCallback((nextTasks: TaskItemDTO[]) => {
    setAllTasks(nextTasks);
    setSummary(recalculateClientSummary(nextTasks));
  }, []);

  const handleRefresh = React.useCallback(async () => {
    setIsRefreshing(true);
    try {
      const data = await taskApiClient.fetchTasks();
      setAllTasks(data.tasks);
      setSummary(data.summary);
      if (data.courses) {
        setKnownCourses(data.courses.map((c) => c.name));
      }
      setDbError(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal memuat data tugas.";
      setDbError(msg);
      toast.error(msg);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const filteredTasks = React.useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const matched = allTasks.filter((task) => {
      if (statusFilter !== "all" && task.status !== statusFilter) {
        return false;
      }
      if (priorityFilter !== "all" && task.priority !== priorityFilter) {
        return false;
      }
      if (normalizedSearch) {
        const target =
          `${task.title} ${task.courseName} ${task.description ?? ""}`.toLowerCase();
        if (!target.includes(normalizedSearch)) {
          return false;
        }
      }
      return true;
    });
    return sortTasksClient(matched, sortBy);
  }, [allTasks, statusFilter, priorityFilter, searchQuery, sortBy]);

  const openCreateModal = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const openEditModal = (task: TaskItemDTO) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const handleResetFilters = () => {
    setStatusFilter("all");
    setPriorityFilter("all");
    setSortBy("deadline");
    setSearchQuery("");
  };

  const handleExportCsv = () => {
    if (filteredTasks.length === 0) {
      toast.info("Tidak ada tugas untuk diekspor.");
      return;
    }
    exportTasksToCsv(filteredTasks);
    toast.success(`${filteredTasks.length} tugas diekspor ke CSV.`);
  };

  const handleSubmitTask = async (values: TaskFormValues, taskId?: number) => {
    try {
      if (taskId) {
        const updated = await taskApiClient.updateTask(taskId, values);
        syncWithNextTasks(
          allTasks.map((t) => (t.id === taskId ? updated : t)),
        );
        toast.success("Perubahan disimpan.");
      } else {
        const created = await taskApiClient.createTask(values);
        syncWithNextTasks([...allTasks, created]);
        toast.success("Tugas ditambahkan.");
      }
      setDbError(null);
      setFormOpen(false);
      setEditingTask(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal menyimpan data tugas.";
      toast.error(msg);
    }
  };

  const handleStatusChange = async (
    task: TaskItemDTO,
    nextStatus: TaskStatusValue,
  ) => {
    setUpdatingTaskIds((prev) => new Set(prev).add(task.id));
    try {
      const updated = await taskApiClient.updateTaskStatus(task.id, nextStatus);
      syncWithNextTasks(allTasks.map((t) => (t.id === task.id ? updated : t)));
      toast.success(
        `"${task.title}" → ${TASK_STATUS_LABELS[nextStatus]}`,
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal memperbarui status tugas.";
      toast.error(msg);
    } finally {
      setUpdatingTaskIds((prev) => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await taskApiClient.deleteTask(taskToDelete.id);
      syncWithNextTasks(allTasks.filter((t) => t.id !== taskToDelete.id));
      toast.success(`"${taskToDelete.title}" dihapus.`);
      setTaskToDelete(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal menghapus tugas.";
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-ink-200 bg-background dark:border-ink-800">
        <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <h1
            id="dashboard-heading"
            tabIndex={-1}
            className="text-lg font-extrabold tracking-[-0.03em] text-ink-900 outline-none dark:text-ink-50"
          >
            Tugas Kuliah
          </h1>

          <div className="flex items-center gap-1">
            {userEmail && (
              <span className="me-2 hidden max-w-48 truncate text-xs text-ink-500 md:inline dark:text-ink-400">
                {userEmail}
              </span>
            )}
            <ThemeToggle />
            {allTasks.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleExportCsv}
                aria-label="Unduh daftar tugas (CSV)"
                title="Unduh daftar tugas (CSV)"
                className="text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-50"
              >
                <DownloadIcon className="size-4" aria-hidden="true" />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => void handleRefresh()}
              disabled={isRefreshing}
              aria-label="Muat ulang daftar tugas"
              title="Muat ulang"
              className="text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-50"
            >
              <RefreshCwIcon
                className={`size-4 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            </Button>
            {signOutAction && (
              <form action={signOutAction}>
                <Button
                  type="submit"
                  variant="outline"
                  className="ms-2 h-9 gap-1.5 rounded-full px-3.5 text-sm font-semibold"
                >
                  <LogOutIcon className="size-4" aria-hidden="true" />
                  Keluar
                </Button>
              </form>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
        {dbError && (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-lg border border-amber-300/80 bg-amber-50/80 px-4 py-3 text-xs text-amber-950 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-100"
          >
            <div className="flex items-start gap-2">
              <AlertTriangleIcon
                className="mt-0.5 size-3.5 shrink-0 text-amber-700 dark:text-amber-400"
                aria-hidden="true"
              />
              <p>
                <strong className="font-medium">Database tidak terhubung.</strong>{" "}
                {dbError}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void handleRefresh()}
              className="shrink-0"
            >
              Coba lagi
            </Button>
          </div>
        )}

        <TaskOverview summary={summary} tasks={allTasks} />

        <UpcomingDeadlines
          tasks={allTasks}
          updatingTaskIds={updatingTaskIds}
          onStatusChange={handleStatusChange}
        />

        <section aria-labelledby="task-list-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="task-list-heading"
              className="text-xl font-bold tracking-[-0.02em] text-ink-900 dark:text-ink-50"
            >
              Semua tugas
            </h2>
            <Button
              type="button"
              onClick={openCreateModal}
              aria-label="Tambah Tugas"
              className="h-10 gap-2 rounded-full px-4 text-sm font-semibold"
            >
              <PlusIcon className="size-4" aria-hidden="true" />
              <span>Tambah Tugas</span>
              <kbd
                aria-hidden="true"
                className="hidden rounded bg-white/15 px-1.5 font-sans text-[11px] font-medium sm:inline-block dark:bg-black/10"
              >
                N
              </kbd>
            </Button>
          </div>

          <TaskToolbar
            statusFilter={statusFilter}
            priorityFilter={priorityFilter}
            sortBy={sortBy}
            viewMode={viewMode}
            searchQuery={searchQuery}
            searchInputRef={searchInputRef}
            onStatusFilterChange={setStatusFilter}
            onPriorityFilterChange={setPriorityFilter}
            onSortByChange={setSortBy}
            onViewModeChange={setViewMode}
            onSearchQueryChange={setSearchQuery}
            onResetFilters={handleResetFilters}
          />

          {allTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-ink-300 px-6 py-16 text-center dark:border-ink-800 dark:bg-ink-900/30">
              <EmptyNotebookIllustration className="mb-5 w-44" />
              <p className="text-sm font-medium text-ink-900 dark:text-ink-100">
                Belum ada tugas perkuliahan
              </p>
              <p className="mt-1 max-w-sm text-xs text-ink-500 dark:text-ink-400">
                Tekan tombol di bawah atau pintasan <kbd className="rounded border border-ink-200 px-1 font-mono text-[11px] dark:border-ink-700">N</kbd> untuk mencatat tugas baru.
              </p>
              <Button
                type="button"
                size="sm"
                onClick={openCreateModal}
                className="mt-4 min-h-8 gap-1.5 px-3.5 text-xs"
              >
                <PlusIcon className="size-3.5" aria-hidden="true" />
                Tambah Tugas Pertama
              </Button>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-ink-300 px-6 py-12 text-center dark:border-ink-800 dark:bg-ink-900/30">
              <NoResultsIllustration className="mb-4 w-36" />
              <p className="text-sm font-medium text-ink-900 dark:text-ink-100">
                Tidak ada tugas yang cocok
              </p>
              <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
                Tidak ditemukan hasil untuk filter atau kata kunci saat ini.
              </p>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleResetFilters}
                className="mt-3 min-h-7 px-3"
              >
                Reset filter
              </Button>
            </div>
          ) : viewMode === "kanban" ? (
            <TaskKanbanBoard
              tasks={filteredTasks}
              updatingTaskIds={updatingTaskIds}
              onStatusChange={handleStatusChange}
              onEdit={openEditModal}
              onDeleteRequest={setTaskToDelete}
            />
          ) : (
            <ul
              role="list"
              className="list-none border-y border-ink-200 [&>li:not(:last-child)]:border-b [&>li:not(:last-child)]:border-ink-200 dark:border-ink-800 dark:[&>li:not(:last-child)]:border-ink-800"
            >
              {filteredTasks.map((task) => (
                <li key={task.id}>
                  <TaskCard
                    task={task}
                    variant="row"
                    isUpdatingStatus={updatingTaskIds.has(task.id)}
                    onStatusChange={handleStatusChange}
                    onEdit={openEditModal}
                    onDeleteRequest={setTaskToDelete}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <DeleteTaskDialog
        taskToDelete={taskToDelete}
        isDeleting={isDeleting}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setTaskToDelete(null);
        }}
        onConfirmDelete={handleConfirmDelete}
      />

      <TaskFormDialog
        open={formOpen}
        editingTask={editingTask}
        courseSuggestions={courseSuggestions}
        onOpenChange={(nextOpen) => {
          setFormOpen(nextOpen);
          if (!nextOpen) setEditingTask(null);
        }}
        onSubmitTask={handleSubmitTask}
      />
    </div>
  );
}
