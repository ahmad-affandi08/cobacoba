import type { PrismaClient, Task, Course } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { evaluateDeadline, fromDateTimeLocalValue } from "@/lib/deadline";
import {
  COURSE_COLOR_VALUES,
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  type CourseColorValue,
  type CourseOptionDTO,
  type CreateTaskInput,
  type TaskItemDTO,
  type TaskListResponseDTO,
  type TaskPriorityValue,
  type TaskSortValue,
  type TaskStatusValue,
  type TaskSummaryDTO,
  type UpdateTaskInput,
  type UpdateTaskStatusInput,
} from "@/lib/validations/task";

export class TaskNotFoundError extends Error {
  constructor(id: number, options?: ErrorOptions) {
    super(`Tugas dengan ID ${id} tidak ditemukan.`, options);
    this.name = "TaskNotFoundError";
  }
}

export class DatabaseServiceError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "DatabaseServiceError";
  }
}

export function pickCourseColor(courseName: string): CourseColorValue {
  let hash = 0;
  const normalized = courseName.trim().toLowerCase();
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return COURSE_COLOR_VALUES[hash % COURSE_COLOR_VALUES.length];
}

function resolveCourseColor(
  colorCode: string | null | undefined,
  courseName: string,
): CourseColorValue {
  if (
    colorCode &&
    (COURSE_COLOR_VALUES as readonly string[]).includes(colorCode)
  ) {
    return colorCode as CourseColorValue;
  }
  return pickCourseColor(courseName);
}

type TaskWithCourse = Task & { course: Course };

