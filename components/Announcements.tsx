"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import changelog from "@/data/changelog.json";
import autoLog from "@/data/auto-changelog.json";

type Entry = { date: string; title: string; items: string[] };

const manual = changelog as Entry[];
const auto = autoLog as Entry[];
const entries = [...manual, ...auto].sort((a, b) => b.date.localeCompare(a.date));

export default function Announcements() {
  const [dismissed, setDismissed] = useState(false);
  const latest = entries[0];

  if (!latest) return null;

  return (
    <AnimatePresence initial={false}>
      {!dismissed && (
        <motion.aside
          layout
          initial={{ opacity: 0, height: 0, y: -8 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0, y: -8 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="glass overflow-hidden rounded-3xl"
          aria-label="浮岛更新公告"
        >
          <div className="p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-gold/20 bg-gold/8 text-gold" aria-hidden>
                ✦
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] tracking-[0.28em] text-gold/75">ISLAND UPDATE</p>
                <h2 className="mt-1 font-display text-lg font-bold text-star">{latest.title}</h2>
                <p className="mt-1 text-[11px] text-moon/55">{latest.date}</p>
              </div>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="收起更新公告"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-moon/60 transition hover:bg-white/8 hover:text-star"
              >
                ✕
              </button>
            </div>

            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {latest.items.slice(0, 4).map((item, index) => (
                <li key={`${latest.date}-${index}`} className="rounded-xl border border-white/6 bg-white/4 px-3 py-2.5 text-xs leading-5 text-star/80">
                  {item}
                </li>
              ))}
            </ul>

            {entries.length > 1 && (
              <details className="group mt-3">
                <summary className="cursor-pointer list-none text-xs text-moon/60 transition hover:text-star">
                  查看往期更新 <span className="inline-block transition group-open:rotate-180" aria-hidden>⌄</span>
                </summary>
                <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
                  {entries.slice(1).map((entry) => (
                    <div key={`${entry.date}-${entry.title}`} className="rounded-xl border border-white/6 bg-white/3 p-3">
                      <p className="text-xs text-star/80">
                        {entry.title} <span className="text-moon/45">· {entry.date}</span>
                      </p>
                      <ul className="mt-1.5 space-y-1 text-[11px] leading-5 text-moon/65">
                        {entry.items.map((item, index) => (
                          <li key={index}>· {item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
