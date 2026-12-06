"use client";

import { SocialMediaPost } from "@/types/socialMediaPost";
import { SocialMediaPostStatus } from "@/types/socialMediaPostStatus";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { dateFormat } from "@/lib/dateFormat";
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
        fetch("/social-posts", { signal: controller.signal })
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
            <div className="grid gap-4 md:grid-cols-2" aria-busy="true" aria-label="Loading posts">
                {Array.from({ length: Math.min(limit, 4) }).map((_, i) => (
                <Card key={i} className="gap-3 p-5">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                </Card>
                ))}
            </div>
        );
    }

    if (state.status === "error") {
        return (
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
        );
    }

    if (state.posts.length === 0) {
        return <p className="text-sm text-muted-foreground">No posts to show yet.</p>;
    }

    return (
        /* Render the list of social media posts when the state is "success" */
        <ul className="grid gap-4 md:grid-cols-2">
            {state.posts.map((post) => (
                <li key={post.url} className="flex">
                    <Card className="w-full gap-0 overflow-hidden py-0">
                        {post.image && (
                            <img
                                src={post.image}
                                alt=""
                                loading="lazy"
                                className="aspect-video w-full border-b object-cover"
                            />
                        )}

                        <CardContent className="flex-1 px-5 py-4">
                            <p className="line-clamp-6 whitespace-pre-line text-sm leading-relaxed">
                                {post.text}
                            </p>
                        </CardContent>

                        <CardFooter className="justify-between border-t px-5 py-3">
                            <div className="min-w-0 text-xs text-muted-foreground">
                                <span className="font-medium text-foreground">@{post.handle}</span>
                                <time dateTime={post.date} className="ml-2">
                                    {dateFormat.format(new Date(post.date))}
                                </time>
                            </div>
                            <Button asChild variant="ghost" size="sm">
                                <a href={post.url} target="_blank" rel="noopener noreferrer">
                                    View on X
                                    <span className="sr-only"> (opens in a new tab)</span>
                                </a>
                            </Button>
                        </CardFooter>
                    </Card>
                </li>
            ))}
        </ul>
    );
}
