"use client";

import * as React from "react";
import {
  AlertTriangleIcon,
  ClipboardCheckIcon,
  DownloadIcon,
  GraduationCapIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchXIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DeleteTaskDialog } from "@/components/tasks/delete-task-dialog";
import { SummaryCards } from "@/components/tasks/summary-cards";
import { TaskCard } from "@/components/tasks/task-card";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { TaskKanbanBoard } from "@/components/tasks/task-kanban-board";
import { ThemeToggle } from "@/components/tasks/theme-toggle";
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

export function TaskDashboard({
  initialTasks,
  initialSummary,
  initialCourses = [],
  initialDbError = null,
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
    toast.success(`${filteredTasks.length} tugas berhasil diekspor ke CSV.`);
  };

  const handleSubmitTask = async (values: TaskFormValues, taskId?: number) => {
    try {
      if (taskId) {
        const updated = await taskApiClient.updateTask(taskId, values);
        syncWithNextTasks(
          allTasks.map((t) => (t.id === taskId ? updated : t)),
        );
        toast.success("Data tugas berhasil diperbarui.");
      } else {
        const created = await taskApiClient.createTask(values);
        syncWithNextTasks([...allTasks, created]);
        toast.success("Tugas kuliah baru berhasil ditambahkan.");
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
        `Status "${task.title}" diubah menjadi ${TASK_STATUS_LABELS[nextStatus]}.`,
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
      toast.success(`Tugas "${taskToDelete.title}" telah dihapus.`);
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
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs dark:bg-slate-100 dark:text-slate-900">
              <GraduationCapIcon className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h1
                id="dashboard-heading"
                tabIndex={-1}
                className="text-lg font-semibold tracking-tight text-balance text-slate-900 outline-none sm:text-xl dark:text-slate-50"
              >
                Student Task Manager
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kelola tugas kuliah &amp; pantau deadline akademik
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggle />
            {allTasks.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleExportCsv}
                aria-label="Ekspor daftar tugas ke CSV"
                className="min-h-9 px-3"
              >
                <DownloadIcon className="size-3.5" aria-hidden="true" />
                <span className="hidden md:inline">Ekspor CSV</span>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleRefresh()}
              disabled={isRefreshing}
              aria-label="Muat ulang daftar tugas"
              className="min-h-9 px-3"
            >
              <RefreshCwIcon
                className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Muat Ulang</span>
            </Button>
            <Button
              type="button"
              onClick={openCreateModal}
              className="min-h-9 gap-1.5 px-3.5 font-medium"
            >
              <PlusIcon className="size-4" aria-hidden="true" />
              Tambah Tugas
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        {dbError && (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-100"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangleIcon
                className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Koneksi Database MySQL Perlu Dikonfigurasi
                </p>
                <p className="mt-0.5 text-xs text-amber-900 dark:text-amber-200">
                  {dbError} Periksa variabel <code>DATABASE_URL</code> pada file{" "}
                  <code>.env</code> lalu jalankan <code>pnpm db:push</code>.
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleRefresh()}
              className="min-h-8 shrink-0 border-amber-300 bg-white hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900"
            >
              Coba Lagi
            </Button>
          </div>
        )}

        <SummaryCards summary={summary} />

        <UpcomingDeadlines
          tasks={allTasks}
          updatingTaskIds={updatingTaskIds}
          onStatusChange={handleStatusChange}
        />

        <section aria-labelledby="task-list-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2
              id="task-list-heading"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Daftar Tugas Kuliah{" "}
              <span className="ml-1 text-sm font-normal text-slate-500 dark:text-slate-400">
                ({filteredTasks.length} ditampilkan)
              </span>
            </h2>
          </div>

          <TaskToolbar
            statusFilter={statusFilter}
            priorityFilter={priorityFilter}
            sortBy={sortBy}
            viewMode={viewMode}
            searchQuery={searchQuery}
            onStatusFilterChange={setStatusFilter}
            onPriorityFilterChange={setPriorityFilter}
            onSortByChange={setSortBy}
            onViewModeChange={setViewMode}
            onSearchQueryChange={setSearchQuery}
            onResetFilters={handleResetFilters}
          />

          {allTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
              <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <ClipboardCheckIcon className="size-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                Belum ada tugas perkuliahan
              </h3>
              <p className="mt-1 max-w-md text-sm text-pretty text-slate-500 dark:text-slate-400">
                Catat tugas kuliah pertama Anda agar seluruh tenggat waktu dan
                progres pengerjaan terpantau dengan rapi.
              </p>
              <Button
                type="button"
                onClick={openCreateModal}
                className="mt-5 min-h-9 gap-1.5 px-4"
              >
                <PlusIcon className="size-4" aria-hidden="true" />
                Tambah Tugas Pertama
              </Button>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
              <div className="flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <SearchXIcon className="size-5" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
                Tidak ada tugas yang cocok
              </h3>
              <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                Coba ubah filter status, prioritas, atau kata kunci pencarian
                Anda.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleResetFilters}
                className="mt-4 min-h-9"
              >
                Reset Filter Pencarian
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
            <ul role="list" className="grid list-none grid-cols-1 gap-3">
              {filteredTasks.map((task) => (
                <li key={task.id}>
                  <TaskCard
                    task={task}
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

      <footer className="border-t border-slate-200/70 bg-white py-4 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 text-xs text-slate-500 sm:px-6 dark:text-slate-400">
          <span>Student Task Management System</span>
          <span>Fokus pada tenggat terdekat &amp; penyelesaian tepat waktu</span>
        </div>
      </footer>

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

      <DeleteTaskDialog
        taskToDelete={taskToDelete}
        isDeleting={isDeleting}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setTaskToDelete(null);
        }}
        onConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}
