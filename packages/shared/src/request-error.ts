import type { ApiErrorCode } from "@/contracts/errors/api-error.js";
import { resources } from "@/copy.js";

export class RequestError extends Error {
  constructor(
    readonly code: ApiErrorCode | "offline",
    message: string,
  ) {
    super(message);
  }
}

// Never display an exception, provider payload or transport diagnostic as UI copy.
export function requestErrorMessage(error: unknown, language: string) {
  const locale = language.startsWith("fa") ? "fa-IR" : "en-GB";
  const { common, requestError } = resources[locale].translation;
  if (!(error instanceof RequestError)) {
    return common.error;
  }
  switch (error.code) {
    case "offline":
      return requestError.offline;
    case "unauthorized":
      return requestError.login;
    case "not_found":
      return requestError.missing;
    case "validation_error":
      return requestError.invalid;
    case "rate_limited":
      return requestError.busy;
    case "media_processing_failed":
      return requestError.photo;
    case "service_unavailable":
      return requestError.unavailable;
    case "wardrobe_too_limited":
      return requestError.swap;
    default:
      return common.error;
  }
}
