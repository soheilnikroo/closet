import { discoverGapsResponseSchema, shopCategorySchema } from "@closet/shared";
import type { FastifyInstance } from "fastify";
import { z } from "zod";

import type { DiscoverRoutesDeps } from "@/modules/shopping/discover-routes.types.js";
import { createPublicShop } from "@/modules/shopping/public-shop.js";
import { demoOffers } from "@/modules/shopping/sample-products.js";
import { ensureUserFromClerkId } from "@/modules/users/ensure-user.js";
import { getAuthFromRequest } from "@/shared/auth/index.js";
import { usesMockAuth } from "@/shared/auth/provider.js";

export async function registerDiscoverRoutes(
  app: FastifyInstance,
  deps: DiscoverRoutesDeps,
): Promise<void> {
  const getAuth = deps.getAuth ?? getAuthFromRequest;

  const shop = createPublicShop();
  app.get("/v1/discover/offers", async (request, reply) => {
    const { userId } = getAuth(request);
    await ensureUserFromClerkId(userId, deps.usersService, deps.env);
    const query = z.object({ category: shopCategorySchema.default("basics") }).parse(request.query);
    if (usesMockAuth(deps.env)) {
      return reply.send({ offers: [], checkedAt: null, stale: false });
    }
    return reply.send(await shop.list(query.category));
  });
  app.get("/v1/discover/gaps", async (request, reply) => {
    const { userId } = getAuth(request);
    const user = await ensureUserFromClerkId(userId, deps.usersService, deps.env);
    const payload = await deps.discoverService.getGaps(user.id);
    if (payload.products?.length && usesMockAuth(deps.env)) {
      return reply.send(
        discoverGapsResponseSchema.parse({
          ...payload,
          products: payload.products.map((product) =>
            Object.assign({}, product, { demoOffer: demoOffers[product.id] }),
          ),
        }),
      );
    }
    return reply.send(discoverGapsResponseSchema.parse(payload));
  });
}

export type { DiscoverRoutesDeps } from "@/modules/shopping/discover-routes.types.js";
