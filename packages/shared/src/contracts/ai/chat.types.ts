import type { z } from "zod";

import type {
  stylistChatRequestSchema,
  stylistChatResponseSchema,
  aiProcessingJobSchema,
} from "@/contracts/ai/chat.js";

export type StylistChatRequest = z.infer<typeof stylistChatRequestSchema>;

export type StylistChatResponse = z.infer<typeof stylistChatResponseSchema>;

export type AiProcessingJob = z.infer<typeof aiProcessingJobSchema>;
