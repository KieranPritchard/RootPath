"use client"

import { motion } from "framer-motion";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { publicUrl } from "@/lib/publicUrl";
import type { LinkItem } from "@/types/linkItem";

// Stores the types for the props
interface HeaderProps {
    className?: string;
    links: LinkItem[];
}

const socialLinkIds = new Set(["github", "linkedin", "x", "Credly"]);

function Header({ className, links }: HeaderProps) {
    const socialLinks = links.filter(
        (item): item is Extract<LinkItem, { type: "link" }> =>
            item.type === "link" && socialLinkIds.has(item.id)
    );

    return (
        <>
            <header className={cn(
                "mb-3 flex flex-col items-start justify-center gap-4 px-2 text-left",
                className
            )}>
                {/* Profile Image — circular with blue ring accent like portfolio */}
                <motion.div
                    className='flex shrink-0 justify-start'
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                >
                    {/* Displays the image of me */}
                    <Avatar className="w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 shadow-2xl shadow-primary/10 border-4 border-primary/15 ring-2 ring-primary/5 ring-offset-2 ring-offset-card">
                        <AvatarImage 
                            src={publicUrl("/images/profile/kieran-pritchard.jpg")}
                            alt="Kieran Pritchard" 
                            className="object-cover transition-transform duration-500 hover:scale-105"
                        />
                        <AvatarFallback className="text-2xl bg-muted text-muted-foreground">KP</AvatarFallback>
                    </Avatar>
                </motion.div>

                {/* Text Content — bold heading + accent bar matching portfolio style */}
                <motion.div 
                    className="flex w-full max-w-full flex-col items-start justify-center text-foreground"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                >
                    <div className="space-y-1.5">
                        <h1 className='scroll-m-20 text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight leading-[1.1] wrap-break-word'>
                            Kieran Pritchard
                        </h1>
                        <motion.div 
                            className="h-1 rounded-full bg-primary"
                            initial={{ width: 0 }}
                            whileInView={{ width: 60 }}
                            transition={{ delay: 0.6, duration: 1 }}
                        />
                    </div>

                    <span className='mt-2 text-sm font-medium tracking-tight text-muted-foreground md:text-base lg:text-lg'>
                        Ethical Hacker & Software Developer
                    </span>

                    {/* TODO: Make this a separate Social Links component */}
                    <nav aria-label="Social links" className="mt-3 flex flex-wrap justify-start gap-2">
                        {socialLinks.map((item) => (
                            <a
                                key={item.id}
                                href={item.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={item.text}
                                className="flex size-11 items-center justify-center rounded-xl border bg-muted/20 text-primary transition-all duration-300 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            >
                                <span aria-hidden="true" className="[&>svg]:size-5">
                                    {item.icon}
                                </span>
                            </a>
                        ))}
                    </nav>
                </motion.div>
            </header>
        </>
    );
}

export default Header;