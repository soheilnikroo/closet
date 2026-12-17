export type JobHandler = (payload: Record<string, unknown>) => Promise<void>;

export type InProcessJobQueue = {
  enqueue: (jobName: string, payload: Record<string, unknown>) => Promise<string>;
  register: (jobName: string, handler: JobHandler) => void;
};
