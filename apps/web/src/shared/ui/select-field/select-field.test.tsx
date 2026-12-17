import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SelectField } from "@/shared/ui/select-field/select-field.js";

afterEach(cleanup);

function setup(onValueChange = vi.fn()) {
  render(
    <SelectField label="Warmth" value="" onValueChange={onValueChange}>
      <option value="">Prefer not to say</option>
      <option value="1">Light & breezy</option>
      <option value="3">A little warmth</option>
      <option value="5">Cosy & warm</option>
    </SelectField>,
  );
  return { trigger: screen.getByRole("combobox", { name: /Warmth/ }), onValueChange };
}
describe("SelectField", () => {
  it("supports arrow navigation and commits with Enter", () => {
    const { trigger, onValueChange } = setup();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("1");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
  it("cancels on Escape without changing the value or bubbling to a parent dialog", () => {
    const { trigger, onValueChange } = setup();
    const escape = vi.fn();
    document.addEventListener("keydown", escape);
    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(escape).not.toHaveBeenCalled();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    document.removeEventListener("keydown", escape);
  });
  it("supports typeahead and pointer selection", () => {
    const { trigger, onValueChange } = setup();
    fireEvent.keyDown(trigger, { key: "c" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("5");
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("option", { name: "A little warmth" }));
    expect(onValueChange).toHaveBeenLastCalledWith("3");
  });
});
