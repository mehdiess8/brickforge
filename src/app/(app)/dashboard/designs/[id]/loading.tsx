export default function DesignLoading() {
  return (
    <div className="flex flex-col gap-4">
      {/* Header skeleton */}
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 animate-pulse rounded-md bg-muted" />
        <div className="h-6 w-48 animate-pulse rounded bg-muted" />
      </div>

      {/* Viewer skeleton */}
      <div className="h-[calc(100vh-10rem)] w-full animate-pulse rounded-xl bg-muted" />
    </div>
  );
}
