"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { motionTokens } from "@/components/arc/lib/motion-tokens";

/**
 * The page's one orchestrated moment: hero lines rise in one after another on first load.
 * Every line starts from the same state on the server and the client, so hydration never disagrees.
 */
export function HomeHero({ lines }: { lines: ReactNode[] }) {
  const reduce = useReducedMotion();
  return (
    <>
      {lines.map((line, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reduce
              ? { duration: 0 }
              : { duration: motionTokens.duration.considered, ease: [...motionTokens.ease.enter], delay: index * motionTokens.stagger.line }
          }
        >
          {line}
        </motion.div>
      ))}
    </>
  );
}
