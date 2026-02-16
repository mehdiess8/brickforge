"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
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
import type { Design } from "@/types/database";

interface DeleteDesignDialogProps {
  design: Design;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteDesignDialog({
  design,
  open,
  onOpenChange,
}: DeleteDesignDialogProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase
      .from("designs")
      .delete()
      .eq("id", design.id);

    setLoading(false);

    if (error) {
      toast.error("Failed to delete design. Please try again.");
      return;
    }

    toast.success("Design deleted");
    onOpenChange(false);
    router.refresh();
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete design?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete &ldquo;{design.name}&rdquo;? This
            action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
