'use client';

import { X } from 'lucide-react';
import { useViewerStore } from '@/stores/viewer-store';

export default function PartsListPanel() {
  const isOpen = useViewerStore((s) => s.isPartsListOpen);
  const partsList = useViewerStore((s) => s.partsList);
  const togglePartsList = useViewerStore((s) => s.togglePartsList);

  const totalParts = partsList.reduce((sum, p) => sum + p.quantity, 0);

  return (
    <div
      className={`absolute top-0 right-0 z-10 h-full bg-white shadow-[-2px_0_8px_rgba(0,0,0,0.1)] transition-all duration-300 ease-in-out ${
        isOpen ? 'w-[300px]' : 'w-0'
      } overflow-hidden`}
    >
      <div className="flex h-full w-[300px] flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold">Parts List</h3>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
              {totalParts}
            </span>
          </div>
          <button
            onClick={togglePartsList}
            className="flex h-6 w-6 items-center justify-center rounded hover:bg-gray-100"
            aria-label="Close Parts List"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Parts list */}
        <div className="flex-1 overflow-y-auto">
          {partsList.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-gray-400">
              No parts in model
            </div>
          ) : (
            <div className="divide-y">
              {partsList.map((part) => (
                <div
                  key={`${part.partNumber}_${part.colorCode}`}
                  className="flex items-center gap-3 px-4 py-2.5"
                >
                  {/* Color swatch */}
                  <div
                    className="h-4 w-4 shrink-0 rounded-sm border border-gray-200"
                    style={{ backgroundColor: part.colorHex }}
                  />

                  {/* Part info */}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">
                      {part.partNumber}
                    </div>
                    <div className="truncate text-xs text-gray-500">
                      {part.name} &middot; {part.colorName}
                    </div>
                  </div>

                  {/* Quantity */}
                  <span className="shrink-0 text-sm font-medium text-gray-600">
                    x{part.quantity}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
