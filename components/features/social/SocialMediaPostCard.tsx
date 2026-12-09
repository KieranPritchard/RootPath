import { AvatarFallback, AvatarImage, Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { dateFormat } from "@/lib/dateFormat";
import { publicUrl } from "@/lib/publicUrl";
import type { SocialMediaPost } from "@/types/socialMediaPost";
import { ExternalLink } from "lucide-react";
import { PostText } from "./PostText";

// TODO: Switch images and video to the next js components
// TODO: Add comments to ensure clarity on the purpose of each section and prop

export default function SocialMediaPostCard({post}: { post: SocialMediaPost }) {
    return (
        <Card className="w-full gap-0 overflow-hidden rounded-2xl border bg-muted/20 py-0 transition-all duration-300 hover:border-primary">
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

            <CardContent className="px-4 pt-3 pb-4">
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                    <PostText text={post.text} />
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
                            onError={() => {
                                console.error("[SocialMediaPostCard] Video failed to load", {
                                    postUrl: post.url,
                                    mediaUrl: attachment.url,
                                });
                            }}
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
                            onError={() => {
                                console.error("[SocialMediaPostCard] Media image failed to load", {
                                    postUrl: post.url,
                                    mediaUrl: attachment.url,
                                });
                            }}
                        />
                    )
                )}
                {post.linkPreviews.map((link) => (
                    <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 block overflow-hidden rounded-xl border bg-muted/20 transition-all duration-300 hover:border-primary"
                    >
                        {link.image && (
                            <img
                                src={link.image}
                                alt=""
                                loading="lazy"
                                className="aspect-[1.91/1] w-full border-b object-cover"
                                onError={() => {
                                    console.error("[SocialMediaPostCard] Link preview image failed to load", {
                                        postUrl: post.url,
                                        imageUrl: link.image,
                                    });
                                }}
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