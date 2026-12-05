import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { createTaskService, TaskNotFoundError } from "@/services/task.service";

interface InMemoryCourse {
  id: number;
  userId: string;
  name: string;
  colorCode: string | null;
  createdAt: Date;
}

interface InMemoryTask {
  id: number;
  userId: string;
  courseId: number;
  title: string;
  description: string | null;
  deadline: Date;
  priority: "low" | "medium" | "high";
  status: "todo" | "in_progress" | "done";
  createdAt: Date;
  updatedAt: Date;
}

function createFakePrismaClient() {
  let courseSeq = 1;
  let taskSeq = 1;
  const courses = new Map<number, InMemoryCourse>();
  const tasks = new Map<number, InMemoryTask>();

  const fakeDb = {
    course: {
      upsert: vi.fn(
        async ({
          where,
          create,
        }: {
          where: { userId_name: { userId: string; name: string } };
          update: Record<string, never>;
          create: { userId: string; name: string };
        }) => {
          const { userId, name } = where.userId_name;
          const found = [...courses.values()].find(
            (c) => c.userId === userId && c.name.toLowerCase() === name.toLowerCase(),
          );
          if (found) return found;
          const created: InMemoryCourse = {
            id: courseSeq++,
            userId: create.userId,
            name: create.name,
            colorCode: null,
            createdAt: new Date(),
          };
          courses.set(created.id, created);
          return created;
        },
      ),
    },
    task: {
      findMany: vi.fn(async ({ where }: { where: { userId: string } }) => {
        return [...tasks.values()].filter((t) => t.userId === where.userId).map((t) => ({
          ...t,
          course: courses.get(t.courseId)!,
        }));
      }),
      findUnique: vi.fn(async ({ where }: { where: { id: number } }) => {
        return tasks.get(where.id) ?? null;
      }),
      create: vi.fn(
        async ({
          data,
        }: {
          data: Omit<InMemoryTask, "id" | "createdAt" | "updatedAt">;
        }) => {
          const now = new Date();
          const record: InMemoryTask = {
            id: taskSeq++,
            ...data,
            createdAt: now,
            updatedAt: now,
          };
          tasks.set(record.id, record);
          return {
            ...record,
            course: courses.get(record.courseId)!,
          };
        },
      ),
      update: vi.fn(
        async ({
          where,
          data,
        }: {
          where: { id: number };
          data: Partial<InMemoryTask>;
        }) => {
          const existing = tasks.get(where.id);
          if (!existing) throw new Error("Record not found");
          const updated: InMemoryTask = {
            ...existing,
            ...data,
            updatedAt: new Date(),
          };
          tasks.set(where.id, updated);
          return {
            ...updated,
            course: courses.get(updated.courseId)!,
          };
        },
      ),
      delete: vi.fn(async ({ where }: { where: { id: number } }) => {
        const existing = tasks.get(where.id);
        tasks.delete(where.id);
        return existing;
      }),
    },
  };

  return fakeDb as unknown as PrismaClient;
}

const USER = "11111111-1111-1111-1111-111111111111";
const OTHER_USER = "22222222-2222-2222-2222-222222222222";

