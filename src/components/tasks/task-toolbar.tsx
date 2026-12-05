"use client";

import * as React from "react";
import {
  ArrowUpDownIcon,
  Columns3Icon,
  LayoutListIcon,
  RotateCcwIcon,
  SearchIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TASK_PRIORITY_LABELS,
  TASK_SORT_LABELS,
  type TaskPriorityValue,
  type TaskSortValue,
  type TaskStatusValue,
} from "@/lib/validations/task";

export type StatusFilterValue = "all" | TaskStatusValue;
export type PriorityFilterValue = "all" | TaskPriorityValue;
export type ViewModeValue = "list" | "kanban";

interface TaskToolbarProps {
  statusFilter: StatusFilterValue;
  priorityFilter: PriorityFilterValue;
  sortBy: TaskSortValue;
  viewMode: ViewModeValue;
  searchQuery: string;
  onStatusFilterChange: (value: StatusFilterValue) => void;
  onPriorityFilterChange: (value: PriorityFilterValue) => void;
  onSortByChange: (value: TaskSortValue) => void;
  onViewModeChange: (value: ViewModeValue) => void;
  onSearchQueryChange: (value: string) => void;
  onResetFilters: () => void;
}

const PRIORITY_FILTER_LABELS: Record<PriorityFilterValue, string> = {
  all: "Semua Prioritas",
  high: `Prioritas ${TASK_PRIORITY_LABELS.high}`,
  medium: `Prioritas ${TASK_PRIORITY_LABELS.medium}`,
  low: `Prioritas ${TASK_PRIORITY_LABELS.low}`,
};

export function TaskToolbar({
  statusFilter,
  priorityFilter,
  sortBy,
  viewMode,
  searchQuery,
  onStatusFilterChange,
  onPriorityFilterChange,
  onSortByChange,
  onViewModeChange,
  onSearchQueryChange,
  onResetFilters,
}: TaskToolbarProps) {
  const searchInputId = React.useId();
  const prioritySelectId = React.useId();
  const sortSelectId = React.useId();
  const hasActiveFilter =
    statusFilter !== "all" ||
    priorityFilter !== "all" ||
    sortBy !== "deadline" ||
    searchQuery.trim().length > 0;

  return (
    <search
      aria-label="Pencarian, penyaringan, dan pengurutan tugas kuliah"
      className="space-y-4 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Filter Status Pengerjaan
          </span>
          <Tabs
            value={statusFilter}
            onValueChange={(val) => {
              if (val) onStatusFilterChange(val as StatusFilterValue);
            }}
          >
            <TabsList className="min-h-9 w-full flex-wrap justify-start sm:w-fit">
              <TabsTrigger value="all" className="min-h-7 px-3">
                Semua
              </TabsTrigger>
              <TabsTrigger value="todo" className="min-h-7 px-3">
                Belum Dikerjakan
              </TabsTrigger>
              <TabsTrigger value="in_progress" className="min-h-7 px-3">
                Sedang Dikerjakan
              </TabsTrigger>
              <TabsTrigger value="done" className="min-h-7 px-3">
                Selesai
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex flex-col gap-1.5 sm:items-end">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Mode Tampilan
          </span>
          <div
            role="group"
            aria-label="Pilih mode tampilan tugas"
            className="inline-flex w-fit items-center rounded-lg border border-slate-200 bg-slate-100/70 p-0.5 dark:border-slate-800 dark:bg-slate-950"
          >
            <Button
              type="button"
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              aria-pressed={viewMode === "list"}
              onClick={() => onViewModeChange("list")}
              className="min-h-7 gap-1.5 px-2.5 text-xs"
            >
              <LayoutListIcon className="size-3.5" aria-hidden="true" />
              Daftar
            </Button>
            <Button
              type="button"
              variant={viewMode === "kanban" ? "default" : "ghost"}
              size="sm"
              aria-pressed={viewMode === "kanban"}
              onClick={() => onViewModeChange("kanban")}
              className="min-h-7 gap-1.5 px-2.5 text-xs"
            >
              <Columns3Icon className="size-3.5" aria-hidden="true" />
              Papan Status
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:flex-wrap sm:items-end dark:border-slate-800">
        <div className="flex flex-1 flex-col gap-1.5 sm:min-w-60">
          <Label
            htmlFor={searchInputId}
            className="text-xs text-slate-600 dark:text-slate-300"
          >
            Cari Tugas atau Mata Kuliah
          </Label>
          <div className="relative">
            <SearchIcon
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              id={searchInputId}
              name="search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Contoh: Basis Data, Makalah..."
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="search"
              className="min-h-9 pl-9 text-base sm:text-sm"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor={prioritySelectId}
            className="text-xs text-slate-600 dark:text-slate-300"
          >
            Tingkat Prioritas
          </Label>
          <Select
            value={priorityFilter}
            onValueChange={(val) => {
              if (val) onPriorityFilterChange(val as PriorityFilterValue);
            }}
          >
            <SelectTrigger
              id={prioritySelectId}
              className="min-h-9 min-w-44 bg-white dark:bg-slate-950"
            >
              <SelectValue>{PRIORITY_FILTER_LABELS[priorityFilter]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Prioritas</SelectItem>
              <SelectItem value="high">Prioritas Tinggi</SelectItem>
              <SelectItem value="medium">Prioritas Sedang</SelectItem>
              <SelectItem value="low">Prioritas Rendah</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor={sortSelectId}
            className="text-xs text-slate-600 dark:text-slate-300"
          >
            Urutkan Berdasarkan
          </Label>
          <Select
            value={sortBy}
            onValueChange={(val) => {
              if (val) onSortByChange(val as TaskSortValue);
            }}
          >
            <SelectTrigger
              id={sortSelectId}
              className="min-h-9 min-w-48 bg-white dark:bg-slate-950"
            >
              <SelectValue>
                <span className="inline-flex items-center gap-1.5">
                  <ArrowUpDownIcon
                    className="size-3.5 text-slate-500"
                    aria-hidden="true"
                  />
                  {TASK_SORT_LABELS[sortBy]}
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="deadline">Deadline Terdekat</SelectItem>
              <SelectItem value="priority">Prioritas Tertinggi</SelectItem>
              <SelectItem value="newest">Terbaru Ditambahkan</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilter && (
          <Button
            type="button"
            variant="ghost"
            onClick={onResetFilters}
            className="min-h-9 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-50"
          >
            <RotateCcwIcon className="size-3.5" aria-hidden="true" />
            Reset
          </Button>
        )}
      </div>
    </search>
  );
}
