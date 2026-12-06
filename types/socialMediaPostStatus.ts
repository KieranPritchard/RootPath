import { SocialMediaPost } from "./socialMediaPost";

// Social Media Post Status Type Definition
export type SocialMediaPostStatus = 
    | { status: "loading" }
    | { status: "success"; posts: SocialMediaPost[] }
    | { status: "error" }