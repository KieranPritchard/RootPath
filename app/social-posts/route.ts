import { SocialMediaPost } from "@/types/socialMediaPost";
import { parseStringPromise } from "xml2js";

export const dynamic = "force-static";
export const revalidate = 900;

// xml2js wraps every element in an array and puts attributes under "$"
interface RawItem {
  link: string[];
  pubDate: string[];
  description: string[];
  enclosure?: { $: { url: string; type: string } }[];
}

// The parsed feed has a more convenient structure than the raw XML.
interface ParsedFeed {
  rss: { channel: { item?: RawItem[] }[] };
}

// Maps HTML entities to their corresponding characters.
const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&#39;": "'",
  "&nbsp;": " ",
};

// The description is HTML inside CDATA. Keep only the text paragraphs and
// return plain text, so the client never has to render untrusted HTML.
function htmlToText(html: string): string {
    // Extract paragraphs, ignoring images and the "Media" link.
    const paragraphs = html.match(/<p>[\s\S]*?<\/p>/g) ?? [html];

    return paragraphs
        .filter((p) => !p.includes("<img") && !/^<p><a [^>]*>Media<\/a><\/p>$/.test(p))
        .join("\n\n")
        .replace(/<br\s*\/?>/g, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39);/g, (m) => ENTITIES[m] ?? m)
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

// The GET handler fetches the social feed, parses it, and returns a JSON array of posts.
export async function GET() {
    // Fetch the feed from fxtwitter.com, which caches the Twitter feed and provides it as XML.
    try {
        // Fetch the feed from fxtwitter.com, which caches the Twitter feed and provides it as XML.
        const response = await fetch("https://fxtwitter.com/Overf10w_0x/feed.xml", {
            next: { revalidate: 900 }, // cache for 15 minutes
        });

        // If the response is not OK, return a 502 Bad Gateway error with the status code.
        if (!response.ok) {
            return Response.json(
                { error: `Feed request failed with status ${response.status}` },
                { status: 502 }
            );
        }

        // Parse the XML response into a JavaScript object.
        const parsed = (await parseStringPromise(await response.text())) as ParsedFeed;
        const items = parsed.rss.channel[0].item ?? [];

        // Map the raw items to a more convenient structure for the client.
        const posts: SocialMediaPost[] = items.map((item) => {
            const url = item.link[0];
            const enclosure = item.enclosure?.[0]?.$;

            // Return the post with the desired properties, converting the date to ISO format and filtering the image.
            return {
                url,
                handle: new URL(url).pathname.split("/")[1] ?? "",
                text: htmlToText(item.description[0]),
                date: new Date(item.pubDate[0]).toISOString(),
                image: enclosure?.type.startsWith("image/") ? enclosure.url : null,
            };
        });

        return Response.json(posts);
    } catch (error) {
        console.error("Failed to load social posts:", error);
        return Response.json({ error: "Failed to load social posts" }, { status: 500 });
    }
}