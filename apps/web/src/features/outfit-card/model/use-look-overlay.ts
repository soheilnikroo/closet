import { useCallback, useEffect, useRef, useState } from "react";

/** Touch or click the empty canvas to show the tools again. Keyboard users keep them. */
export function useLookOverlay(active: boolean) {
  const [quiet, setQuiet] = useState(active);
  const timer = useRef<number | undefined>(undefined);
  const reveal = useCallback(() => {
    setQuiet(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setQuiet(true), 3900);
  }, []);
  useEffect(() => {
    if (!active) {
      return undefined;
    }
    function keyboard(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      window.clearTimeout(timer.current);
      setQuiet(false);
    }
    function pointer(event: PointerEvent) {
      if (
        !(event.target instanceof Element) ||
        !event.target.closest(".look-context, .look-tools, .wear-look, [role=dialog]")
      ) {
        return;
      }
      reveal();
    }
    function tap(event: MouseEvent) {
      if (
        event.target instanceof Element &&
        event.target.closest(".drag-area") &&
        !event.target.closest(".outfit-piece button")
      ) {
        reveal();
      }
    }
    document.addEventListener("keydown", keyboard);
    document.addEventListener("pointerdown", pointer);
    document.addEventListener("click", tap);
    return () => {
      window.clearTimeout(timer.current);
      document.removeEventListener("keydown", keyboard);
      document.removeEventListener("pointerdown", pointer);
      document.removeEventListener("click", tap);
    };
  }, [active, reveal]);
  return { quiet, reveal };
}
