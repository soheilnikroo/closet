export type JobQueue = {
  enqueue: (jobName: string, payload: Record<string, unknown>) => Promise<string>;
};
