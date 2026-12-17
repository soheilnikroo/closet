import {
  styleProfileResponseSchema,
  updateMeRequestSchema,
  updateStyleProfileRequestSchema,
  updateUserProfileRequestSchema,
  userProfileResponseSchema,
  meResponseSchema,
  citySchema,
} from "@closet/shared";
import type { FastifyInstance } from "fastify";
import { z } from "zod";

import { ensureUserFromClerkId } from "@/modules/users/ensure-user.js";
import type { ProfileRoutesDeps } from "@/modules/users/profile-routes.types.js";
import { mapUserRowToUser } from "@/modules/users/user-mapper.js";
import { getAuthFromRequest } from "@/shared/auth/index.js";
import { validationError } from "@/shared/errors/index.js";

export async function registerProfileRoutes(
  app: FastifyInstance,
  deps: ProfileRoutesDeps,
): Promise<void> {
  const getAuth = deps.getAuth ?? getAuthFromRequest;

  app.patch("/v1/users/me", async (request, reply) => {
    const { userId } = getAuth(request);
    const user = await ensureUserFromClerkId(userId, deps.usersService, deps.env);
    const parsed = updateMeRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      throw validationError("Invalid profile update", parsed.error.issues);
    }

    const row = await deps.updateIdentity(user.id, parsed.data);
    if (!row) {
      throw validationError("Unable to update user");
    }

    if (parsed.data.locale) {
      await deps.profileService.updateProfile(user.id, {
        preferredLanguage: parsed.data.locale,
      });
    }

    return reply.send(meResponseSchema.parse({ user: mapUserRowToUser(row) }));
  });

  app.get("/v1/users/me/profile", async (request, reply) => {
    const { userId } = getAuth(request);
    const user = await ensureUserFromClerkId(userId, deps.usersService, deps.env);
    const profile = await deps.profileService.getProfile(user.id);
    return reply.send(userProfileResponseSchema.parse({ profile }));
  });

  app.patch("/v1/users/me/profile", async (request, reply) => {
    const { userId } = getAuth(request);
    const user = await ensureUserFromClerkId(userId, deps.usersService, deps.env);
    const parsed = updateUserProfileRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      throw validationError("Invalid profile update", parsed.error.issues);
    }
    const profile = await deps.profileService.updateProfile(user.id, parsed.data);
    return reply.send(userProfileResponseSchema.parse({ profile }));
  });

  app.get("/v1/users/me/style-profile", async (request, reply) => {
    const { userId } = getAuth(request);
    const user = await ensureUserFromClerkId(userId, deps.usersService, deps.env);
    const styleProfile = await deps.profileService.getStyleProfile(user.id);
    return reply.send(styleProfileResponseSchema.parse({ styleProfile }));
  });

  app.patch("/v1/users/me/style-profile", async (request, reply) => {
    const { userId } = getAuth(request);
    const user = await ensureUserFromClerkId(userId, deps.usersService, deps.env);
    const parsed = updateStyleProfileRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      throw validationError("Invalid style profile", parsed.error.issues);
    }
    const styleProfile = await deps.profileService.updateStyleProfile(user.id, parsed.data);
    return reply.send(styleProfileResponseSchema.parse({ styleProfile }));
  });

  app.get("/v1/cities", async (_request, reply) => {
    const cities = await deps.profileService.listCities();
    return reply.send(z.object({ cities: z.array(citySchema) }).parse({ cities }));
  });
}

export type { ProfileRoutesDeps } from "@/modules/users/profile-routes.types.js";
