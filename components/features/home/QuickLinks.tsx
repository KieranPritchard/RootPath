"use client";

import type { Variants } from "framer-motion";
import { motion } from "framer-motion";
import QuickLinkItem from "@/components/features/home/QuickLinkItem";
import type { LinkItem } from "@/types/link-item";

// Animation variants matching portfolio's staggered reveal
const textVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
        opacity: 1, 
        y: 0, 
        transition: { duration: 0.6, ease: "easeOut" } 
    },
};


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
        {/* Section Heading with Animated Divider */}
        <motion.div className="space-y-2" variants={textVariants}>
            <h2 className="scroll-m-20 text-xl md:text-2xl font-bold tracking-tight text-foreground leading-tight">
              My online presence, in one place.
            </h2>
            <motion.div 
                className="h-1 bg-primary rounded-full" 
                initial={{ width: 0 }}
                whileInView={{ width: 48 }}
                transition={{ delay: 0.4, duration: 0.8 }}
            />
        </motion.div>
      </div>

      <div className="custom-scrollbar flex flex-col gap-2 pr-2 pb-1 lg:max-h-62 lg:overflow-y-auto">
        {links.map((item) => (
          <motion.div key={item.id} variants={itemVariants}>
            <QuickLinkItem item={item} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
