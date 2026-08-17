import type { JSX } from "react";
import { Skeleton } from "@/shared/ui/components/ui/skeleton";

export function VideoSectionSkeleton(): JSX.Element {
  return (
    <section className="space-y-3">
      <Skeleton className="h-6 w-40" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-3 overflow-hidden rounded-lg border bg-card"
          >
            <Skeleton className="aspect-video w-full rounded-none" />
            <div className="space-y-2 p-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
