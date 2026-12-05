import type {
  CreateTaskInput,
  TaskItemDTO,
  TaskListResponseDTO,
  TaskPriorityValue,
  TaskSortValue,
  TaskStatusValue,
  UpdateTaskInput,
} from "@/lib/validations/task";
import { fromDateTimeLocalValue } from "@/lib/deadline";

// The form gives wall-clock time ("2026-12-20T10:00"); resolve it in the browser's
// time zone, because the server (UTC on Vercel) would read it as UTC.
function withInstantDeadline<T extends { deadline: string }>(input: T): T {
  return { ...input, deadline: fromDateTimeLocalValue(input.deadline) };
}

const DEFAULT_TIMEOUT_MS = 10_000;

async function requestJson<T>(
  url: string,
  init?: RequestInit,
  userSignal?: AbortSignal,
): Promise<T> {
  const signal = userSignal
    ? AbortSignal.any([userSignal, AbortSignal.timeout(DEFAULT_TIMEOUT_MS)])
    : AbortSignal.timeout(DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
      signal,
    });

    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
    } & T;

    if (response.status === 401 && typeof window !== "undefined") {
      // Full reload on purpose: the session is gone, and so is any client state worth keeping.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login");
    }

    if (!response.ok) {
      throw new Error(
        payload.error ?? `Permintaan gagal dengan status HTTP ${response.status}.`,
      );
    }

    return payload;
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") {
      throw new Error(
        "Permintaan ke server melebihi batas waktu. Periksa koneksi Anda.",
        { cause: err },
      );
    }
    throw err;
  }
}

export const taskApiClient = {
  async fetchTasks(params?: {
    status?: "all" | TaskStatusValue;
    priority?: "all" | TaskPriorityValue;
    sort?: TaskSortValue;
    search?: string;
    signal?: AbortSignal;
  }): Promise<TaskListResponseDTO> {
    const searchParams = new URLSearchParams();
    if (params?.status && params.status !== "all") {
      searchParams.set("status", params.status);
    }
    if (params?.priority && params.priority !== "all") {
      searchParams.set("priority", params.priority);
    }
    if (params?.sort) {
      searchParams.set("sort", params.sort);
    }
    if (params?.search?.trim()) {
      searchParams.set("search", params.search.trim());
    }

    const queryString = searchParams.toString();
    const url = queryString ? `/api/tasks?${queryString}` : "/api/tasks";
    return requestJson<TaskListResponseDTO>(url, { method: "GET" }, params?.signal);
  },

  async createTask(input: CreateTaskInput): Promise<TaskItemDTO> {
    const data = await requestJson<{ task: TaskItemDTO }>("/api/tasks", {
      method: "POST",
      body: JSON.stringify(withInstantDeadline(input)),
    });
    return data.task;
  },

  async updateTask(id: number, input: UpdateTaskInput): Promise<TaskItemDTO> {
    const data = await requestJson<{ task: TaskItemDTO }>(`/api/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(withInstantDeadline(input)),
    });
    return data.task;
  },

  async updateTaskStatus(
    id: number,
    status: TaskStatusValue,
  ): Promise<TaskItemDTO> {
    const data = await requestJson<{ task: TaskItemDTO }>(
      `/api/tasks/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      },
    );
    return data.task;
  },

  async deleteTask(id: number): Promise<void> {
    await requestJson<{ message: string }>(`/api/tasks/${id}`, {
      method: "DELETE",
    });
  },
};
