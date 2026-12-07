"use client"

import { Download } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Stores the props for the download button
interface DownloadButtonProps {
    file: string;
    fileName: string;
    text: string;
    icon?: React.ReactNode;
    className?: string;
}

/**
 * DownloadButton: Portfolio-style download button.
 * Uses the same card styling as LinkButton and ImageButton.
 */
function DownloadButton({ file, fileName, text, className }: DownloadButtonProps) {
    return (
        <>
            {/* Animated container */}
            <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full"
            >
                {/* Contains the link to download the file of choice, styled the same as the other buttons */}
                <a
                    href={file}
                    download={fileName}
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
                        <Download aria-hidden="true" className="size-4.5" />
                    </div>

                    {/* Text */}
                    <span className="min-w-0 flex-1 text-left leading-tight tracking-tight text-foreground">
                        {text}
                    </span>

                    {/* Spacer for balance */}
                    <div className="w-9 shrink-0" aria-hidden="true" />
                </a>
            </motion.div>
        </>
    );
}

export default DownloadButton;