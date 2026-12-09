import { AvatarFallback, AvatarImage, Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { dateFormat } from "@/lib/dateFormat";
import { publicUrl } from "@/lib/publicUrl";
import type { SocialMediaPost } from "@/types/socialMediaPost";
import { ExternalLink } from "lucide-react";
import { PostText } from "./post-parts/PostText";
import PostVideo from "./post-parts/PostVideo";
import PostImage from "./post-parts/PostImage";
import PostLinkPreview from "./post-parts/PostLinkPreview";
import { Eye, Heart, MessageCircle, Repeat2 } from "lucide-react";

function formatStat(value: number): string {
    return new Intl.NumberFormat("en", {
        notation: "compact",
        maximumFractionDigits: 1,
    }).format(value);
}

export default function SocialMediaPostCard({post}: { post: SocialMediaPost }) {
    return (
        /* Creates the background of the post  */
        <Card className="w-full gap-0 overflow-hidden rounded-2xl border bg-muted/20 py-0 transition-all duration-300 hover:border-primary">
            {/* Creates the header */}
            <div className="flex items-center gap-3 px-4 pt-4">
                <Avatar className="size-10 border border-border">
                    <AvatarImage
                        src={publicUrl("/images/profile/kieran-pritchard.jpg")}
                        alt=""
                        onError={() => {
                            console.error("[SocialMediaPostCard] Profile image failed to load", {
                                postUrl: post.url,
                            });
                        }}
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

            {/* Handles the content with custom components */}
            <CardContent className="px-4 pt-3 pb-4">
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                    <PostText text={post.text} />
                </p>
                {post.media.map((attachment) =>
                    attachment.kind === "video" ? (
                        <PostVideo post={post} attachment={attachment} />
                    ) : (
                        <PostImage post={post} attachment={attachment} />
                    )
                )}
                {post.linkPreviews.map((link) => (
                    <PostLinkPreview post={post} link={link} />
                ))}
            </CardContent>

            {/* Card footer */}
            <CardFooter className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t px-4 py-2.5 [.border-t]:pt-2.5">
                {post.stats && (
                    <div className="flex min-w-0 items-center gap-3 text-xs font-medium text-muted-foreground">
                        <span className="flex items-center gap-1" title={`${post.stats.replies} replies`}>
                            <MessageCircle className="size-3.5" aria-hidden="true" />
                            <span>{formatStat(post.stats.replies)}</span>
                            <span className="sr-only"> replies</span>
                        </span>
                        <span className="flex items-center gap-1" title={`${post.stats.reposts} reposts`}>
                            <Repeat2 className="size-3.5" aria-hidden="true" />
                            <span>{formatStat(post.stats.reposts)}</span>
                            <span className="sr-only"> reposts</span>
                        </span>
                        <span className="flex items-center gap-1" title={`${post.stats.likes} likes`}>
                            <Heart className="size-3.5" aria-hidden="true" />
                            <span>{formatStat(post.stats.likes)}</span>
                            <span className="sr-only"> likes</span>
                        </span>
                        {post.stats.views !== null && (
                            <span className="hidden items-center gap-1 sm:flex" title={`${post.stats.views} views`}>
                                <Eye className="size-3.5" aria-hidden="true" />
                                <span>{formatStat(post.stats.views)}</span>
                                <span className="sr-only"> views</span>
                            </span>
                        )}
                    </div>
                )}
                <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="ml-auto -mr-2 text-muted-foreground"
                >
                    <a href={post.url} target="_blank" rel="noopener noreferrer">
                        <span>View post on X</span>
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                        <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                </Button>
            </CardFooter>
        </Card>
    )
}