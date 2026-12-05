import { describe, expect, it } from "vitest";
import {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from "@/lib/validations/task";

describe("Task Validation Schemas (Zod)", () => {
  it("accepts valid task input and applies default status and priority", () => {
    const parsed = createTaskSchema.parse({
      title: "  Laporan Praktikum Basis Data  ",
      courseName: "  Basis Data Lanjut ",
      description: "Normalisasi hingga BCNF",
      deadline: "2026-12-02T23:59",
    });

    expect(parsed.title).toBe("Laporan Praktikum Basis Data");
    expect(parsed.courseName).toBe("Basis Data Lanjut");
    expect(parsed.priority).toBe("medium");
    expect(parsed.status).toBe("todo");
  });

  it("rejects empty title, empty courseName, or malformed deadline (AC-02)", () => {
    const result = createTaskSchema.safeParse({
      title: "   ",
      courseName: "",
      deadline: "bukan-tanggal",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((issue) => issue.path[0]);
      expect(fields).toContain("title");
      expect(fields).toContain("courseName");
      expect(fields).toContain("deadline");
    }
  });

  it("validates updateTaskSchema and updateTaskStatusSchema strictly", () => {
    expect(
      updateTaskStatusSchema.safeParse({ status: "in_progress" }).success,
    ).toBe(true);
    expect(
      updateTaskStatusSchema.safeParse({ status: "archived" }).success,
    ).toBe(false);

    const validUpdate = updateTaskSchema.safeParse({
      title: "Presentasi Proyek Akhir",
      courseName: "Rekayasa Perangkat Lunak",
      description: "",
      deadline: "2026-12-10T09:00",
      priority: "high",
      status: "done",
    });
    expect(validUpdate.success).toBe(true);
  });
});

