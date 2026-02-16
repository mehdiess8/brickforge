"use client";

import type { Design } from "@/types/database";

interface DeleteDesignDialogProps {
  design: Design;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Placeholder - fully implemented in Task 2
export function DeleteDesignDialog({ open, onOpenChange }: DeleteDesignDialogProps) {
  if (!open) return null;
  return null;
}
