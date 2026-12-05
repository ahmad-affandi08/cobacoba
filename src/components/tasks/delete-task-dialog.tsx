"use client";

import { Loader2Icon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { TaskItemDTO } from "@/lib/validations/task";

interface DeleteTaskDialogProps {
  taskToDelete: TaskItemDTO | null;
  isDeleting: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmDelete: () => Promise<void>;
}

export function DeleteTaskDialog({
  taskToDelete,
  isDeleting,
  onOpenChange,
  onConfirmDelete,
}: DeleteTaskDialogProps) {
  return (
    <AlertDialog
      open={taskToDelete !== null}
      onOpenChange={(nextOpen) => {
        if (!isDeleting) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus tugas ini?</AlertDialogTitle>
          <AlertDialogDescription>
            Tugas{" "}
            <strong className="font-medium text-ink-900 dark:text-ink-100">
              {taskToDelete?.title}
            </strong>{" "}
            ({taskToDelete?.courseName}) akan dihapus permanen dan tidak dapat
            dikembalikan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            variant="ghost"
            size="sm"
            disabled={isDeleting}
            className="min-h-8"
          >
            Batal
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            size="sm"
            disabled={isDeleting}
            onClick={() => void onConfirmDelete()}
            className="min-h-8 bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500"
          >
            {isDeleting && (
              <Loader2Icon
                className="size-3.5 animate-spin"
                aria-hidden="true"
              />
            )}
            Ya, Hapus Tugas
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
