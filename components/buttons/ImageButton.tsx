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
import { Button } from "@/components/ui/button";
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
 * Uses outline variant consistent with LinkButton for visual harmony.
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
                        {/* Same styling template as the other buttons */}
                        <Button
                            variant="outline"
                            size="lg"
                            className={cn(
                                "flex min-h-13 h-auto w-full items-center rounded-xl px-3 py-2 transition-all duration-300 sm:px-5",
                                "whitespace-normal text-sm font-medium md:text-base",
                                "border-border/60 bg-muted hover:bg-muted/80 hover:border-primary/20",
                                "shadow-sm hover:shadow-md hover:shadow-primary/5",
                                "cursor-pointer group/link",
                                className
                            )}
                        >
                            {/* Icon section */}
                            {icon && (
                                <div className="flex items-center justify-center shrink-0 w-9 h-9 rounded-lg bg-primary/8 text-primary">
                                    <span className="[&>svg]:w-4.5 [&>svg]:h-4.5">
                                        {icon}
                                    </span>
                                </div>
                            )}

                            <span className="min-w-0 flex-1 whitespace-normal text-left leading-tight tracking-tight text-foreground">
                                {text}
                            </span>
                        </Button>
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