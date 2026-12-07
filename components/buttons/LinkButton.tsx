"use client"

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

// Stores the props of the link button
interface LinkButtonProps {
    text: string;
    link: string;
    icon: React.ReactNode;
    className?: string;
}

/**
 * LinkButton: Portfolio-style navigation button with icon and subtle arrow.
 * Uses the same card styling as the WhatIDo cards.
 */
function LinkButton({ text, link, icon, className }: LinkButtonProps) {
    return (
        <>
            {/* Wraps the button in an animated container */}
            <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full"
            >
                {/* Link to where the button leads, styled the same as the WhatIDo cards */}
                <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                        "group/link flex min-h-13 w-full items-center gap-3 rounded-xl border bg-muted/20 px-3 py-2 sm:px-5",
                        "text-sm font-medium md:text-base",
                        "transition-all duration-300 hover:border-primary",
                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        className
                    )}
                >
                    {/* Icon section */}
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <span aria-hidden="true" className="[&>svg]:size-4.5">
                            {icon}
                        </span>
                    </div>

                    {/* Text */}
                    <span className="min-w-0 flex-1 text-left leading-tight tracking-tight text-foreground">
                        {text}
                    </span>

                    {/* Arrow indicator */}
                    <ArrowUpRight className="size-4 -translate-x-1 text-muted-foreground opacity-0 transition-all duration-200 group-hover/link:translate-x-0 group-hover/link:opacity-100" />
                </a>
            </motion.div>
        </>
    );
}

export default LinkButton;