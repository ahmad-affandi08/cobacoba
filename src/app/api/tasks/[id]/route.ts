import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/supabase/server";
import { ZodError } from "zod";
import { updateTaskSchema } from "@/lib/validations/task";
import {
  DatabaseServiceError,
  TaskNotFoundError,
  taskService,
} from "@/services/task.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parseTaskId(rawId: string): number | null {
  const parsed = Number.parseInt(rawId, 10);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

export async function PUT(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sesi berakhir. Silakan masuk lagi." },
      { status: 401 },
    );
  }
  const { id: rawId } = await context.params;
  const id = parseTaskId(rawId);
  if (!id) {
    return NextResponse.json(
      { error: "ID tugas tidak valid." },
      { status: 400 },
    );
  }

  try {
    const body: unknown = await request.json();
    const validated = updateTaskSchema.parse(body);
    const updated = await taskService.updateTask(user.id, id, validated);
    return NextResponse.json({ task: updated }, { status: 200 });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Data perubahan tugas tidak valid.",
          issues: err.issues,
        },
        { status: 400 },
      );
    }
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Format JSON tidak valid." },
        { status: 400 },
      );
    }
    if (err instanceof TaskNotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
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

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sesi berakhir. Silakan masuk lagi." },
      { status: 401 },
    );
  }
  const { id: rawId } = await context.params;
  const id = parseTaskId(rawId);
  if (!id) {
    return NextResponse.json(
      { error: "ID tugas tidak valid." },
      { status: 400 },
    );
  }

  try {
    await taskService.deleteTask(user.id, id);
    return NextResponse.json(
      { message: "Tugas berhasil dihapus." },
      { status: 200 },
    );
  } catch (err) {
    if (err instanceof TaskNotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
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

