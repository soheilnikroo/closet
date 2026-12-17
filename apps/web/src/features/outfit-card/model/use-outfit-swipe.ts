import { swipeExit, swipeThreshold } from "@closet/shared/wardrobe";
import { animate, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState, type PointerEvent, type MouseEvent } from "react";

import type { Choice, Props } from "@/features/outfit-card/model/use-outfit-swipe.types.js";
import type { SwipeOrigin } from "@/features/outfit-card/model/use-outfit-swipe.types.js";
import { SWIPE_RETURN_SECONDS } from "@/features/outfit-card/outfit-card.constants.js";

export function useOutfitSwipe({ enabled, onLike, onDislike, onAdvance, id, onRefill }: Props) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const [width, setWidth] = useState(() =>
    typeof window === "undefined" ? 375 : window.innerWidth,
  );
  const threshold = swipeThreshold(width);
  const rotate = useTransform(x, [-width, 0, width], reduce ? [0, 0, 0] : [-2.5, 0, 2.5]);
  const scale = useTransform(x, [-width, 0, width], [1, reduce ? 1 : 0.95, 1]);
  const origin = useRef<SwipeOrigin | null>(null);
  const moved = useRef(false);
  const locked = useRef(false);
  const [leaving, setLeaving] = useState(false);
  const current = useRef(id);
  useLayoutEffect(() => {
    current.current = id;
    // Swap the two layers and reset their motion values before the browser paints.
    x.jump(0);
    origin.current = null;
    moved.current = false;
    locked.current = false;
    setLeaving(false);
  }, [id, x]);
  const canSwipe = enabled && Boolean(onLike && onDislike);
  function reset() {
    origin.current = null;
    if (!locked.current) {
      if (x.get() === 0) {
        return;
      }
      void animate(x, 0, { duration: reduce ? 0 : SWIPE_RETURN_SECONDS, ease: "easeOut" });
    }
  }
  async function decide(choice: Choice, speed = 0) {
    const action = choice === "like" ? onLike : onDislike;
    if (!action || locked.current || !canSwipe) {
      reset();
      return;
    }
    locked.current = true;
    setLeaving(true);
    const direction = choice === "like" ? 1 : -1;
    const { travel, duration, ease } = swipeExit(
      window.innerWidth,
      Math.abs(x.get()),
      direction * speed,
    );
    const exit = async () => {
      if (!reduce) {
        await animate(x, direction * travel, { duration: duration / 1000, ease: [...ease] });
      }
    };
    try {
      // If the user swipes faster than the refill, keep the current outfit
      // in place until the next one is available underneath.
      if (onRefill) {
        const saved = await action();
        if (saved === false || current.current !== id) {
          return;
        }
        const refilled = await onRefill();
        if (!refilled || current.current !== id) {
          return;
        }
        await exit();
      } else {
        const [saved] = await Promise.all([action(), exit()]);
        if (saved === false) {
          return;
        }
      }
      if (current.current === id) {
        await onAdvance?.();
        // Let React promote the preview before checking for a failed refill.
        if (onAdvance && current.current === id) {
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        }
      }
    } finally {
      // The next render normally resets the deck. A failed request or an
      // unchanged recommendation needs a return animation instead.
      if (locked.current && current.current === id) {
        if (reduce) {
          x.jump(0);
        } else if (x.get() !== 0) {
          await animate(x, 0, { duration: SWIPE_RETURN_SECONDS, ease: "easeOut" });
        }
        locked.current = false;
        setLeaving(false);
      }
    }
  }
  const handlers = {
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      const primaryPress = event.isPrimary && event.button === 0;
      if (!canSwipe || locked.current || !primaryPress) {
        return;
      }
      setWidth(event.currentTarget.clientWidth);
      x.stop();
      moved.current = false;
      origin.current = { id: event.pointerId, left: event.clientX, top: event.clientY };
      // Preserve the original button as click target for a tap.
      if (event.target instanceof Element) {
        event.target.setPointerCapture?.(event.pointerId);
      }
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      const start = origin.current;
      if (!start || start.id !== event.pointerId) {
        return;
      }
      const dx = event.clientX - start.left;
      const dy = event.clientY - start.top;
      if (!moved.current) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) {
          return;
        }
        moved.current = true;
        if (Math.abs(dy) > Math.abs(dx)) {
          reset();
          return;
        }
      }
      x.set(dx);
    },
    onPointerUp(event: PointerEvent<HTMLDivElement>) {
      const start = origin.current;
      if (!start || start.id !== event.pointerId) {
        return;
      }
      origin.current = null;
      const dx = event.clientX - start.left;
      if (
        Math.abs(dx) >= swipeThreshold(event.currentTarget.clientWidth) &&
        Math.abs(dx) > Math.abs(event.clientY - start.top)
      ) {
        moved.current = true;
        const velocity = x.getVelocity() / 1000;
        x.set(dx);
        void decide(dx > 0 ? "like" : "dislike", velocity);
      } else {
        reset();
      }
    },
    onPointerCancel: reset,
    onLostPointerCapture(event: PointerEvent<HTMLDivElement>) {
      if (origin.current?.id === event.pointerId) {
        reset();
      }
    },
    onClickCapture(event: MouseEvent) {
      if (event.detail > 0 && moved.current) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
  };
  return {
    reduce,
    leaving,
    handlers,
    decide,
    x,
    rotate,
    threshold,
    scale,
  };
}
