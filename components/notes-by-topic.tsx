"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import { ChipGroup } from "@/components/arc/chip-group/chip-group";
import { motionTokens } from "@/components/arc/lib/motion-tokens";
import { NoteList, type NoteSummary } from "@/components/note-list";
import { plural } from "@/lib/utils";

export type TopicGroup = { slug: string; name: string; notes: NoteSummary[] };

/** Every topic with its notes. Chips narrow the page to the chosen topics; with none chosen, every topic shows. */
export function NotesByTopic({ groups }: { groups: TopicGroup[] }) {
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState<string[]>([]);
  const shown = selected.length ? groups.filter((group) => selected.includes(group.slug)) : groups;

  return (
    <>
      <div className="mb-10">
        <ChipGroup
          label="Filter by topic"
          options={groups.map((group) => ({ value: group.slug, label: group.name }))}
          value={selected}
          onValueChange={setSelected}
          maxVisible={12}
        />
      </div>
      <div className="space-y-12">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((group) => (
            <motion.section
              key={group.slug}
              id={group.slug}
              aria-labelledby={`topic-${group.slug}`}
              layout={reduce ? false : "position"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: reduce ? 0 : motionTokens.duration.exit } }}
              transition={reduce ? { duration: 0 } : motionTokens.spring.smooth}
              className="scroll-mt-20"
            >
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 id={`topic-${group.slug}`} className="text-xl font-medium">
                  {group.name}
                </h2>
                <span className="text-sm text-muted-foreground tabular-nums">{plural(group.notes.length)}</span>
              </div>
              <NoteList notes={group.notes} />
            </motion.section>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
