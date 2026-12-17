import type { FastifyRequest } from "fastify";

export type AuthGetter = (request: FastifyRequest) => { userId: string | null };
