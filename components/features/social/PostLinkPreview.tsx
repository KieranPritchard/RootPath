import { SocialMediaPost } from "@/types/socialMediaPost"
import { ExternalLink } from "lucide-react"

interface PostLinkPreviewProps {
    post: SocialMediaPost
    link: {
        host: string | null
        title: string | null
        description: string | null
        url: string | null
        image: string | null
    }
}

// Creates the component
export default function PostLinkPreview({post, link}:PostLinkPreviewProps){
    // Checks if there is not a link preview
    if (!link.url) return null

    return (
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
    )
}