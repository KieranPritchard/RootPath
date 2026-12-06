"use client";

import { SocialMediaPost } from "@/types/socialMediaPost";
import { SocialMediaPostStatus } from "@/types/socialMediaPostStatus";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardFooter,
    CardContent,
} from "@/components/ui/card";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { dateFormat } from "@/lib/dateFormat";
import { publicUrl } from "@/lib/publicUrl";
import { ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface SocialPostsProps {
    /** Maximum number of posts to show */
    limit?: number;
}

export default function SocialMediaPosts({ limit = 3 }: SocialPostsProps) {
    // Stores the current status of the social media posts
    const [state, setState] = useState<SocialMediaPostStatus>({ status: "loading" })
    const [attempt, setAttempt] = useState(0);

    // Fetch the social media posts from the API
    useEffect(() => {
        // Create an AbortController to allow aborting the fetch request if the component unmounts
        const controller = new AbortController();

        // Fetch the social media posts from the API
        fetch(publicUrl("/social-posts"), { signal: controller.signal })
        // Handle the response and update the state accordingly
        .then((res) => {
            if (!res.ok) throw new Error(`Request failed: ${res.status}`);
            return res.json() as Promise<SocialMediaPost[]>;
        })
        // If the fetch is successful, update the state to "success" with the posts, limited to the specified number
        .then((posts) => setState({ status: "success", posts: posts.slice(0, limit) }))
        // If there is an error, update the state to "error" unless the error is an AbortError
        .catch((err) => {
            if (err.name !== "AbortError") setState({ status: "error" });
        });

        return () => controller.abort();
    }, [limit, attempt]);

    // Render different UI based on the current state
    if (state.status === "loading") {
        return (
            <section className="flex flex-col gap-3" aria-busy="true" aria-label="Loading posts">
                <div className="space-y-1 px-1">
                    <div className="flex items-center gap-2.5">
                        <div className="h-0.5 w-4 rounded-full bg-primary" />
                        <span className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
                            Social
                        </span>
                    </div>
                    <h2 className="text-xl font-bold leading-tight tracking-tight text-foreground md:text-2xl">
                        Latest from X
                    </h2>
                    <motion.div
                        className="h-1 rounded-full bg-primary"
                        initial={{ width: 0 }}
                        whileInView={{ width: 48 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                    />
                </div>
                <div className="grid gap-3">
                    {Array.from({ length: Math.min(limit, 4) }).map((_, i) => (
                        <Card key={i} className="gap-4 p-5">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-20 w-full" />
                            <Skeleton className="h-4 w-1/2" />
                        </Card>
                    ))}
                </div>
            </section>
        );
    }

    if (state.status === "error") {
        return (
            <section className="flex flex-col gap-3">
                <div className="space-y-1 px-1">
                    <div className="flex items-center gap-2.5">
                        <div className="h-0.5 w-4 rounded-full bg-primary" />
                        <span className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
                            Social
                        </span>
                    </div>
                    <h2 className="text-xl font-bold leading-tight tracking-tight text-foreground md:text-2xl">
                        Latest from X
                    </h2>
                    <motion.div
                        className="h-1 rounded-full bg-primary"
                        initial={{ width: 0 }}
                        whileInView={{ width: 48 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                    />
                </div>
                <Card className="items-start gap-3 p-5">
                    <p className="text-sm text-muted-foreground">
                        Posts couldn&rsquo;t be loaded. Check your connection and try again.
                    </p>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setState({ status: "loading" });
                            setAttempt((n) => n + 1);
                        }}
                    >
                        Try again
                    </Button>
                </Card>
            </section>
        );
    }

    if (state.posts.length === 0) {
        return (
            <section className="flex flex-col gap-3">
                <div className="space-y-1 px-1">
                    <div className="flex items-center gap-2.5">
                        <div className="h-0.5 w-4 rounded-full bg-primary" />
                        <span className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
                            Social
                        </span>
                    </div>
                    <h2 className="text-xl font-bold leading-tight tracking-tight text-foreground md:text-2xl">
                        Latest from X
                    </h2>
                    <motion.div
                        className="h-1 rounded-full bg-primary"
                        initial={{ width: 0 }}
                        whileInView={{ width: 48 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                    />
                </div>
                <p className="px-1 text-sm text-muted-foreground">No posts to show yet.</p>
            </section>
        );
    }

    return (
        <section className="flex flex-col gap-3">
            <div className="space-y-1 px-1">
                <div className="flex items-center gap-2.5">
                    <div className="h-0.5 w-4 rounded-full bg-primary" />
                    <span className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
                        Social
                    </span>
                </div>
                <h2 className="text-xl font-bold leading-tight tracking-tight text-foreground md:text-2xl">
                    Latest from X
                </h2>
                <motion.div
                    className="h-1 rounded-full bg-primary"
                    initial={{ width: 0 }}
                    whileInView={{ width: 48 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                />
            </div>

            <ul className="grid gap-3">
                {state.posts.map((post) => (
                    <li key={post.url} className="flex">
                        <Card className="w-full gap-0 overflow-hidden rounded-2xl border py-0 shadow-sm transition-colors hover:border-primary/25">
                            <div className="flex items-center gap-3 px-4 pt-4">
                                <Avatar className="size-10 border border-border">
                                    <AvatarImage
                                        src={publicUrl("/images/profile/kieran-pritchard.jpg")}
                                        alt=""
                                    />
                                    <AvatarFallback>KP</AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold leading-5 text-foreground">
                                        Kieran Pritchard
                                    </p>
                                    <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                                        <span className="truncate">@{post.handle}</span>
                                        <span aria-hidden="true">·</span>
                                        <time dateTime={post.date} className="shrink-0">
                                            {dateFormat.format(new Date(post.date))}
                                        </time>
                                    </div>
                                </div>
                            </div>

                            <CardContent className="px-4 pt-3 pb-4">
                                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                                    {post.text}
                                </p>
                                {post.media.map((attachment) =>
                                    attachment.kind === "video" ? (
                                        <video
                                            key={attachment.url}
                                            controls
                                            playsInline
                                            preload="metadata"
                                            aria-label="Video attached to post"
                                            className="mt-3 max-h-96 w-full rounded-xl border bg-black"
                                        >
                                            <source
                                                src={attachment.url}
                                                type={attachment.mimeType}
                                            />
                                            Your browser does not support embedded video.
                                        </video>
                                    ) : (
                                        <img
                                            key={attachment.url}
                                            src={attachment.url}
                                            alt=""
                                            loading="lazy"
                                            className="mt-3 max-h-96 w-full rounded-xl border object-cover"
                                        />
                                    )
                                )}
                                {post.linkPreviews.map((link) => (
                                    <a
                                        key={link.url}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-3 block overflow-hidden rounded-xl border bg-muted/20 transition-colors hover:border-primary/30"
                                    >
                                        {link.image && (
                                            <img
                                                src={link.image}
                                                alt=""
                                                loading="lazy"
                                                className="aspect-[1.91/1] w-full border-b object-cover"
                                            />
                                        )}
                                        <div className="flex items-start gap-3 p-3">
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs text-muted-foreground">
                                                    {link.host}
                                                </p>
                                                <p className="mt-1 line-clamp-2 text-sm font-semibold text-foreground">
                                                    {link.title}
                                                </p>
                                                {link.description && (
                                                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                                        {link.description}
                                                    </p>
                                                )}
                                            </div>
                                            <ExternalLink
                                                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                                                aria-hidden="true"
                                            />
                                        </div>
                                    </a>
                                ))}
                            </CardContent>

                            <CardFooter className="border-t px-4 py-2.5">
                                <Button
                                    asChild
                                    variant="ghost"
                                    size="sm"
                                    className="-ml-2 text-muted-foreground"
                                >
                                    <a href={post.url} target="_blank" rel="noopener noreferrer">
                                        <span>View post on X</span>
                                        <ExternalLink className="size-3.5" aria-hidden="true" />
                                        <span className="sr-only"> (opens in a new tab)</span>
                                    </a>
                                </Button>
                            </CardFooter>
                        </Card>
                    </li>
                ))}
            </ul>
        </section>
    );
}
