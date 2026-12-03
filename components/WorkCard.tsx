"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import type { Work } from "@/lib/types";

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

export default function WorkCard({
  work,
  onSelect,
}: {
  work: Work;
  onSelect?: (work: Work) => void;
}) {
  const Comp = onSelect ? motion.button : motion.div;
  const interactiveProps = onSelect
    ? { type: "button" as const, onClick: () => onSelect(work), "aria-label": `查看作品：${work.title}` }
    : {};

  const card = (
    <Comp
      {...interactiveProps}
      variants={item}
      whileHover={{ y: -5 }}
      className="group h-full text-left"
    >
      <div className="glass card-glow relative h-full overflow-hidden rounded-3xl">
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={work.image}
            alt={work.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 560px"
            className="object-cover transition duration-700 group-hover:scale-[1.045]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-mist/75 via-transparent to-transparent" />
          <span className="absolute left-4 top-4 rounded-full border border-white/12 bg-void/45 px-2.5 py-1 text-[10px] tracking-[0.16em] text-star/85 backdrop-blur-md">
            {work.year}
          </span>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-lg font-bold tracking-wide text-star">{work.title}</h3>
            <span className="mt-0.5 text-sm text-moon/45 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-aurora" aria-hidden>
              ↗
            </span>
          </div>
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-moon/75">{work.description}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {work.tags.map((tag) => (
              <span key={tag} className="chip">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Comp>
  );

  // 首屏精选卡（无 onSelect）直接指向永久链接；宝库页仍由灯箱接管点击
  return onSelect ? card : <Link href={`/works/${work.slug}`} className="block h-full">{card}</Link>;
}
