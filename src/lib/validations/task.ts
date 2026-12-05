import { z } from "zod";

export const TASK_STATUS_VALUES = ["todo", "in_progress", "done"] as const;
export const TASK_PRIORITY_VALUES = ["low", "medium", "high"] as const;
export const TASK_SORT_VALUES = ["deadline", "priority", "newest"] as const;
export const COURSE_COLOR_VALUES = [
  "blue",
  "emerald",
  "violet",
  "amber",
  "rose",
  "cyan",
] as const;

export type TaskStatusValue = (typeof TASK_STATUS_VALUES)[number];
export type TaskPriorityValue = (typeof TASK_PRIORITY_VALUES)[number];
export type TaskSortValue = (typeof TASK_SORT_VALUES)[number];
export type CourseColorValue = (typeof COURSE_COLOR_VALUES)[number];

export const TASK_STATUS_LABELS: Record<TaskStatusValue, string> = {
  todo: "Belum Dikerjakan",
  in_progress: "Sedang Dikerjakan",
  done: "Selesai",
};

export const TASK_PRIORITY_LABELS: Record<TaskPriorityValue, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
};

export const TASK_SORT_LABELS: Record<TaskSortValue, string> = {
  deadline: "Deadline Terdekat",
  priority: "Prioritas Tertinggi",
  newest: "Terbaru Ditambahkan",
};

export const taskStatusSchema = z.enum(TASK_STATUS_VALUES);
export const taskPrioritySchema = z.enum(TASK_PRIORITY_VALUES);
export const taskSortSchema = z.enum(TASK_SORT_VALUES);

const deadlineStringSchema = z
  .string()
  .trim()
  .min(1, "Tanggal dan waktu deadline wajib diisi")
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Format tanggal dan waktu deadline tidak valid",
  });

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul tugas wajib diisi")
    .max(200, "Judul tugas maksimal 200 karakter"),
  courseName: z
    .string()
    .trim()
    .min(1, "Nama mata kuliah wajib diisi")
    .max(120, "Nama mata kuliah maksimal 120 karakter"),
  description: z
    .string()
    .trim()
    .max(2000, "Deskripsi maksimal 2000 karakter")
    .optional()
    .or(z.literal("")),
  deadline: deadlineStringSchema,
  priority: taskPrioritySchema,
  status: taskStatusSchema,
});

export const createTaskSchema = taskFormSchema.extend({
  priority: taskPrioritySchema.default("medium"),
  status: taskStatusSchema.default("todo"),
});

export const updateTaskSchema = taskFormSchema;

export const updateTaskStatusSchema = z.object({
  status: taskStatusSchema,
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type UpdateTaskStatusInput = z.infer<typeof updateTaskStatusSchema>;

export interface CourseOptionDTO {
  id: number;
  name: string;
  colorCode: CourseColorValue;
}

export interface TaskItemDTO {
  id: number;
  title: string;
  description: string | null;
  courseId: number;
  courseName: string;
  courseColor: string | null;
  deadline: string;
  priority: TaskPriorityValue;
  status: TaskStatusValue;
  createdAt: string;
  updatedAt: string;
}

export interface TaskSummaryDTO {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  overdue: number;
}

export interface TaskListResponseDTO {
  tasks: TaskItemDTO[];
  summary: TaskSummaryDTO;
  courses?: CourseOptionDTO[];
}
