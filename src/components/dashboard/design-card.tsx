"use client";

import { useState } from "react";
import Link from "next/link";
import { MoreHorizontal, Trash2, Blocks, Box } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteDesignDialog } from "./delete-design-dialog";
import { DesignPreview } from "./design-preview";
import type { Design } from "@/types/database";

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

interface DesignCardProps {
  design: Design;
}

export function DesignCard({ design }: DesignCardProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <Card className="group overflow-hidden rounded-xl transition-all hover:shadow-lg hover:scale-[1.02]">
        {/* Thumbnail / 3D preview */}
        <Link
          href={`/dashboard/designs/${design.id}`}
          className="flex h-36 items-center justify-center bg-muted relative"
        >
          {design.model_data && design.model_data.parts.length > 0 ? (
            <DesignPreview model={design.model_data} />
          ) : (
            <Blocks className="h-10 w-10 text-muted-foreground/40" />
          )}
          <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-white/80 px-2 py-1 text-xs font-medium text-gray-600 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
            <Box className="h-3 w-3" />
            View in 3D
          </span>
        </Link>

        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-bold">{design.name}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatRelativeTime(design.updated_at)}
              </p>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100"
                >
                  <MoreHorizontal className="h-4 w-4" />
                  <span className="sr-only">Actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {design.part_count} parts
            </Badge>
            {design.iteration_count > 0 && (
              <Badge variant="outline" className="text-xs">
                {design.iteration_count} iteration{design.iteration_count !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>
          {design.last_prompt && (
            <p className="mt-1.5 truncate text-xs text-muted-foreground">
              {design.last_prompt}
            </p>
          )}
        </CardContent>
      </Card>

      <DeleteDesignDialog
        design={design}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}
