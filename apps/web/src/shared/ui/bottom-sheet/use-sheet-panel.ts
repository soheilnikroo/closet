import { animate, useMotionValue, useIsPresent, useReducedMotion } from "motion/react";
import { useLayoutEffect, useEffectEvent, useRef, type PointerEvent } from "react";

import type { SheetDragStart } from "@/shared/ui/bottom-sheet/use-sheet-panel.types.js";

export function useSheetPanel(onClose: () => void, fullScreen = false) {
  const open = useIsPresent();
  const reduce = useReducedMotion();
  const y = useMotionValue(0);
  const close = useEffectEvent(onClose);
  const dialog = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!open) {
      return undefined;
    }
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const inertSiblings: Array<[HTMLElement, boolean]> = [];
    let branch = dialog.current?.parentElement;
    while (branch && branch !== document.body) {
      for (const sibling of Array.from(branch.parentElement?.children ?? [])) {
        if (
          sibling !== branch &&
          sibling instanceof HTMLElement &&
          !["SCRIPT", "STYLE", "LINK"].includes(sibling.tagName)
        ) {
          inertSiblings.push([sibling, sibling.inert]);
          sibling.inert = true;
        }
      }
      branch = branch.parentElement;
    }
    const panel = dialog.current;
    panel?.focus({ preventScroll: true });
    function handleKey(event: KeyboardEvent) {
      const panels = document.querySelectorAll('[role="dialog"]:not([aria-hidden=true])');
      if (panels[panels.length - 1] !== dialog.current) {
        return;
      }
      if (event.defaultPrevented) {
        return;
      }
      if (
        event.key === "Escape" &&
        dialog.current?.querySelector('[role="combobox"][aria-expanded="true"]')
      ) {
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
      if (event.key !== "Tab") {
        return;
      }
      const nodes = Array.from(
        dialog.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], summary, [tabindex="0"]',
        ) ?? [],
      ).filter((node) => node.getClientRects().length > 0);
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) {
        event.preventDefault();
        dialog.current?.focus();
        return;
      }
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === dialog.current)
      ) {
        event.preventDefault();
        last.focus();
      }
      if (
        !event.shiftKey &&
        (document.activeElement === last || !dialog.current?.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      for (const [sibling, inert] of inertSiblings) {
        sibling.inert = inert;
      }
      // React may restore focus to the exiting panel after layout cleanup.
      queueMicrotask(() => {
        if (document.activeElement === document.body || panel?.contains(document.activeElement)) {
          previous?.focus({ preventScroll: true });
        }
      });
    };
  }, [open]);

  const start = useRef<SheetDragStart | null>(null);
  function reset() {
    start.current = null;
    void animate(y, 0, { duration: reduce ? 0 : 0.14, ease: "easeOut" });
  }
  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    const draggable = open && !fullScreen;
    if (!draggable || !e.isPrimary || e.button !== 0) {
      return;
    }
    y.stop();
    start.current = { id: e.pointerId, top: e.clientY - y.get(), at: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (start.current?.id === e.pointerId) {
      y.set(Math.max(0, e.clientY - start.current.top));
    }
  }
  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const gesture = start.current;
    if (gesture?.id !== e.pointerId) {
      return;
    }
    const distance = e.clientY - gesture.top;
    start.current = null;
    const speed = distance / Math.max(1, e.timeStamp - gesture.at);
    const flickedDown = distance > 10 && speed > 0.48;
    if (distance > 64 || flickedDown) {
      onClose();
    } else {
      reset();
    }
  }
  function cancel(e: PointerEvent<HTMLDivElement>) {
    if (start.current?.id === e.pointerId) {
      reset();
    }
  }
  return {
    dialog,
    open,
    y,
    reduce,
    handle: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onLostPointerCapture: cancel,
      onPointerCancel: cancel,
    },
  };
}
