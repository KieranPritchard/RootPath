"use client";

import type { Variants } from "framer-motion";
import { motion } from "framer-motion";
import QuickLinkItem from "@/components/features/home/QuickLinkItem";
import type { LinkItem } from "@/types/link-item";

const itemVariants: Variants = {
  hidden: { opacity: 0, x: 10 },
  visible: { opacity: 1, x: 0 },
};

interface QuickLinksProps {
  links: LinkItem[];
}

export default function QuickLinks({ links }: QuickLinksProps) {
  return (
    <section className="flex flex-col gap-3 lg:col-span-5">
      <div className="hidden space-y-1 px-1 md:block">
        <div className="flex items-center gap-2.5">
          <div className="h-0.5 w-4 rounded-full bg-primary" />
          <span className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
            Quick Links
          </span>
        </div>
      </div>

      <div className="custom-scrollbar flex max-h-62 flex-col gap-2 overflow-y-auto pr-2 pb-1">
        {links.map((item) => (
          <motion.div key={item.id} variants={itemVariants}>
            <QuickLinkItem item={item} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
