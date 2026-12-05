import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  CircleDashedIcon,
  ClipboardListIcon,
  ClockIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { TaskSummaryDTO } from "@/lib/validations/task";

interface SummaryCardsProps {
  summary: TaskSummaryDTO;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const completionRate =
    summary.total > 0 ? Math.round((summary.done / summary.total) * 100) : 0;

  const items = [
    {
      key: "total",
      label: "Total Tugas",
      value: summary.total,
      subtext:
        summary.total > 0
          ? `${completionRate}% selesai`
          : "Belum ada tugas tercatat",
      icon: ClipboardListIcon,
      iconStyle:
        "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
      valueStyle: "text-slate-900 dark:text-slate-50",
    },
    {
      key: "todo",
      label: "Belum Dikerjakan",
      value: summary.todo,
      subtext: "Menunggu mulai dikerjakan",
      icon: CircleDashedIcon,
      iconStyle:
        "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
      valueStyle: "text-slate-900 dark:text-slate-50",
    },
    {
      key: "inProgress",
      label: "Sedang Dikerjakan",
      value: summary.inProgress,
      subtext: "Dalam proses pengerjaan",
      icon: ClockIcon,
      iconStyle:
        "bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300",
      valueStyle: "text-blue-900 dark:text-blue-200",
    },
    {
      key: "done",
      label: "Selesai",
      value: summary.done,
      subtext: "Tugas tuntas dikumpulkan",
      icon: CheckCircle2Icon,
      iconStyle:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300",
      valueStyle: "text-emerald-900 dark:text-emerald-200",
    },
    {
      key: "overdue",
      label: "Terlambat",
      value: summary.overdue,
      subtext:
        summary.overdue > 0
          ? "Melewati batas waktu"
          : "Tidak ada tugas terlambat",
      icon: AlertTriangleIcon,
      iconStyle:
        summary.overdue > 0
          ? "bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
      valueStyle:
        summary.overdue > 0
          ? "text-rose-700 dark:text-rose-300"
          : "text-slate-900 dark:text-slate-50",
    },
  ];

  return (
    <section aria-label="Ringkasan statistik tugas">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.key}
              className="min-h-28 border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <CardContent className="flex flex-col justify-between gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {item.label}
                  </span>
                  <span
                    className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg ${item.iconStyle}`}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                </div>
                <div>
                  <p
                    data-testid={`summary-${item.key}`}
                    className={`text-2xl font-semibold tracking-tight ${item.valueStyle}`}
                  >
                    {item.value}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.subtext}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
