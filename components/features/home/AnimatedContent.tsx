"use client";

import type { ReactNode } from "react";
import type { Variants } from "framer-motion";
import { motion } from "framer-motion";

const containerVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      staggerChildren: 0.1,
      duration: 0.8,
      ease: "easeOut",
    },
  },
};

interface AnimatedContentProps {
  children: ReactNode;
  className: string;
}

export default function AnimatedContent({
  children,
  className,
}: AnimatedContentProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {children}
    </motion.div>
  );
}
