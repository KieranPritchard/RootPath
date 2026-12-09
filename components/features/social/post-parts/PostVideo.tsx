import { SocialMediaPost } from "@/types/socialMediaPost";

interface PostVideoProps {
    post: SocialMediaPost;
    attachment: {
        url: string;
        mimeType: string;
    };
}

export default function PostVideo({post, attachment}: PostVideoProps){
    return (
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
    )
}