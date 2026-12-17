import { expect, it } from "vitest";

import { resources } from "@/copy.js";
import { RequestError, requestErrorMessage } from "@/request-error.js";

it("keeps server diagnostics out of both languages", () => {
  for (const locale of ["fa-IR", "en-GB"] satisfies Array<keyof typeof resources>) {
    const copy = resources[locale].translation;
    expect(requestErrorMessage(new Error("internal details"), locale)).toBe(copy.common.error);
    expect(requestErrorMessage(new RequestError("unauthorized", "internal details"), locale)).toBe(
      copy.requestError.login,
    );
    expect(requestErrorMessage(new RequestError("offline", "internal details"), locale)).toBe(
      copy.requestError.offline,
    );
  }
});
