import { cn } from "@/shared/lib";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("skeleton rounded-md", className)} />;
}
/** Keep these dimensions and shared layout classes paired with the finished components. */
export function PageSkeleton({
  variant = "outfit",
  label = "Loading",
}: {
  variant?: "outfit" | "grid" | "profile" | "collections" | "discover" | "shop" | "list" | "auth";
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className="space-y-4"
      aria-busy="true"
      data-skeleton={variant}
    >
      <span className="sr-only">{label}</span>
      {variant === "grid" || variant === "discover" || variant === "shop" ? (
        <>
          {variant === "discover" ? (
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-12 w-28 rounded-full" />
            </div>
          ) : null}
          <div className={variant === "discover" ? "inspiration-grid" : "grid grid-cols-2 gap-3"}>
            {[0, 1, 2, 3].map((id) => (
              <div key={id} className={variant === "discover" ? "inspiration-card" : "min-w-0"}>
                <Skeleton
                  className={
                    variant === "discover"
                      ? "aspect-[3/4] rounded-[24px]"
                      : variant === "grid"
                        ? "aspect-square max-h-44 rounded-[22px]"
                        : "aspect-square rounded-[22px]"
                  }
                />
                <div className="px-1 pt-3 pb-2">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="mt-2 h-5 w-4/5" />
                  <Skeleton className="mt-1 h-3 w-1/2" />
                  {variant !== "discover" ? (
                    <Skeleton className="mt-2 h-6 w-3/5 rounded-full" />
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : variant === "profile" ? (
        <div>
          {[0, 1, 2].map((id) => (
            <div key={id} className="profile-edit-row" aria-hidden="true">
              <Skeleton className="size-12 shrink-0 rounded-2xl" />
              <div className="flex-1">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="mt-2 h-4 w-4/5" />
              </div>
              <Skeleton className="h-5 w-3" />
            </div>
          ))}
        </div>
      ) : variant === "collections" ? (
        <>
          {[0, 1, 2].map((id) => (
            <div
              key={id}
              className="collection-row flex items-center gap-5 rounded-[24px] bg-surface-container-lowest p-3"
            >
              <Skeleton className="h-[140px] w-32 shrink-0 rounded-2xl" />
              <div className="flex-1">
                <Skeleton className="h-6 w-4/5" />
                <Skeleton className="mt-2 h-4 w-1/2" />
              </div>
            </div>
          ))}
        </>
      ) : variant === "list" ? (
        <>
          {[0, 1, 2].map((id) => (
            <div
              key={id}
              className="flex min-h-16 items-center justify-between gap-4 rounded-2xl bg-surface-container-low p-4"
            >
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="size-5 rounded-full" />
            </div>
          ))}
        </>
      ) : variant === "auth" ? (
        <div className="space-y-6">
          <Skeleton className="size-12 rounded-2xl" />
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <div className="space-y-5">
            {[0, 1].map((id) => (
              <div key={id}>
                <Skeleton className="mb-2 h-3 w-1/3" />
                <Skeleton className="h-14 rounded-xl" />
              </div>
            ))}
          </div>
          <Skeleton className="h-12 rounded-full" />
        </div>
      ) : (
        <div className="look-card space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="mt-2 h-7 w-3/5" />
            </div>
            <Skeleton className="h-7 w-20 rounded-full" />
          </div>
          <div className="outfit-flatlay grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((id) => (
              <div key={id} className="outfit-piece">
                <Skeleton className="mx-auto h-28 w-4/5 rounded-[24px]" />
                <Skeleton className="mx-auto mt-1 h-4 w-3/5" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-[1fr_1.35fr] gap-3">
            <Skeleton className="h-12 rounded-full" />
            <Skeleton className="h-12 rounded-full" />
          </div>
          <Skeleton className="mx-auto h-3 w-4/5" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      )}
    </div>
  );
}
