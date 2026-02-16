"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  designCount: number;
  onNewDesignClick: () => void;
}

export function DashboardHeader({ designCount, onNewDesignClick }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Your Designs</h1>
        <p className="mt-1 text-muted-foreground">
          Your brick creations, all in one place
        </p>
      </div>
      {designCount > 0 && (
        <Button onClick={onNewDesignClick}>
          <Plus className="mr-2 h-4 w-4" />
          New Design
        </Button>
      )}
    </div>
  );
}
