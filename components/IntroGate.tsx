"use client";
/* eslint-disable react-hooks/set-state-in-effect -- 首次访问状态只能在客户端挂载后读取 */

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const INTRO_KEY = "fudao-intro-seen-v1";
const INTRO_DURATION = 5200;
const PARTICLE_COUNT = 14;

export default function IntroGate() {
  const [show, setShow] = useState(false);
  const reduceMotion = Boolean(useReducedMotion());

  const dismiss = useCallback(() => {
    setShow(false);
    try {
      window.localStorage.setItem(INTRO_KEY, "1");
    } catch {}
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = window.localStorage.getItem(INTRO_KEY) === "1";
    } catch {}
    if (seen || reduced) return;

    setShow(true);
    const timer = window.setTimeout(dismiss, INTRO_DURATION);
    return () => window.clearTimeout(timer);
  }, [dismiss]);

  useEffect(() => {
    if (!show) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="first-visit-intro"
          role="dialog"
          aria-modal="true"
          aria-label="欢迎来到浮岛"
          className="fixed inset-0 z-[60] overflow-hidden bg-void"
          onClick={dismiss}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, filter: "blur(10px)" }}
          transition={{ duration: reduceMotion ? 0.15 : 0.65, ease: "easeInOut" }}
        >
          <div aria-hidden className="absolute inset-0">
            <motion.div
              className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-aurora/20 blur-[90px]"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: [0.4, 1.25, 1], opacity: [0, 0.8, 0.45] }}
              transition={{ duration: 3.4, ease: "easeOut" }}
            />
            <motion.div
              className="absolute -right-24 top-1/4 h-64 w-64 rounded-full bg-nebula/15 blur-[100px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              transition={{ duration: 2, delay: 0.4 }}
            />
            <motion.div
              className="absolute -left-24 bottom-1/4 h-64 w-64 rounded-full bg-gold/10 blur-[100px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.65 }}
              transition={{ duration: 2, delay: 0.7 }}
            />
          </div>

          {!reduceMotion &&
            Array.from({ length: PARTICLE_COUNT }).map((_, index) => {
              const angle = (index / PARTICLE_COUNT) * Math.PI * 2;
              const radius = 150 + (index % 4) * 42;
              return (
                <motion.span
                  key={index}
                  aria-hidden
                  className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-star shadow-[0_0_12px_3px_rgba(142,162,255,0.75)]"
                  initial={{ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, opacity: 0, scale: 0 }}
                  animate={{ x: 0, y: 0, opacity: [0, 1, 0], scale: [0, 1.6, 0] }}
                  transition={{ duration: 2.1, delay: 0.15 + index * 0.045, times: [0, 0.42, 1], ease: "easeInOut" }}
                />
              );
            })}

          <div className="relative flex min-h-full flex-col items-center justify-center px-6 pb-16 pt-10 text-center">
            <motion.div
              className="relative w-44 sm:w-60"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.72, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.1, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="absolute inset-0 -z-10 rounded-full bg-aurora/20 blur-3xl" aria-hidden />
              <Image
                src="/images/floating-island.svg"
                alt="漂浮在星海中的浮岛"
                width={640}
                height={480}
                priority
                className="h-auto w-full drop-shadow-[0_0_35px_rgba(142,162,255,0.35)]"
              />
            </motion.div>

            <motion.p
              className="mt-5 text-[10px] tracking-[0.42em] text-gold/85"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.35 }}
            >
              WELCOME ABOARD
            </motion.p>

            <motion.h1
              className="gradient-text text-glow font-display mt-3 text-5xl font-black tracking-[0.24em] sm:text-7xl"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { delayChildren: 1.55, staggerChildren: 0.14 } } }}
            >
              {"浮岛".split("").map((character, index) => (
                <motion.span
                  key={index}
                  className="inline-block"
                  variants={{
                    hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
                    show: {
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      transition: { duration: 0.75, ease: [0.2, 0.7, 0.2, 1] },
                    },
                  }}
                >
                  {character}
                </motion.span>
              ))}
            </motion.h1>

            <motion.p
              className="mt-4 text-xs tracking-[0.2em] text-moon/75 sm:text-sm"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 2.25 }}
            >
              一座漂在星海里的个人小岛
            </motion.p>

            <motion.div
              className="mt-8 h-px w-40 overflow-hidden rounded-full bg-white/10 sm:w-52"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.5, duration: 0.4 }}
              aria-hidden
            >
              <motion.div
                className="h-full origin-left bg-gradient-to-r from-aurora via-nebula to-gold"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: (INTRO_DURATION - 2300) / 1000, ease: "linear" }}
              />
            </motion.div>

            <motion.button
              type="button"
              onClick={dismiss}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-5 py-2.5 text-xs tracking-[0.14em] text-moon/85 backdrop-blur-md transition hover:border-aurora/40 hover:bg-aurora/10 hover:text-star"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 2.7 }}
            >
              进入浮岛 <span aria-hidden>→</span>
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
