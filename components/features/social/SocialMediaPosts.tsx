"use client";

import { SocialMediaPost } from "@/types/socialMediaPost";
import { SocialMediaPostStatus } from "@/types/socialMediaPostStatus";
import { publicUrl } from "@/lib/publicUrl";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import NoPosts from "./NoPosts";
import LoadingPosts from "./LoadingPosts";
import PostsError from "./PostsError";
import SocialMediaPostCard from "./SocialMediaPostCard";
import { SiX } from "react-icons/si";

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
        const requestUrl = publicUrl("/social-posts");

        console.info("[SocialMediaPosts] Fetch started", {
            url: requestUrl,
            attempt,
            limit,
        });

        // Fetch the social media posts from the API
        fetch(requestUrl, { signal: controller.signal })
            .then(async (res) => {
                console.info("[SocialMediaPosts] Fetch response", {
                    status: res.status,
                    statusText: res.statusText,
                    ok: res.ok,
                    url: res.url,
                    contentType: res.headers.get("content-type"),
                });
                if (!res.ok) {
                    const bodyPreview = (await res.text()).slice(0, 300);
                    console.error("[SocialMediaPosts] Non-OK response body", {
                        status: res.status,
                        bodyPreview,
                    });
                    throw new Error(`Request failed with status ${res.status}`);
                }
                return res.json() as Promise<SocialMediaPost[]>;
            })
            .then((posts) => {
                const visiblePosts = posts.slice(0, limit);
                console.info("[SocialMediaPosts] Posts loaded", {
                    received: posts.length,
                    displayed: visiblePosts.length,
                    withMedia: visiblePosts.filter((post) => post.media.length > 0).length,
                    withLinkPreviews: visiblePosts.filter((post) => post.linkPreviews.length > 0).length,
                });
                setState({ status: "success", posts: visiblePosts });
            })
            .catch((err: unknown) => {
                if (err instanceof Error && err.name === "AbortError") {
                    console.info("[SocialMediaPosts] Fetch aborted", { url: requestUrl });
                    return;
                }
                console.error("[SocialMediaPosts] Fetch failed", {
                    url: requestUrl,
                    attempt,
                    error: err,
                });
                setState({ status: "error" });
            });

        return () => controller.abort();
    }, [limit, attempt]);

    // Render different UI based on the current state
    if (state.status === "loading") {
        return (
            <LoadingPosts limit={limit} />
        );
    }

    if (state.status === "error") {
        return (
            <PostsError
                setState={(nextState) => {
                    if (typeof nextState === "function") {
                        setState((currentState) =>
                            nextState({
                                status: currentState.status === "loading" ? "loading" : "error",
                            })
                        );
                    } else {
                        setState(nextState);
                    }
                }}
                setAttempt={setAttempt}
            />
        );
    }

    if (state.posts.length === 0) {
        return (
            <NoPosts />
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
                <h2 className="flex items-center gap-2 text-xl font-bold leading-tight tracking-tight text-foreground md:text-2xl">
                    Latest from
                    <SiX className="size-[0.85em]" aria-hidden="true" />
                    <span className="sr-only">X</span>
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
                        <SocialMediaPostCard post={post} />
                    </li>
                ))}
            </ul>

            {/* Primary Copyright — muted to not compete with content */}
            <p className="text-xs md:text-sm font-medium text-muted-foreground/70 tracking-tight">
                Inspired by{" "}
                <a
                    href="https://tjg.gg"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 transition-colors duration-300 hover:text-primary"
                >
                    @ThatJoshGuys
                </a>
                {"'"} work on Twidget, who was inspired by{" "}
                <a
                    href="https://college.kingowen.fyi"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 transition-colors duration-300 hover:text-primary"
                >
                    @KingOwenFYI
                </a>
                {"."}
            </p>
        </section>
    );
}
