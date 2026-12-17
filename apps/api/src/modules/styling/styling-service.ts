import {
  styleTagSchema,
  type CreateRecommendationRequest,
  type Occasion,
  type Outfit,
  type Recommendation,
  type ReplaceItemRequest,
  type StyleProfile,
  type WeatherSnapshot,
} from "@closet/shared";
import { and, desc, eq, inArray } from "drizzle-orm";

import {
  clothingItemsTable,
  occasionsTable,
  outfitFeedbackTable,
  outfitItemsTable,
  outfitRecommendationsTable,
  outfitsTable,
} from "@/infrastructure/database/index.js";
import { candidatePieces } from "@/modules/styling/outfit-generator/candidate.utils.js";
import {
  generateOutfitCandidates,
  outfitSignature,
  type OutfitCandidate,
} from "@/modules/styling/outfit-generator/index.js";
import type { StylingService } from "@/modules/styling/styling-service.types.js";
import type { StylingServiceDeps } from "@/modules/styling/styling-service.types.js";
import {
  missingClothesMessage,
  templateExplanation,
} from "@/modules/styling/styling-service.utils.js";
import { HttpError, notFound, wardrobeTooLimited } from "@/shared/errors/index.js";

export function createStylingService(deps: StylingServiceDeps): StylingService {
  const { db, wardrobeService, profileService, weatherService, ai } = deps;

  async function loadOccasion(input: {
    occasionId?: string;
    occasionSlug?: string;
  }): Promise<Occasion | null> {
    if (input.occasionId) {
      const rows = await db
        .select()
        .from(occasionsTable)
        .where(eq(occasionsTable.id, input.occasionId))
        .limit(1);
      const row = rows[0];
      if (!row) {
        return null;
      }
      return {
        id: row.id,
        name: row.name,
        nameFa: row.nameFa,
        slug: row.slug,
        category: row.category,
        formalityLevel: row.formalityLevel,
        description: row.description,
      };
    }

    if (input.occasionSlug) {
      const rows = await db
        .select()
        .from(occasionsTable)
        .where(eq(occasionsTable.slug, input.occasionSlug))
        .limit(1);
      const row = rows[0];
      if (!row) {
        return null;
      }
      return {
        id: row.id,
        name: row.name,
        nameFa: row.nameFa,
        slug: row.slug,
        category: row.category,
        formalityLevel: row.formalityLevel,
        description: row.description,
      };
    }

    const everyday = await db
      .select()
      .from(occasionsTable)
      .where(eq(occasionsTable.slug, "everyday"))
      .limit(1);
    const row = everyday[0];
    if (!row) {
      return null;
    }
    return {
      id: row.id,
      name: row.name,
      nameFa: row.nameFa,
      slug: row.slug,
      category: row.category,
      formalityLevel: row.formalityLevel,
      description: row.description,
    };
  }

  async function recentSignatures(userId: string): Promise<Set<string>> {
    const recent = db
      .select({ id: outfitRecommendationsTable.outfitId })
      .from(outfitRecommendationsTable)
      .where(eq(outfitRecommendationsTable.userId, userId))
      .orderBy(desc(outfitRecommendationsTable.generatedAt))
      .limit(20);
    const pieces = await db
      .select({ outfitId: outfitItemsTable.outfitId, id: outfitItemsTable.clothingItemId })
      .from(outfitItemsTable)
      .where(inArray(outfitItemsTable.outfitId, recent));
    const groups = new Map<string, string[]>();
    for (const piece of pieces) {
      const ids = groups.get(piece.outfitId) ?? [];
      ids.push(piece.id);
      groups.set(piece.outfitId, ids);
    }
    return new Set([...groups.values()].map((ids) => outfitSignature(ids)));
  }

  async function dislikedItemIds(userId: string): Promise<Set<string>> {
    const disliked = db
      .select({ id: outfitRecommendationsTable.outfitId })
      .from(outfitFeedbackTable)
      .innerJoin(
        outfitRecommendationsTable,
        eq(outfitRecommendationsTable.id, outfitFeedbackTable.recommendationId),
      )
      .where(and(eq(outfitFeedbackTable.userId, userId), eq(outfitFeedbackTable.action, "dislike")))
      .orderBy(desc(outfitFeedbackTable.createdAt))
      .limit(30);
    const pieces = await db
      .selectDistinct({ id: outfitItemsTable.clothingItemId })
      .from(outfitItemsTable)
      .where(inArray(outfitItemsTable.outfitId, disliked));
    return new Set(pieces.map((piece) => piece.id));
  }

  async function persistCandidate(input: {
    userId: string;
    candidate: OutfitCandidate;
    recommendationType: Recommendation["recommendationType"];
    occasion: Occasion | null;
    weather: WeatherSnapshot | null;
    explanation: string;
    styleProfile: StyleProfile;
  }): Promise<Recommendation> {
    const style =
      input.candidate.top.styleTags[0] ?? input.styleProfile.preferredStyles[0] ?? "casual";

    const outfitRows = await db
      .insert(outfitsTable)
      .values({
        userId: input.userId,
        name: `${input.candidate.top.name} + ${input.candidate.bottom?.name ?? input.candidate.shoes.name}`.slice(
          0,
          160,
        ),
        description: input.explanation,
        style,
      })
      .returning();
    const outfit = outfitRows[0];
    if (!outfit) {
      throw new Error("Failed to create outfit");
    }

    const roles = candidatePieces(input.candidate).map((item, position) => ({
      clothingItemId: item.id,
      role: item.slot,
      position,
      item,
    }));

    await db.insert(outfitItemsTable).values(
      roles.map((role) => ({
        outfitId: outfit.id,
        clothingItemId: role.clothingItemId,
        role: role.role,
        position: role.position,
      })),
    );

    const recRows = await db
      .insert(outfitRecommendationsTable)
      .values({
        userId: input.userId,
        outfitId: outfit.id,
        recommendationType: input.recommendationType,
        occasionId: input.occasion?.id ?? null,
        weatherSnapshotId: input.weather?.id ?? null,
        score: input.candidate.score,
        explanation: input.explanation,
        algorithmVersion: "1.0",
      })
      .returning();
    const rec = recRows[0];
    if (!rec) {
      throw new Error("Failed to create recommendation");
    }

    const parsedStyle = styleTagSchema.safeParse(outfit.style);
    const outfitDto: Outfit = {
      id: outfit.id,
      name: outfit.name,
      description: outfit.description,
      style: parsedStyle.success ? parsedStyle.data : null,
      createdAt: outfit.createdAt.toISOString(),
      items: roles,
    };

    return {
      id: rec.id,
      outfit: outfitDto,
      recommendationType: rec.recommendationType,
      occasionId: rec.occasionId,
      occasionName: input.occasion?.name ?? null,
      score: rec.score,
      explanation: rec.explanation,
      weather: input.weather,
      generatedAt: rec.generatedAt.toISOString(),
    };
  }

  async function buildRecommendations(
    userId: string,
    input: CreateRecommendationRequest,
    recommendationType: Recommendation["recommendationType"],
    requestedStyles: StyleProfile["preferredStyles"] = [],
    swapRole?: ReplaceItemRequest["role"],
  ): Promise<{ primary: Recommendation; alternatives: Recommendation[] }> {
    const [items, styleProfile, profile] = await Promise.all([
      wardrobeService.listItems(userId),
      profileService.getStyleProfile(userId),
      profileService.getProfile(userId),
    ]);

    const [weather, occasion, recent, disliked] = await Promise.all([
      weatherService.getForUserCity(profile.cityId),
      loadOccasion(input),
      recentSignatures(userId),
      dislikedItemIds(userId),
    ]);
    const exclude = new Set(input.excludeItemIds ?? []);
    const required = new Set(input.requiredItemIds ?? []);

    const preferredStyles = [
      ...(requestedStyles.length ? requestedStyles : styleProfile.preferredStyles),
      ...(input.notes?.toLowerCase().includes("minimal")
        ? (["minimal"] satisfies StyleProfile["preferredStyles"])
        : []),
    ];

    const candidates = generateOutfitCandidates({
      items: swapRole
        ? items.filter((item) => item.slot === swapRole || required.has(item.id))
        : items,
      styleProfile,
      weather,
      occasionFormality: occasion?.formalityLevel ?? 2,
      preferredStyles,
      excludeItemIds: exclude,
      requiredItemIds: required,
      recentOutfitSignatures: recent,
      dislikedItemIds: disliked,
    }).filter(
      (candidate) => !swapRole || candidatePieces(candidate).some((item) => item.slot === swapRole),
    );

    if (candidates.length === 0) {
      if (swapRole) {
        throw wardrobeTooLimited(
          profile.preferredLanguage === "fa-IR"
            ? "برای تعویض این لباس، یک مورد دیگر از همین دسته به کمد اضافه کنید."
            : "Add another piece in this category to swap it.",
        );
      }
      throw wardrobeTooLimited(
        missingClothesMessage(items, profile.preferredLanguage) ??
          "No outfit matches these choices. Try including more clothes or changing your choices.",
      );
    }

    const locale = profile.preferredLanguage;
    const selected = candidates.slice(0, swapRole ? 1 : 3);
    const persisted: Recommendation[] = [];

    for (const [index, candidate] of selected.entries()) {
      const explanation = await ai.llm
        .explainOutfit({
          pieces: candidatePieces(candidate),
          itemNames: [
            candidate.top.name,
            candidate.bottom?.name,
            candidate.shoes.name,
            candidate.outerwear?.name,
            candidate.accessory?.name,
          ].filter((name): name is string => Boolean(name)),
          weatherSummary: weather
            ? `${weather.condition}, ${Math.round(weather.feelsLike)}°`
            : null,
          occasion: locale === "fa-IR" ? (occasion?.nameFa ?? null) : (occasion?.name ?? null),
          locale,
        })
        .catch(() =>
          templateExplanation(
            candidate,
            weather,
            locale === "fa-IR" ? (occasion?.nameFa ?? null) : (occasion?.name ?? null),
            locale,
          ),
        );

      persisted.push(
        await persistCandidate({
          userId,
          candidate,
          recommendationType: index === 0 ? recommendationType : "alternative",
          occasion,
          weather,
          explanation,
          styleProfile,
        }),
      );
    }

    const primary = persisted[0];
    if (!primary) {
      throw wardrobeTooLimited();
    }

    return {
      primary,
      alternatives: persisted.slice(1),
    };
  }

  return {
    async listOccasions() {
      const rows = await db.select().from(occasionsTable);
      return rows.map((row) => ({
        id: row.id,
        name: row.name,
        nameFa: row.nameFa,
        slug: row.slug,
        category: row.category,
        formalityLevel: row.formalityLevel,
        description: row.description,
      }));
    },

    async getToday(userId) {
      const items = await wardrobeService.listItems(userId);
      const profile = await profileService.getProfile(userId);
      const weather = await weatherService.getForUserCity(profile.cityId);

      const message = missingClothesMessage(items, profile.preferredLanguage);
      if (message) {
        return {
          primary: null,
          alternatives: [],
          weather,
          wardrobeItemCount: items.length,
          message,
        };
      }

      const built = await buildRecommendations(userId, {}, "daily");
      return {
        primary: built.primary,
        alternatives: built.alternatives,
        weather,
        recentPieceIds: items
          .filter(
            (item) => item.lastWornAt && Date.parse(item.lastWornAt) >= Date.now() - 7 * 86400000,
          )
          .map((item) => item.id),
        wardrobeItemCount: items.length,
        message: null,
      };
    },

    createRecommendations(userId, input) {
      const byOccasion = !input.regenerate && (input.occasionId || input.occasionSlug);
      return buildRecommendations(userId, input, byOccasion ? "occasion" : "daily");
    },

    async submitFeedback(userId, recommendationId, input) {
      const rows = await db
        .select()
        .from(outfitRecommendationsTable)
        .where(
          and(
            eq(outfitRecommendationsTable.id, recommendationId),
            eq(outfitRecommendationsTable.userId, userId),
          ),
        )
        .limit(1);
      if (!rows[0]) {
        throw notFound("Recommendation not found");
      }

      const feedback = {
        userId,
        recommendationId,
        action: input.action,
        reason: input.reason ?? null,
      };
      if (input.action !== "worn") {
        await db.insert(outfitFeedbackTable).values(feedback);
        return;
      }
      const outfitId = rows[0].outfitId;
      await db.transaction(async (tx) => {
        const pieces = tx
          .select({ id: outfitItemsTable.clothingItemId })
          .from(outfitItemsTable)
          .where(eq(outfitItemsTable.outfitId, outfitId));
        await tx
          .update(clothingItemsTable)
          .set({ lastWornAt: new Date() })
          .where(inArray(clothingItemsTable.id, pieces));
        await tx.insert(outfitFeedbackTable).values(feedback);
      });
    },

    async replaceItem(userId, recommendationId, input) {
      const rows = await db
        .select()
        .from(outfitRecommendationsTable)
        .where(
          and(
            eq(outfitRecommendationsTable.id, recommendationId),
            eq(outfitRecommendationsTable.userId, userId),
          ),
        )
        .limit(1);
      const rec = rows[0];
      if (!rec) {
        throw notFound("Recommendation not found");
      }

      const currentItems = await db
        .select()
        .from(outfitItemsTable)
        .where(eq(outfitItemsTable.outfitId, rec.outfitId));

      if (
        !currentItems.some(
          (item) => item.clothingItemId === input.clothingItemId && item.role === input.role,
        )
      ) {
        throw notFound("Outfit piece not found");
      }
      const keepIds = currentItems
        .filter((item) => item.role !== input.role)
        .map((item) => item.clothingItemId);

      const exclude = new Set(
        currentItems.filter((item) => item.role === input.role).map((item) => item.clothingItemId),
      );

      const built = await buildRecommendations(
        userId,
        {
          excludeItemIds: [...exclude],
          requiredItemIds: keepIds,
          occasionId: rec.occasionId ?? undefined,
          regenerate: true,
        },
        rec.occasionId ? "occasion" : "daily",
        [],
        input.role,
      );

      return built.primary;
    },

    async chat(userId, input) {
      const profile = await profileService.getProfile(userId);
      const locale = input.locale ?? profile.preferredLanguage;
      const items = await wardrobeService.listItems(userId);
      const missingMessage = missingClothesMessage(items, locale);
      if (missingMessage) {
        return {
          reply: missingMessage,
          constraints: { occasionSlug: null, excludeItemIds: [], preferredStyles: [], notes: null },
          recommendations: [],
        };
      }
      const intent = await ai.llm.parseStylistIntent(input.message, locale);
      const excludeItemIds = items
        .filter((item) =>
          intent.excludeKeywords.some(
            (keyword) =>
              item.categorySlug.includes(keyword.toLowerCase()) ||
              item.name.toLowerCase().includes(keyword.toLowerCase()) ||
              item.primaryColor.toLowerCase() === keyword.toLowerCase(),
          ),
        )
        .map((item) => item.id);

      let recommendations: Recommendation[] = [];
      try {
        const built = await buildRecommendations(
          userId,
          {
            occasionSlug: intent.occasionSlug ?? undefined,
            excludeItemIds,
            notes: intent.notes ?? input.message,
          },
          "chat",
          intent.preferredStyles.flatMap((style) => {
            const parsed = styleTagSchema.safeParse(style);
            if (parsed.success) {
              return [parsed.data];
            }
            return [];
          }),
        );
        recommendations = [built.primary, ...built.alternatives].slice(0, 2);
      } catch (error) {
        if (!(error instanceof HttpError) || error.code !== "wardrobe_too_limited") {
          throw error;
        }
        recommendations = [];
      }

      let reply: string;
      if (recommendations.length > 0) {
        if (locale === "fa-IR") {
          reply = `بر اساس کمد شما، این ترکیب‌ها را پیشنهاد می‌کنم.`;
        } else {
          reply = `Based on your wardrobe, here are combinations that fit your request.`;
        }
      } else if (locale === "fa-IR") {
        reply = `هنوز لباس کافی برای این درخواست ندارید. یک لباس یک‌تکه یا یک بالاپوش و شلوار را با کفش امتحان کنید.`;
      } else {
        reply = `Your wardrobe is still too limited for that request. Try a one-piece or a top and bottom with shoes.`;
      }

      return {
        reply,
        constraints: {
          occasionSlug: intent.occasionSlug,
          excludeItemIds,
          preferredStyles: intent.preferredStyles,
          notes: intent.notes,
        },
        recommendations,
      };
    },
  };
}

export type { StylingService } from "@/modules/styling/styling-service.types.js";
