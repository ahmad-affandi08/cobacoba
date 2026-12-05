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
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  onStatusFilterChange: (value: StatusFilterValue) => void;
  onPriorityFilterChange: (value: PriorityFilterValue) => void;
  onSortByChange: (value: TaskSortValue) => void;
  onViewModeChange: (value: ViewModeValue) => void;
  onSearchQueryChange: (value: string) => void;
  onResetFilters: () => void;
}

const PRIORITY_FILTER_LABELS: Record<PriorityFilterValue, string> = {
  all: "Semua prioritas",
  high: TASK_PRIORITY_LABELS.high,
  medium: TASK_PRIORITY_LABELS.medium,
  low: TASK_PRIORITY_LABELS.low,
};

export function TaskToolbar({
  statusFilter,
  priorityFilter,
  sortBy,
  viewMode,
  searchQuery,
  searchInputRef,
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
      className="flex flex-col gap-3"
    >
      <Tabs
        value={statusFilter}
        onValueChange={(val) => {
          if (val) onStatusFilterChange(val as StatusFilterValue);
        }}
      >
        <TabsList className="min-h-9 w-full justify-start overflow-x-auto overflow-y-hidden bg-ink-100 p-0.5 sm:w-fit dark:bg-ink-900">
          <TabsTrigger value="all" className="min-h-7 px-2.5 text-xs">
            Semua
          </TabsTrigger>
          <TabsTrigger value="todo" className="min-h-7 px-2.5 text-xs">
            Belum Dikerjakan
          </TabsTrigger>
          <TabsTrigger value="in_progress" className="min-h-7 px-2.5 text-xs">
            Sedang Dikerjakan
          </TabsTrigger>
          <TabsTrigger value="done" className="min-h-7 px-2.5 text-xs">
            Selesai
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1 sm:flex-initial">
          <Label htmlFor={searchInputId} className="sr-only">
            Cari Tugas atau Mata Kuliah
          </Label>
          <SearchIcon
            className="pointer-events-none absolute top-1/2 start-2.5 size-3.5 -translate-y-1/2 text-ink-400"
            aria-hidden="true"
          />
          <Input
            ref={searchInputRef}
            id={searchInputId}
            name="search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Cari tugas atau mata kuliah..."
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="search"
            className="min-h-8 bg-white ps-8 pe-7 text-base sm:w-56 sm:text-xs dark:bg-ink-900"
          />
          {!searchQuery && (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 end-2 hidden -translate-y-1/2 rounded border border-ink-200 bg-ink-50 px-1 font-mono text-[10px] text-ink-400 sm:inline-block dark:border-ink-800 dark:bg-ink-950"
            >
              /
            </kbd>
          )}
        </div>

        <div>
          <Label htmlFor={prioritySelectId} className="sr-only">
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
              size="sm"
              className="min-h-8 bg-white text-xs dark:bg-ink-900"
            >
              <SelectValue>{PRIORITY_FILTER_LABELS[priorityFilter]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua prioritas</SelectItem>
              <SelectItem value="high">Prioritas Tinggi</SelectItem>
              <SelectItem value="medium">Prioritas Sedang</SelectItem>
              <SelectItem value="low">Prioritas Rendah</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor={sortSelectId} className="sr-only">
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
              size="sm"
              className="min-h-8 bg-white text-xs dark:bg-ink-900"
            >
              <SelectValue>
                <span className="inline-flex items-center gap-1.5">
                  <ArrowUpDownIcon
                    className="size-3 text-ink-400"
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

        <div
          role="group"
          aria-label="Pilih mode tampilan tugas"
          className="inline-flex items-center rounded-lg border border-ink-200/80 bg-white p-0.5 dark:border-ink-800 dark:bg-ink-900"
        >
          <Button
            type="button"
            variant={viewMode === "list" ? "secondary" : "ghost"}
            size="xs"
            aria-pressed={viewMode === "list"}
            onClick={() => onViewModeChange("list")}
            className="min-h-7 gap-1 px-2 text-xs"
          >
            <LayoutListIcon className="size-3.5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Daftar</span>
          </Button>
          <Button
            type="button"
            variant={viewMode === "kanban" ? "secondary" : "ghost"}
            size="xs"
            aria-pressed={viewMode === "kanban"}
            onClick={() => onViewModeChange("kanban")}
            className="min-h-7 gap-1 px-2 text-xs"
          >
            <Columns3Icon className="size-3.5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Papan Status</span>
          </Button>
        </div>

        {hasActiveFilter && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onResetFilters}
            className="min-h-7 px-2 text-xs text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
          >
            <RotateCcwIcon className="size-3" aria-hidden="true" />
            Reset
          </Button>
        )}
      </div>
    </search>
  );
}
