"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";

import { motionTokens } from "@/components/arc/lib/motion-tokens";
import { plural } from "@/lib/utils";

export type Topic = { slug: string; name: string; count: number };

/**
 * Every tag as a row whose bar is as long as its share of notes. The bars grow once, when the list first scrolls into view.
 * They start at scaleX(0) in both server and client renders, so hydration matches; reduced motion jumps straight to the end.
 */
export function TopicIndex({ topics }: { topics: Topic[] }) {
  const reduce = useReducedMotion();
  const max = Math.max(1, ...topics.map((topic) => topic.count));

  return (
    <ul className="grid gap-x-10 md:grid-cols-2">
      {topics.map((topic, index) => (
        <li key={topic.slug} className="border-b">
          <Link
            href={`/tags/${topic.slug}`}
            className="group grid min-h-12 grid-cols-[minmax(0,9rem)_minmax(0,1fr)_5rem] items-center gap-4 py-2"
          >
            <span className="truncate text-base font-medium text-foreground group-hover:underline underline-offset-4">{topic.name}</span>
            <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <motion.span
                className="block h-full origin-left rounded-full bg-(--accent)"
                style={{ width: `${(topic.count / max) * 100}%` }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 1 }}
                transition={reduce ? { duration: 0 } : { ...motionTokens.spring.smooth, delay: Math.min(index * motionTokens.stagger.item, 0.4) }}
              />
            </span>
            <span className="text-right text-sm text-muted-foreground tabular-nums">{plural(topic.count)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
