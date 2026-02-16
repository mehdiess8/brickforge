"use client";

import { Blocks } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  onCreateClick: () => void;
}

export function EmptyState({ onCreateClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-muted-foreground/25 px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
        <Blocks className="h-8 w-8 text-primary" />
      </div>
      <h2 className="mt-4 text-xl font-bold tracking-tight">No designs yet</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Create your first design and start building! Describe any LEGO creation
        you can imagine and we will generate step-by-step instructions.
      </p>
      <Button
        onClick={onCreateClick}
        className="mt-6"
        size="lg"
      >
        Create your first design
      </Button>
    </div>
  );
}
