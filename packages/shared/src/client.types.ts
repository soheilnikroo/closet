import type {
  ShopCategory,
  ShopOffersResponse,
  OutfitCollection,
  CreateCollection,
  ManualOutfit,
  CollectionInput,
  SaveCollectionOutfit,
  CollectionDetail,
  Preferences,
  TryOnRequest,
  TryOnResult,
  City,
  ClothingCategoriesResponse,
  ClothingItemResponse,
  ClothingItemsResponse,
  ConfirmMediaRequest,
  ConfirmMediaResponse,
  CreateClothingItemRequest,
  UpdateClothingItemRequest,
  CreateRecommendationRequest,
  DiscoverGapsResponse,
  FeedbackRequest,
  FeedbackResponse,
  HealthResponse,
  MeResponse,
  MediaAssetResponse,
  OccasionsResponse,
  RecommendationsResponse,
  ReplaceItemRequest,
  ReplaceItemResponse,
  SampleCatalogResponse,
  StyleProfileResponse,
  StylistChatRequest,
  StylistChatResponse,
  TodayResponse,
  UpdateMeRequest,
  UpdateStyleProfileRequest,
  UpdateUserProfileRequest,
  UserProfileResponse,
  WeatherResponse,
} from "./index.js";

export type ApiClientOptions = {
  baseUrl: string;
  getToken: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
  offlineAccount?: string | null;
  offlineOnly?: boolean;
  fresh?: boolean;
};

export type ApiClient = {
  fresh: () => ApiClient;
  cached: <T>(path: string, parse: (data: unknown) => T) => T | undefined;
  listCollections: () => Promise<{ collections: OutfitCollection[] }>;
  createManualOutfit: (input: ManualOutfit) => Promise<{ collection: OutfitCollection }>;
  createCollection: (input: CreateCollection) => Promise<{ collection: OutfitCollection }>;
  getCollection: (id: string) => Promise<CollectionDetail>;
  updateCollection: (id: string, input: CollectionInput) => Promise<{ ok: true }>;
  saveCollectionOutfit: (id: string, input: SaveCollectionOutfit) => Promise<{ ok: true }>;

  getPreferences: () => Promise<{ preferences: Preferences }>;
  updatePreferences: (input: Partial<Preferences>) => Promise<{ preferences: Preferences }>;
  seedDemo: () => Promise<{ count: number }>;
  tryOn: (input: TryOnRequest) => Promise<TryOnResult>;
  getHealth: () => Promise<HealthResponse>;
  getMe: () => Promise<MeResponse>;
  updateMe: (input: UpdateMeRequest) => Promise<MeResponse>;
  getProfile: () => Promise<UserProfileResponse>;
  updateProfile: (input: UpdateUserProfileRequest) => Promise<UserProfileResponse>;
  getStyleProfile: () => Promise<StyleProfileResponse>;
  updateStyleProfile: (input: UpdateStyleProfileRequest) => Promise<StyleProfileResponse>;
  listCities: () => Promise<City[]>;
  listCategories: () => Promise<ClothingCategoriesResponse>;
  listItems: (filters?: {
    category?: string;
    color?: string;
    season?: string;
    style?: string;
  }) => Promise<ClothingItemsResponse>;
  createItem: (input: CreateClothingItemRequest) => Promise<ClothingItemResponse>;
  updateItem: (id: string, input: UpdateClothingItemRequest) => Promise<ClothingItemResponse>;
  deleteItem: (id: string) => Promise<void>;
  uploadMedia: (file: File | FormData, mode?: "attach") => Promise<MediaAssetResponse>;
  confirmMedia: (id: string, input: ConfirmMediaRequest) => Promise<ConfirmMediaResponse>;
  seedSampleCatalog: () => Promise<SampleCatalogResponse>;
  getToday: () => Promise<TodayResponse>;
  createRecommendations: (input?: CreateRecommendationRequest) => Promise<RecommendationsResponse>;
  submitFeedback: (id: string, input: FeedbackRequest) => Promise<FeedbackResponse>;
  replaceItem: (id: string, input: ReplaceItemRequest) => Promise<ReplaceItemResponse>;
  chat: (input: StylistChatRequest) => Promise<StylistChatResponse>;
  listOccasions: () => Promise<OccasionsResponse>;
  getWeather: (cityId?: string) => Promise<WeatherResponse>;
  getShopOffers: (category: ShopCategory) => Promise<ShopOffersResponse>;
  getDiscoverGaps: () => Promise<DiscoverGapsResponse>;
};
