import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskDashboard } from "@/components/tasks/task-dashboard";
import { taskApiClient } from "@/lib/api-client";
import type { TaskItemDTO, TaskSummaryDTO } from "@/lib/validations/task";

vi.mock("@/lib/api-client", () => ({
  taskApiClient: {
    fetchTasks: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    updateTaskStatus: vi.fn(),
    deleteTask: vi.fn(),
  },
}));

const EMPTY_SUMMARY: TaskSummaryDTO = {
  total: 0,
  todo: 0,
  inProgress: 0,
  done: 0,
  overdue: 0,
};

const SAMPLE_TASKS: TaskItemDTO[] = [
  {
    id: 1,
    title: "Makalah Keamanan Jaringan",
    description: "Analisis enkripsi TLS 1.3",
    courseId: 10,
    courseName: "Keamanan Informasi",
    courseColor: null,
    deadline: "2026-12-05T16:59:00.000Z",
    priority: "high",
    status: "todo",
    createdAt: "2026-11-28T08:00:00.000Z",
    updatedAt: "2026-11-28T08:00:00.000Z",
  },
  {
    id: 2,
    title: "Desain ERD Sistem Akademik",
    description: "Gunakan normalisasi 3NF",
    courseId: 11,
    courseName: "Basis Data",
    courseColor: null,
    deadline: "2026-12-08T16:59:00.000Z",
    priority: "medium",
    status: "done",
    createdAt: "2026-11-28T08:00:00.000Z",
    updatedAt: "2026-11-28T09:00:00.000Z",
  },
];

describe("TaskDashboard UI Component Flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders empty state and zero summary metrics when no tasks exist (AC-01)", () => {
    render(
      <TaskDashboard initialTasks={[]} initialSummary={EMPTY_SUMMARY} />,
    );

    expect(
      screen.getByText("Belum ada tugas perkuliahan"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("summary-total")).toHaveTextContent("0");
    expect(
      screen.getByRole("button", { name: /Tambah Tugas Pertama/i }),
    ).toBeInTheDocument();
  });

  it("validates required inputs and creates a new task via modal dialog (AC-02)", async () => {
    const user = userEvent.setup();
    const createdMock: TaskItemDTO = {
      id: 99,
      title: "Tugas Praktikum Algoritma",
      description: "Implementasi QuickSort",
      courseId: 12,
      courseName: "Struktur Data",
      courseColor: null,
      deadline: "2026-12-03T16:59:00.000Z",
      priority: "high",
      status: "todo",
      createdAt: "2026-11-28T10:00:00.000Z",
      updatedAt: "2026-11-28T10:00:00.000Z",
    };

    vi.mocked(taskApiClient.createTask).mockResolvedValueOnce(createdMock);

    render(
      <TaskDashboard initialTasks={[]} initialSummary={EMPTY_SUMMARY} />,
    );

    await user.click(screen.getByRole("button", { name: /^Tambah Tugas$/i }));

    const dialog = await screen.findByRole("dialog");

    // Submit empty required fields first -> validation errors appear
    await user.click(
      within(dialog).getByRole("button", { name: /Simpan Tugas/i }),
    );
    expect(
      await within(dialog).findByText(/Judul tugas wajib diisi/i),
    ).toBeInTheDocument();
    expect(
      await within(dialog).findByText(/Nama mata kuliah wajib diisi/i),
    ).toBeInTheDocument();

    // Fill valid values
    await user.type(
      within(dialog).getByLabelText(/Judul Tugas/i),
      "Tugas Praktikum Algoritma",
    );
    await user.type(
      within(dialog).getByLabelText(/^Mata Kuliah/i),
      "Struktur Data",
    );
    await user.click(
      within(dialog).getByRole("button", { name: /Simpan Tugas/i }),
    );

    await waitFor(() => {
      expect(taskApiClient.createTask).toHaveBeenCalledTimes(1);
    });

    const taskListSection = screen.getByRole("region", {
      name: /Daftar Tugas Kuliah/i,
    });

    expect(
      await within(taskListSection).findByText("Tugas Praktikum Algoritma"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("summary-total")).toHaveTextContent("1");
  });

  it("filters tasks by status tab and search keyword, and confirms before deleting (AC-04, AC-07)", async () => {
    const user = userEvent.setup();
    vi.mocked(taskApiClient.deleteTask).mockResolvedValueOnce();

    render(
      <TaskDashboard
        initialTasks={SAMPLE_TASKS}
        initialSummary={{
          total: 2,
          todo: 1,
          inProgress: 0,
          done: 1,
          overdue: 0,
        }}
      />,
    );

    const taskListSection = screen.getByRole("region", {
      name: /Daftar Tugas Kuliah/i,
    });

    // Search filter
    const searchInput = screen.getByLabelText(/Cari Tugas atau Mata Kuliah/i);
    await user.type(searchInput, "Basis Data");
    expect(
      within(taskListSection).getByText("Desain ERD Sistem Akademik"),
    ).toBeInTheDocument();
    expect(
      within(taskListSection).queryByText("Makalah Keamanan Jaringan"),
    ).not.toBeInTheDocument();

    // Clear search
    await user.clear(searchInput);
    expect(
      within(taskListSection).getByText("Makalah Keamanan Jaringan"),
    ).toBeInTheDocument();

    // Click Delete -> Cancel first
    await user.click(
      screen.getByRole("button", {
        name: /Hapus tugas Makalah Keamanan Jaringan/i,
      }),
    );

    const alertDialog = await screen.findByRole("alertdialog");
    expect(within(alertDialog).getByText(/Hapus tugas ini\?/i)).toBeInTheDocument();

    await user.click(within(alertDialog).getByRole("button", { name: /Batal/i }));
    expect(taskApiClient.deleteTask).not.toHaveBeenCalled();
    expect(
      within(taskListSection).getByText("Makalah Keamanan Jaringan"),
    ).toBeInTheDocument();

    // Click Delete -> Confirm deletion
    await user.click(
      screen.getByRole("button", {
        name: /Hapus tugas Makalah Keamanan Jaringan/i,
      }),
    );
    const confirmDialog = await screen.findByRole("alertdialog");
    await user.click(
      within(confirmDialog).getByRole("button", { name: /Ya, Hapus Tugas/i }),
    );

    await waitFor(() => {
      expect(taskApiClient.deleteTask).toHaveBeenCalledWith(1);
    });
    expect(
      screen.queryByText("Makalah Keamanan Jaringan"),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("summary-total")).toHaveTextContent("1");
  });

  it("switches cleanly between List view and 3-column Kanban status board", async () => {
    const user = userEvent.setup();

    render(
      <TaskDashboard
        initialTasks={SAMPLE_TASKS}
        initialSummary={{
          total: 2,
          todo: 1,
          inProgress: 0,
          done: 1,
          overdue: 0,
        }}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Papan Status/i }));

    const todoColumn = screen.getByRole("region", {
      name: /Kolom Belum Dikerjakan/i,
    });
    const inProgressColumn = screen.getByRole("region", {
      name: /Kolom Sedang Dikerjakan/i,
    });
    const doneColumn = screen.getByRole("region", {
      name: /Kolom Selesai/i,
    });

    expect(
      within(todoColumn).getByText("Makalah Keamanan Jaringan"),
    ).toBeInTheDocument();
    expect(
      within(inProgressColumn).getByText(
        /Belum ada tugas yang sedang dikerjakan/i,
      ),
    ).toBeInTheDocument();
    expect(
      within(doneColumn).getByText("Desain ERD Sistem Akademik"),
    ).toBeInTheDocument();
  });
});
