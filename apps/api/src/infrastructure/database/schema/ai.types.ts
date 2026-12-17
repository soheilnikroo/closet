import type { aiProcessingJobsTable } from "@/infrastructure/database/schema/ai.js";

export type AiProcessingJobRow = typeof aiProcessingJobsTable.$inferSelect;
