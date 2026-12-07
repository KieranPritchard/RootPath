"use client"

import { motion } from "framer-motion";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

// Stores the types for the props
interface ImageButtonProps {
    text: string;
    image: string;
    altText: string;
    className?: string;
    icon?: React.ReactNode;
}

/**
 * ImageButton: Portfolio-style interactive button that opens a dialog.
 * Uses the same card styling as LinkButton for visual harmony.
 */
function ImageButton({ text, image, altText, icon, className }: ImageButtonProps) {
    return (
        <>
            {/* Displays an alert dialog */}
            <AlertDialog>
                {/* Animated container */}
                <motion.div
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full"
                >
                    {/* Trigger button for the dialog */}
                    <AlertDialogTrigger asChild>
                        {/* Same styling template as LinkButton and the WhatIDo cards */}
                        <button
                            type="button"
                            className={cn(
                                "group/link flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-xl border bg-muted/20 px-3 py-2 sm:px-5",
                                "text-sm font-medium md:text-base",
                                "transition-all duration-300 hover:border-primary",
                                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                                className
                            )}
                        >
                            {/* Icon section */}
                            {icon && (
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <span aria-hidden="true" className="[&>svg]:size-4.5">
                                        {icon}
                                    </span>
                                </div>
                            )}

                            {/* Text */}
                            <span className="min-w-0 flex-1 text-left leading-tight tracking-tight text-foreground">
                                {text}
                            </span>
                        </button>
                    </AlertDialogTrigger>
                </motion.div>

                {/* Content of the alert dialog once it renders */}
                <AlertDialogContent className="bg-card border-border/40 w-[calc(100vw-2rem)] sm:w-full max-h-[calc(100dvh-2rem)] overflow-y-auto data-[size=default]:max-w-[calc(100vw-2rem)] sm:data-[size=default]:max-w-md rounded-2xl shadow-2xl shadow-primary/10">
                    {/* Stores the header */}
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-foreground text-center text-lg font-bold tracking-tight">
                            {text}
                        </AlertDialogTitle>
                        <AlertDialogDescription className="sr-only">
                            {altText}
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    {/* Animated Image Reveal */}
                    <motion.div
                        className="flex justify-center py-4 w-full"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                    >
                        <img
                            src={image}
                            alt={altText}
                            className="w-[min(100%,70vw,calc(100dvh-16rem))] max-w-[320px] aspect-square object-contain rounded-xl shadow-sm"
                        />
                    </motion.div>

                    {/* Close button footer */}
                    <AlertDialogFooter className="sm:justify-center">
                        <AlertDialogAction className="bg-primary text-primary-foreground hover:bg-primary/85 min-w-30 rounded-xl font-medium">
                            Close
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

export default ImageButton;