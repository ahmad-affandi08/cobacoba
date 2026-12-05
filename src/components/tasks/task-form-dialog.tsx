"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import {
  getDefaultDeadlineLocalValue,
  toDateTimeLocalValue,
} from "@/lib/deadline";
import {
  TASK_PRIORITY_LABELS,
  TASK_PRIORITY_VALUES,
  TASK_STATUS_LABELS,
  TASK_STATUS_VALUES,
  taskFormSchema,
  type TaskFormValues,
  type TaskItemDTO,
} from "@/lib/validations/task";

interface TaskFormDialogProps {
  open: boolean;
  editingTask: TaskItemDTO | null;
  courseSuggestions?: string[];
  onOpenChange: (open: boolean) => void;
  onSubmitTask: (values: TaskFormValues, taskId?: number) => Promise<void>;
}

export function TaskFormDialog({
  open,
  editingTask,
  courseSuggestions = [],
  onOpenChange,
  onSubmitTask,
}: TaskFormDialogProps) {
  const formId = React.useId();
  const titleId = `${formId}-title`;
  const titleErrorId = `${formId}-title-error`;
  const courseId = `${formId}-course`;
  const courseDatalistId = `${formId}-course-datalist`;
  const courseErrorId = `${formId}-course-error`;
  const deadlineId = `${formId}-deadline`;
  const deadlineErrorId = `${formId}-deadline-error`;
  const descriptionId = `${formId}-description`;
  const descriptionErrorId = `${formId}-description-error`;

  const isEditMode = editingTask !== null;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      title: "",
      courseName: "",
      description: "",
      deadline: getDefaultDeadlineLocalValue(),
      priority: "medium",
      status: "todo",
    },
  });

  React.useEffect(() => {
    if (open) {
      if (editingTask) {
        reset({
          title: editingTask.title,
          courseName: editingTask.courseName,
          description: editingTask.description ?? "",
          deadline: toDateTimeLocalValue(editingTask.deadline),
          priority: editingTask.priority,
          status: editingTask.status,
        });
      } else {
        reset({
          title: "",
          courseName: "",
          description: "",
          deadline: getDefaultDeadlineLocalValue(),
          priority: "medium",
          status: "todo",
        });
      }
    }
  }, [open, editingTask, reset]);

  const handleFormSubmit = handleSubmit(async (values) => {
    await onSubmitTask(values, editingTask?.id);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Ubah Data Tugas" : "Tambah Tugas Kuliah Baru"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Perbarui rincian tugas, mata kuliah, tenggat waktu, atau status pengerjaan."
              : "Catat tugas perkuliahan beserta batas waktu pengumpulannya."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} noValidate className="space-y-4 py-1">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={titleId}>
              Judul Tugas{" "}
              <span aria-hidden="true" className="text-rose-600">
                *
              </span>
            </Label>
            <Input
              id={titleId}
              placeholder="Contoh: Analisis Kebutuhan Sistem Informasi"
              required
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? titleErrorId : undefined}
              className="min-h-10 text-base sm:text-sm"
              {...register("title")}
            />
            {errors.title && (
              <p
                id={titleErrorId}
                role="alert"
                className="text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={courseId}>
                Mata Kuliah{" "}
                <span aria-hidden="true" className="text-rose-600">
                  *
                </span>
              </Label>
              <Input
                id={courseId}
                list={
                  courseSuggestions.length > 0 ? courseDatalistId : undefined
                }
                placeholder="Contoh: Rekayasa Perangkat Lunak"
                required
                aria-invalid={Boolean(errors.courseName)}
                aria-describedby={errors.courseName ? courseErrorId : undefined}
                className="min-h-10 text-base sm:text-sm"
                {...register("courseName")}
              />
              {courseSuggestions.length > 0 && (
                <datalist id={courseDatalistId}>
                  {courseSuggestions.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              )}
              {errors.courseName && (
                <p
                  id={courseErrorId}
                  role="alert"
                  className="text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {errors.courseName.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor={deadlineId}>
                Deadline Pengumpulan{" "}
                <span aria-hidden="true" className="text-rose-600">
                  *
                </span>
              </Label>
              <Input
                id={deadlineId}
                type="datetime-local"
                required
                aria-invalid={Boolean(errors.deadline)}
                aria-describedby={errors.deadline ? deadlineErrorId : undefined}
                className="min-h-10 text-base sm:text-sm"
                {...register("deadline")}
              />
              {errors.deadline && (
                <p
                  id={deadlineErrorId}
                  role="alert"
                  className="text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {errors.deadline.message}
                </p>
              )}
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Tingkat Prioritas
            </legend>
            <Controller
              control={control}
              name="priority"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={(val) => {
                    if (val) field.onChange(val);
                  }}
                  className="grid grid-cols-3 gap-2"
                >
                  {TASK_PRIORITY_VALUES.map((priorityVal) => {
                    const optionId = `${formId}-priority-${priorityVal}`;
                    return (
                      <div
                        key={priorityVal}
                        className="flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 has-data-checked:border-slate-900 has-data-checked:bg-slate-50 dark:border-slate-800 dark:has-data-checked:border-slate-200 dark:has-data-checked:bg-slate-800/70"
                      >
                        <RadioGroupItem id={optionId} value={priorityVal} />
                        <Label
                          htmlFor={optionId}
                          className="cursor-pointer text-xs font-medium sm:text-sm"
                        >
                          {TASK_PRIORITY_LABELS[priorityVal]}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              )}
            />
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Status Pengerjaan
            </legend>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={(val) => {
                    if (val) field.onChange(val);
                  }}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-3"
                >
                  {TASK_STATUS_VALUES.map((statusVal) => {
                    const optionId = `${formId}-status-${statusVal}`;
                    return (
                      <div
                        key={statusVal}
                        className="flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 has-data-checked:border-slate-900 has-data-checked:bg-slate-50 dark:border-slate-800 dark:has-data-checked:border-slate-200 dark:has-data-checked:bg-slate-800/70"
                      >
                        <RadioGroupItem id={optionId} value={statusVal} />
                        <Label
                          htmlFor={optionId}
                          className="cursor-pointer text-xs font-medium"
                        >
                          {TASK_STATUS_LABELS[statusVal]}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              )}
            />
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor={descriptionId}>Deskripsi / Catatan (Opsional)</Label>
            <Textarea
              id={descriptionId}
              rows={3}
              placeholder="Catat format pengumpulan, tautan LMS, atau rincian kelompok..."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? descriptionErrorId : undefined
              }
              className="resize-y text-base sm:text-sm"
              {...register("description")}
            />
            {errors.description && (
              <p
                id={descriptionErrorId}
                role="alert"
                className="text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.description.message}
              </p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              className="min-h-9"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-h-9 px-4"
            >
              {isSubmitting && (
                <Loader2Icon
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              )}
              {isEditMode ? "Simpan Perubahan" : "Simpan Tugas"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
