import type { JobQueue } from "./index.types.js";

export function createStubJobQueue(): JobQueue {
  return {
    async enqueue() {
      throw new Error("Job queue is not configured yet");
    },
  };
}

export {
  createInProcessJobQueue,
  type InProcessJobQueue,
  type JobHandler,
} from "@/infrastructure/queue/in-process-queue.js";

export type { JobQueue } from "./index.types.js";
