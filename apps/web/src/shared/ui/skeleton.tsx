import { cn } from "@/shared/lib";
import type { SkeletonProps } from "@/shared/ui/skeleton.types.js";

export function Skeleton({ className }: SkeletonProps) {
  return <div aria-hidden="true" className={cn("skeleton rounded-md", className)} />;
}
