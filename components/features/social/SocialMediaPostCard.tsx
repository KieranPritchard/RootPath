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
            <CardFooter className="border-t px-4 py-2.5 [.border-t]:pt-2.5">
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
    )
}