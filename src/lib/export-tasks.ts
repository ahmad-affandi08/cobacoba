import { evaluateDeadline } from "@/lib/deadline";
import {
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  type TaskItemDTO,
} from "@/lib/validations/task";

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportTasksToCsv(tasks: TaskItemDTO[]): void {
  const headers = [
    "ID",
    "Judul Tugas",
    "Mata Kuliah",
    "Status",
    "Prioritas",
    "Deadline",
    "Urgensi",
    "Deskripsi",
  ];

  const rows = tasks.map((task) => {
    const deadlineInfo = evaluateDeadline(task.deadline, task.status);
    return [
      String(task.id),
      task.title,
      task.courseName,
      TASK_STATUS_LABELS[task.status],
      TASK_PRIORITY_LABELS[task.priority],
      deadlineInfo.formattedDate,
      deadlineInfo.label,
      task.description ?? "",
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  // Prepend UTF-8 BOM so spreadsheet software reads Indonesian characters cleanly
  const csvContent = `\uFEFF${[headers.map(escapeCsvCell).join(","), ...rows].join("\n")}`;
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `tugas-kuliah-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

