import { swipeExit, swipeThreshold } from "@closet/shared/wardrobe";
import { useLayoutEffect, useRef } from "react";
import { useWindowDimensions } from "react-native";
import { usePanGesture } from "react-native-gesture-handler";
import {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import type { DeckDecision, DeckProps } from "@/features/today/deck.types";
import { useSession } from "@/shared/session/session";
import { useReduceMotion } from "@/shared/ui/use-reduce-motion";

export function useDeck({ look, disabled, advance }: DeckProps) {
  const { c, lang } = useSession();
  const { height, width } = useWindowDimensions();
  const deckWidth = Math.max(120, Math.min(width, 760) - 24);
  const threshold = swipeThreshold(width);
  const reduce = useReduceMotion();
  const x = useSharedValue(0);
  const locked = useRef(false);
  const displayed = useRef(look.id);
  useLayoutEffect(() => {
    if (displayed.current === look.id) {
      return;
    }
    displayed.current = look.id;
    locked.current = false;
    x.set(0);
  }, [look.id, x]);

  function recover() {
    locked.current = false;
    x.set(withTiming(0, { duration: reduce ? 0 : 150, easing: Easing.out(Easing.cubic) }));
  }
  function decide(action: DeckDecision, distance = 0, speed = 0) {
    if (locked.current) {
      return;
    }
    if (disabled) {
      recover();
      return;
    }
    locked.current = true;
    const direction = action === "like" ? 1 : -1;
    const { travel, duration, ease } = swipeExit(deckWidth, distance, speed);
    function exit() {
      return new Promise<void>((resolve) => {
        const finish = () => resolve();
        if (reduce) {
          finish();
          return;
        }
        x.set(
          withTiming(direction * travel, { duration, easing: Easing.bezier(...ease) }, () => {
            "worklet";
            scheduleOnRN(finish);
          }),
        );
      });
    }
    advance(action, exit, recover);
  }
  const gesture = usePanGesture({
    enabled: !disabled,
    activeOffsetX: [-8, 8],
    failOffsetY: [-14, 14],
    maxPointers: 1,
    onUpdate: (event) => {
      "worklet";
      x.set(event.translationX);
    },
    onDeactivate: (event) => {
      "worklet";
      const distance = Math.abs(event.translationX);
      if (event.canceled || distance < threshold || distance <= Math.abs(event.translationY)) {
        x.set(withTiming(0, { duration: reduce ? 0 : 150, easing: Easing.out(Easing.cubic) }));
        return;
      }
      const right = event.translationX > 0;
      scheduleOnRN(
        decide,
        right ? "like" : "dislike",
        distance,
        ((right ? 1 : -1) * event.velocityX) / 1000,
      );
    },
  });
  const front = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() },
      {
        rotate: reduce
          ? "0deg"
          : interpolate(x.get(), [-deckWidth, deckWidth], [-2.5, 2.5], Extrapolation.CLAMP) + "deg",
      },
    ],
  }));
  const behind = useAnimatedStyle(() => ({
    transform: [
      {
        scale: reduce
          ? 1
          : interpolate(Math.abs(x.get()), [0, deckWidth], [0.95, 1], Extrapolation.CLAMP),
      },
    ],
  }));
  const like = useAnimatedStyle(() => ({
    opacity: interpolate(x.get(), [0, threshold, deckWidth * 0.8], [0, 1, 0], Extrapolation.CLAMP),
  }));
  const dislike = useAnimatedStyle(() => ({
    opacity: interpolate(-x.get(), [0, threshold, deckWidth * 0.8], [0, 1, 0], Extrapolation.CLAMP),
  }));
  return { c, lang, height, front, behind, like, dislike, decide, gesture };
}
