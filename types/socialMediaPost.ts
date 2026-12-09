// Social Media Post Type Definition
export interface SocialMediaAttachment {
    url: string;
    kind: "image" | "video";
    mimeType: string;
}

export interface SocialMediaLinkPreview {
    url: string;
    host: string;
    title: string;
    description: string | null;
    image: string | null;
}

export interface SocialMediaPostStats {
    replies: number;
    reposts: number;
    likes: number;
    views: number | null;
}

export interface SocialMediaPost {
    url: string;
    handle: string;
    text: string;
    date: string; // ISO string
    media: SocialMediaAttachment[];
    linkPreviews: SocialMediaLinkPreview[];
    stats: SocialMediaPostStats | null;
}