"use client"

import { Download } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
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
 * Uses primary variant to match the portfolio's "Download Resume" CTA style.
 */
function DownloadButton({ file, fileName, text, className }: DownloadButtonProps) {
    return (
        <> 
            {/* ANimated container */}
            <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full"
            >
                {/* Displays the button */}
                <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className={cn(
                        "flex min-h-13 h-auto w-full items-center justify-between rounded-xl px-3 py-2 transition-all duration-300 sm:px-5",
                        "whitespace-normal text-sm font-medium md:text-base",
                        "border-border/60 bg-muted hover:bg-muted/80 hover:border-primary/20",
                        "shadow-sm hover:shadow-md hover:shadow-primary/5",
                        className
                    )}
                >
                    {/* Contains the link to download the file of choice */}
                    <a href={file} download={fileName} className="flex items-center w-full gap-3">
                        {/* Icon section */}
                        <div className="flex items-center justify-center shrink-0 w-9 h-9 rounded-lg bg-primary/8 text-primary">
                            <Download className="w-4.5 h-4.5" />
                        </div>

                        {/* Text */}
                        <span className="min-w-0 flex-1 whitespace-normal text-left leading-tight tracking-tight text-foreground">
                            {text}
                        </span>

                        {/* Spacer for balance */}
                        <div className="w-9 shrink-0" aria-hidden="true" />
                    </a>
                </Button>
            </motion.div>
        </>
    );
}

export default DownloadButton;