// Social Media Post Type Definition
export interface SocialMediaPost {
    url: string;
    handle: string;
    text: string;
    date: string; // ISO string
    image: string | null;
}