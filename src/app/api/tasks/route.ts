import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  createTaskSchema,
  taskPrioritySchema,
  taskSortSchema,
  taskStatusSchema,
} from "@/lib/validations/task";
import { DatabaseServiceError, taskService } from "@/services/task.service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawStatus = searchParams.get("status");
    const rawPriority = searchParams.get("priority");
    const rawSort = searchParams.get("sort");
    const search = searchParams.get("search") ?? undefined;

    const status =
      rawStatus && rawStatus !== "all"
        ? taskStatusSchema.parse(rawStatus)
        : undefined;
    const priority =
      rawPriority && rawPriority !== "all"
        ? taskPrioritySchema.parse(rawPriority)
        : undefined;
    const sort = rawSort ? taskSortSchema.parse(rawSort) : undefined;

    const result = await taskService.listTasksWithSummary({
      status,
      priority,
      search,
      sort,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Parameter filter atau urutan tidak valid.",
          issues: err.issues,
        },
        { status: 400 },
      );
    }
    if (err instanceof DatabaseServiceError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Terjadi kesalahan internal pada server." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const validated = createTaskSchema.parse(body);
    const created = await taskService.createTask(validated);
    return NextResponse.json({ task: created }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Data tugas belum valid. Periksa kembali kolom formulir.",
          issues: err.issues,
        },
        { status: 400 },
      );
    }
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Format JSON pada body request tidak valid." },
        { status: 400 },
      );
    }
    if (err instanceof DatabaseServiceError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Terjadi kesalahan internal pada server." },
      { status: 500 },
    );
  }
}
