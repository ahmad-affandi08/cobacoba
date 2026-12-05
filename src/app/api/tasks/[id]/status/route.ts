import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/supabase/server";
import { ZodError } from "zod";
import { updateTaskStatusSchema } from "@/lib/validations/task";
import {
  DatabaseServiceError,
  TaskNotFoundError,
  taskService,
} from "@/services/task.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sesi berakhir. Silakan masuk lagi." },
      { status: 401 },
    );
  }
  const { id: rawId } = await context.params;
  const id = Number.parseInt(rawId, 10);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json(
      { error: "ID tugas tidak valid." },
      { status: 400 },
    );
  }

  try {
    const body: unknown = await request.json();
    const validated = updateTaskStatusSchema.parse(body);
    const updated = await taskService.updateTaskStatus(user.id, id, validated);
    return NextResponse.json({ task: updated }, { status: 200 });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Status tugas tidak valid.",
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

