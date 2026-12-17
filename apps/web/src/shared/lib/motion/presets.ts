import type { Transition, MotionProps } from "motion/react";
export const motionDurations = {
  short1: 0.05,
  short2: 0.1,
  short3: 0.15,
  short4: 0.2,
  medium1: 0.25,
  medium2: 0.3,
  medium3: 0.35,
  medium4: 0.4,
  long1: 0.45,
  long2: 0.5,
};

export const motionEasings = {
  standard: [0.2, 0, 0, 1] satisfies [number, number, number, number],
  emphasized: [0.2, 0, 0, 1] satisfies [number, number, number, number],
  emphasizedDecelerate: [0.05, 0.7, 0.1, 1] satisfies [number, number, number, number],
  emphasizedAccelerate: [0.3, 0, 0.8, 0.15] satisfies [number, number, number, number],
};

export const softSpring: Transition = {
  type: "spring",
  stiffness: 520,
  damping: 32,
  mass: 0.8,
};

export const snappySpring: Transition = {
  type: "spring",
  stiffness: 640,
  damping: 36,
  mass: 0.7,
};

export const fadeUp: MotionProps = {
  initial: false,
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: {
    duration: motionDurations.medium2,
    ease: motionEasings.emphasizedDecelerate,
  },
};

export const scaleTap = {
  whileTap: { scale: 0.98 },
  transition: softSpring,
};

export const pressableCard = {
  whileHover: { y: -2, transition: softSpring },
  whileTap: { scale: 0.985, transition: snappySpring },
};

export const staggerContainer: MotionProps = {
  initial: false,
  animate: "show",
  variants: {
    hidden: { opacity: 1 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.025 },
    },
  },
};

export const staggerItem = {
  variants: {
    hidden: { opacity: 1, y: 6 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: motionDurations.medium1,
        ease: motionEasings.emphasizedDecelerate,
      },
    },
  },
};