describe("Task Domain Service & CRUD Flow", () => {
  let service: ReturnType<typeof createTaskService>;

  beforeEach(() => {
    service = createTaskService(createFakePrismaClient());
  });

  it("creates tasks, auto-upserts courses, computes dashboard summary, filters, updates, and deletes", async () => {
    const fixedNow = new Date("2026-11-28T10:00:00.000Z");

    const task1 = await service.createTask(USER, {
      title: "Analisis SRS Proyek",
      courseName: "Rekayasa Perangkat Lunak",
      description: "Bab 1 sampai 4",
      deadline: "2026-11-27T10:00:00.000Z", // Overdue
      priority: "high",
      status: "todo",
    });

    const task2 = await service.createTask(USER, {
      title: "Implementasi Next.js",
      courseName: "Rekayasa Perangkat Lunak",
      description: "Setup Prisma & shadcn",
      deadline: "2026-12-03T10:00:00.000Z",
      priority: "medium",
      status: "in_progress",
    });

    // Both tasks share the same auto-upserted course ID
    expect(task1.courseId).toBe(task2.courseId);

    const listAll = await service.listTasksWithSummary(USER, { now: fixedNow });
    expect(listAll.summary).toEqual({
      total: 2,
      todo: 1,
      inProgress: 1,
      done: 0,
      overdue: 1,
    });

    // Quick status update -> overdue count should drop to 0 once done!
    const completedTask1 = await service.updateTaskStatus(USER, task1.id, {
      status: "done",
    });
    expect(completedTask1.status).toBe("done");

    const afterDone = await service.listTasksWithSummary(USER, {
      status: "in_progress",
      now: fixedNow,
    });
    // Summary still reflects all tasks while tasks array is filtered
    expect(afterDone.summary.done).toBe(1);
    expect(afterDone.summary.overdue).toBe(0);
    expect(afterDone.tasks).toHaveLength(1);
    expect(afterDone.tasks[0].id).toBe(task2.id);

    // Full edit task
    const edited = await service.updateTask(USER, task2.id, {
      title: "Implementasi Fullstack Next.js",
      courseName: "Pemrograman Web",
      description: "Tambah fitur filter",
      deadline: "2026-12-04T12:00:00.000Z",
      priority: "high",
      status: "in_progress",
    });
    expect(edited.title).toBe("Implementasi Fullstack Next.js");
    expect(edited.courseName).toBe("Pemrograman Web");
    expect(edited.courseId).not.toBe(task1.courseId);

    // Delete task
    await service.deleteTask(USER, task1.id);
    const afterDelete = await service.listTasksWithSummary(USER, { now: fixedNow });
    expect(afterDelete.summary.total).toBe(1);

    // Deleting non-existent task throws TaskNotFoundError
    await expect(service.deleteTask(USER, 999)).rejects.toBeInstanceOf(
      TaskNotFoundError,
    );
  });

  it("assigns deterministic course colors and sorts active tasks by priority or deadline (FR-09)", async () => {
    const lowSoon = await service.createTask(USER, {
      title: "Kuis Mingguan",
      courseName: "Jaringan Komputer",
      deadline: "2026-12-06T08:00:00.000Z",
      priority: "low",
      status: "todo",
    });

    const highLater = await service.createTask(USER, {
      title: "Proyek Akhir Semester",
      courseName: "Kecerdasan Buatan",
      deadline: "2026-12-12T08:00:00.000Z",
      priority: "high",
      status: "in_progress",
    });

    expect(lowSoon.courseColor).toBeTruthy();
    expect(highLater.courseColor).toBeTruthy();

    const byDeadline = await service.listTasksWithSummary(USER, { sort: "deadline" });
    expect(byDeadline.tasks.map((t) => t.id)).toEqual([
      lowSoon.id,
      highLater.id,
    ]);

    const byPriority = await service.listTasksWithSummary(USER, { sort: "priority" });
    expect(byPriority.tasks.map((t) => t.id)).toEqual([
      highLater.id,
      lowSoon.id,
    ]);
  });

  it("keeps each user's tasks private", async () => {
    const mine = await service.createTask(USER, {
      title: "Tugas Pribadi",
      courseName: "Basis Data",
      deadline: "2026-12-10T08:00:00.000Z",
      priority: "medium",
      status: "todo",
    });

    const theirs = await service.listTasksWithSummary(OTHER_USER);
    expect(theirs.tasks).toHaveLength(0);
    expect(theirs.summary.total).toBe(0);

    await expect(service.deleteTask(OTHER_USER, mine.id)).rejects.toBeInstanceOf(TaskNotFoundError);
    await expect(
      service.updateTaskStatus(OTHER_USER, mine.id, { status: "done" }),
    ).rejects.toBeInstanceOf(TaskNotFoundError);

    const stillMine = await service.listTasksWithSummary(USER);
    expect(stillMine.tasks[0].status).toBe("todo");
  });
});
