import { describe, expect, it } from "vitest";

import { resources } from "@/copy.js";

function messageShape(value: unknown): unknown {
  if (typeof value === "string") {
    if (!value.trim()) {
      throw new Error("Empty locale message");
    }
    return (value.match(/{{[^}]+}}/g) ?? []).toSorted();
  }
  if (!value || typeof value !== "object") {
    throw new Error("Expected a message or group of messages");
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, messageShape(child)]),
  );
}

describe("shared translations", () => {
  it("provides the same messages and interpolation fields in English and Persian", () => {
    expect(messageShape(resources["fa-IR"])).toEqual(messageShape(resources["en-GB"]));
  });
});
