"use client";

import { Loader2Icon, Trash2Icon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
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
          <AlertDialogMedia className="bg-rose-50 text-rose-600">
            <Trash2Icon className="size-5" aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>Hapus tugas ini?</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin menghapus tugas{" "}
            <strong className="font-semibold text-slate-900">
              {taskToDelete?.title}
            </strong>{" "}
            ({taskToDelete?.courseName})? Tindakan ini tidak dapat dibatalkan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting} className="min-h-9">
            Batal
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={() => void onConfirmDelete()}
            className="min-h-9 bg-rose-600 text-white hover:bg-rose-700"
          >
            {isDeleting && (
              <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
            )}
            Ya, Hapus Tugas
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