function mapTaskToDTO(record: TaskWithCourse): TaskItemDTO {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    courseId: record.courseId,
    courseName: record.course.name,
    courseColor: resolveCourseColor(record.course.colorCode, record.course.name),
    deadline: record.deadline.toISOString(),
    priority: record.priority as TaskPriorityValue,
    status: record.status as TaskStatusValue,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

const PRIORITY_WEIGHT: Record<TaskPriorityValue, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function sortTasksForDisplay(
  tasks: TaskItemDTO[],
  sortBy: TaskSortValue = "deadline",
): TaskItemDTO[] {
  return tasks.toSorted((a, b) => {
    const aDone = a.status === "done" ? 1 : 0;
    const bDone = b.status === "done" ? 1 : 0;
    if (aDone !== bDone) {
      return aDone - bDone;
    }

    if (sortBy === "priority") {
      const prioDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (prioDiff !== 0) return prioDiff;
      return a.deadline.localeCompare(b.deadline);
    }

    if (sortBy === "newest") {
      const createdDiff = b.createdAt.localeCompare(a.createdAt);
      if (createdDiff !== 0) return createdDiff;
      return b.id - a.id;
    }

    const deadlineDiff = a.deadline.localeCompare(b.deadline);
    if (deadlineDiff !== 0) {
      return deadlineDiff;
    }
    return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  });
}

export function computeTaskSummary(
  allTasks: Pick<TaskItemDTO, "status" | "deadline">[],
  now?: Date,
): TaskSummaryDTO {
  const summary: TaskSummaryDTO = {
    total: allTasks.length,
    todo: 0,
    inProgress: 0,
    done: 0,
    overdue: 0,
  };

  for (const task of allTasks) {
    if (task.status === "todo") summary.todo += 1;
    else if (task.status === "in_progress") summary.inProgress += 1;
    else if (task.status === "done") summary.done += 1;

    if (evaluateDeadline(task.deadline, task.status, { now }).isOverdue) {
      summary.overdue += 1;
    }
  }

  return summary;
}

function wrapDbError(action: string, err: unknown): never {
  if (err instanceof TaskNotFoundError) {
    throw err;
  }
  console.error(`[TaskService] Failed to ${action}:`, err);
  throw new DatabaseServiceError(
    `Gagal ${action}. Pastikan koneksi database Supabase aktif dan terkonfigurasi dengan benar.`,
    { cause: err },
  );
}

export interface TaskFilterOptions {
  status?: TaskStatusValue;
  priority?: TaskPriorityValue;
  search?: string;
  sort?: TaskSortValue;
  now?: Date;
}

export function createTaskService(db: PrismaClient = prisma) {
  return {
    async listTasksWithSummary(
      userId: string,
      filters: TaskFilterOptions = {},
    ): Promise<TaskListResponseDTO> {
      try {
        const allRecords = await db.task.findMany({
          where: { userId },
          include: { course: true },
          orderBy: [{ deadline: "asc" }, { id: "desc" }],
        });

        let courses: CourseOptionDTO[] = [];
        if (typeof db.course.findMany === "function") {
          const courseRows = await db.course.findMany({
            where: { userId },
            orderBy: { name: "asc" },
          });
          courses = courseRows.map((c) => ({
            id: c.id,
            name: c.name,
            colorCode: resolveCourseColor(c.colorCode, c.name),
          }));
        } else {
          const uniqueMap = new Map<number, CourseOptionDTO>();
          for (const rec of allRecords) {
            uniqueMap.set(rec.course.id, {
              id: rec.course.id,
              name: rec.course.name,
              colorCode: resolveCourseColor(
                rec.course.colorCode,
                rec.course.name,
              ),
            });
          }
          courses = [...uniqueMap.values()];
        }

        const allDTOs = allRecords.map(mapTaskToDTO);
        const summary = computeTaskSummary(allDTOs, filters.now);

        const searchQuery = filters.search?.trim().toLowerCase() ?? "";
        const filtered = allDTOs.filter((task) => {
          if (filters.status && task.status !== filters.status) {
            return false;
          }
          if (filters.priority && task.priority !== filters.priority) {
            return false;
          }
          if (searchQuery) {
            const haystack =
              `${task.title} ${task.courseName} ${task.description ?? ""}`.toLowerCase();
            if (!haystack.includes(searchQuery)) {
              return false;
            }
          }
          return true;
        });

        return {
          tasks: sortTasksForDisplay(filtered, filters.sort ?? "deadline"),
          summary,
          courses,
        };
      } catch (err) {
        wrapDbError("memuat daftar tugas", err);
      }
    },

    async createTask(
      userId: string,
      rawInput: CreateTaskInput,
    ): Promise<TaskItemDTO> {
      const parsed = createTaskSchema.parse(rawInput);
      const deadlineIso = fromDateTimeLocalValue(parsed.deadline);
      const assignedColor = pickCourseColor(parsed.courseName);

      try {
        const course = await db.course.upsert({
          where: { userId_name: { userId, name: parsed.courseName } },
          update: {},
          create: {
            userId,
            name: parsed.courseName,
            colorCode: assignedColor,
          },
        });

        const created = await db.task.create({
          data: {
            userId,
            courseId: course.id,
            title: parsed.title,
            description: parsed.description ? parsed.description : null,
            deadline: new Date(deadlineIso),
            priority: parsed.priority,
            status: parsed.status,
          },
          include: { course: true },
        });

        return mapTaskToDTO(created);
      } catch (err) {
        wrapDbError("menyimpan tugas baru", err);
      }
    },

    async updateTask(
      userId: string,
      id: number,
      rawInput: UpdateTaskInput,
    ): Promise<TaskItemDTO> {
      const parsed = updateTaskSchema.parse(rawInput);
      const deadlineIso = fromDateTimeLocalValue(parsed.deadline);
      const assignedColor = pickCourseColor(parsed.courseName);

      try {
        const existing = await db.task.findUnique({ where: { id } });
        if (!existing || existing.userId !== userId) {
          throw new TaskNotFoundError(id);
        }

        const course = await db.course.upsert({
          where: { userId_name: { userId, name: parsed.courseName } },
          update: {},
          create: {
            userId,
            name: parsed.courseName,
            colorCode: assignedColor,
          },
        });

        const updated = await db.task.update({
          where: { id },
          data: {
            courseId: course.id,
            title: parsed.title,
            description: parsed.description ? parsed.description : null,
            deadline: new Date(deadlineIso),
            priority: parsed.priority,
            status: parsed.status,
          },
          include: { course: true },
        });

        return mapTaskToDTO(updated);
      } catch (err) {
        wrapDbError("memperbarui data tugas", err);
      }
    },

    async updateTaskStatus(
      userId: string,
      id: number,
      rawInput: UpdateTaskStatusInput,
    ): Promise<TaskItemDTO> {
      const parsed = updateTaskStatusSchema.parse(rawInput);

      try {
        const existing = await db.task.findUnique({ where: { id } });
        if (!existing || existing.userId !== userId) {
          throw new TaskNotFoundError(id);
        }

        const updated = await db.task.update({
          where: { id },
          data: { status: parsed.status },
          include: { course: true },
        });

        return mapTaskToDTO(updated);
      } catch (err) {
        wrapDbError("mengubah status tugas", err);
      }
    },

    async deleteTask(userId: string, id: number): Promise<void> {
      try {
        const existing = await db.task.findUnique({ where: { id } });
        if (!existing || existing.userId !== userId) {
          throw new TaskNotFoundError(id);
        }

        await db.task.delete({ where: { id } });
      } catch (err) {
        wrapDbError("menghapus tugas", err);
      }
    },
  };
}

export const taskService = createTaskService();
