import { SocialMediaPost } from "@/types/socialMediaPost";
import Image from "next/image";

interface PostImageProps {
    post: SocialMediaPost;
    attachment: {
        url: string;
        mimeType: string;
    };
}

export default function PostImage({post, attachment}: PostImageProps) {
    return (
        <Image
            height={500}
            width={500}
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
}