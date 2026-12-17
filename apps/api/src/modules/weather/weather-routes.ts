import { weatherResponseSchema } from "@closet/shared";
import type { FastifyInstance } from "fastify";
import { z } from "zod";

import { ensureUserFromClerkId } from "@/modules/users/ensure-user.js";
import type { WeatherRoutesDeps } from "@/modules/weather/weather-routes.types.js";
import { getAuthFromRequest } from "@/shared/auth/index.js";
import { validationError } from "@/shared/errors/index.js";
import { parseQuery } from "@/shared/http/index.js";

const weatherQuerySchema = z.object({
  cityId: z.string().uuid().optional(),
});

export async function registerWeatherRoutes(
  app: FastifyInstance,
  deps: WeatherRoutesDeps,
): Promise<void> {
  const getAuth = deps.getAuth ?? getAuthFromRequest;

  app.get("/v1/weather", async (request, reply) => {
    const { userId } = getAuth(request);
    const user = await ensureUserFromClerkId(userId, deps.usersService, deps.env);
    const query = parseQuery(weatherQuerySchema, request.query);
    const profile = await deps.profileService.getProfile(user.id);
    const cityId = query.cityId ?? profile.cityId;
    if (!cityId) {
      return reply.send(weatherResponseSchema.parse({ weather: null }));
    }

    try {
      const weather = await deps.weatherService.getForCity(cityId);
      return reply.send(weatherResponseSchema.parse({ weather }));
    } catch (error) {
      throw validationError(error instanceof Error ? error.message : "Unable to fetch weather");
    }
  });
}

export type { WeatherRoutesDeps } from "@/modules/weather/weather-routes.types.js";
