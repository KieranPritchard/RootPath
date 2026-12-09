import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type {
    SocialMediaAttachment,
    SocialMediaLinkPreview,
    SocialMediaPost,
    SocialMediaPostStats,
} from "@/types/socialMediaPost";
import { parseStringPromise } from "xml2js";

// Global configuration for the route, indicating that it should be statically generated and revalidated every 15 minutes (900 seconds).
export const dynamic = "force-static";
export const revalidate = 900;

// The Twitter account handle to fetch posts from. This is used to construct the feed URL.
const ACCOUNT_HANDLE = "Overf10w_0x";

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

    // Return the paragraphs as plain text, separated by two newlines.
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

// Decode HTML entities in a string, replacing them with their corresponding characters.
function decodeHtmlEntities(value: string): string {
    return value.replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39);/g, (entity) => ENTITIES[entity] ?? entity);
}

// Extracts external links from the HTML and text of a post, filtering out links to the post itself, X.com, Twitter, and Twimg. Returns an array of unique links with their URLs and titles.
function extractExternalLinks(html: string, text: string, postUrl: string): { url: string; title: string | null }[] {
    // Extract links from anchor tags in the HTML and plain text URLs, decoding HTML entities and converting them to plain text.
    const anchors = Array.from(
        html.matchAll(/<a\b[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi),
        ([, url, title]) => ({
            url: decodeHtmlEntities(url),
            title: htmlToText(title),
        })
    );

    // Extract plain text URLs from the text, removing trailing punctuation and decoding HTML entities.
    const textLinks = Array.from(
        text.matchAll(/https?:\/\/[^\s<>"']+/gi),
        ([url]) => ({ url: url.replace(/[),.!?;:]+$/, ""), title: null })
    );

    // Use a Map to store unique links, filtering out links to the post itself, X.com, Twitter, and Twimg.
    const links = new Map<string, { url: string; title: string | null }>();


    // Iterate over the extracted links, filtering out unwanted links and adding unique links to the Map.
    for (const link of [...anchors, ...textLinks]) {
        try {
            // Skip links that are not HTTP/HTTPS, point to the post itself, or are from X.com, Twitter, or Twimg.
            const url = new URL(link.url);
            const host = url.hostname.toLowerCase();

            // Skip links that are not HTTP/HTTPS, point to the post itself, or are from X.com, Twitter, or Twimg.
            if (
                !["http:", "https:"].includes(url.protocol) ||
                url.href === postUrl ||
                host === "x.com" ||
                host.endsWith(".x.com") ||
                host === "twitter.com" ||
                host.endsWith(".twitter.com") ||
                host === "twimg.com" ||
                host.endsWith(".twimg.com")
            ) {
                continue;
            }

            // Add the link to the Map if it is unique, using the URL as the key and storing the URL and title.
            if (!links.has(url.href)) {
                links.set(url.href, { url: url.href, title: link.title || null });
            }
        } catch {
            continue;
        }
    }

    // Return the first two unique links as an array.
    return [...links.values()].slice(0, 2);
}

// Checks if an IP address is public (not private, reserved, or loopback).
function isPublicAddress(address: string): boolean {
    // Check if the address is IPv4 or IPv6 and apply the appropriate rules for public addresses.
    if (isIP(address) === 4) {
        // Split the IPv4 address into its four octets and convert them to numbers.
        const [first, second, third] = address.split(".").map(Number);

        // Return true if the address is public, based on the first and second octets.
        return !(
            first === 0 ||
            first === 10 ||
            first === 127 ||
            first >= 224 ||
            (first === 100 && second >= 64 && second <= 127) ||
            (first === 169 && second === 254) ||
            (first === 172 && second >= 16 && second <= 31) ||
            (first === 192 && (second === 0 || second === 168)) ||
            (first === 198 && (second === 18 || second === 19 || second === 51)) ||
            (first === 203 && second === 0 && third === 113)
        );
    }

    // Check if the address is IPv6 and apply the appropriate rules for public addresses.
    if (isIP(address) === 6) {
        const firstGroup = Number.parseInt(address.split(":")[0] || "0", 16);
        return firstGroup >= 0x2000 && firstGroup <= 0x3fff;
    }

    // If the address is neither IPv4 nor IPv6, return false.
    return false;
}

// Checks if a URL is a public HTTPS URL by validating its protocol, hostname, and IP address. Returns true if the URL is public and accessible, false otherwise.
async function isPublicHttpsUrl(value: string): Promise<boolean> {
    try {
        // Create a new URL object from the input value and validate its protocol, username, password, hostname, and IP address.
        const url = new URL(value);
        // Check if the URL is HTTPS, has no username or password, is not localhost, and has a public IP address.
        if (
            url.protocol !== "https:" ||
            url.username ||
            url.password ||
            url.hostname === "localhost" ||
            url.hostname.endsWith(".localhost") ||
            isIP(url.hostname)
        ) {
            return false;
        }

        // Perform a DNS lookup for the hostname to get its IP addresses and check if they are all public addresses.
        const addresses = await lookup(url.hostname, { all: true, verbatim: true });

        // Return true if all resolved IP addresses are public, false otherwise.
        return addresses.length > 0 && addresses.every(({ address }) => isPublicAddress(address));
    } catch {
        return false;
    }
}

// Extracts the content of a meta tag with a specific name or property from an HTML string. Returns the content as a string or null if not found.
function getMetaContent(html: string, name: string): string | null {
    // Iterate over all meta tags in the HTML and extract their attributes into a Map. Check if the "property" or "name" attribute matches the specified name, and return the "content" attribute if found.
    for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
        // Extract the attributes of the meta tag into a Map, decoding HTML entities and converting them to lowercase.
        const attributes = new Map<string, string>();

        // Use a regular expression to match key-value pairs in the meta tag, handling double-quoted, single-quoted, and unquoted values. Decode HTML entities and store them in the Map with lowercase keys.
        for (const [, key, doubleQuoted, singleQuoted, unquoted] of tag.matchAll(
            /([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g
        )) {
            attributes.set(key.toLowerCase(), decodeHtmlEntities(doubleQuoted ?? singleQuoted ?? unquoted));
        }

        // Check if the "property" or "name" attribute matches the specified name (case-insensitive), and return the "content" attribute if found.
        if (
            (attributes.get("property") ?? attributes.get("name"))?.toLowerCase() === name
        ) {
            return attributes.get("content")?.trim() || null;
        }
    }

    // If no matching meta tag is found, return null.
    return null;
}

// Reads the HTML content from a Response object, decoding it as text and returning it as a string. Limits the read to 200,000 characters to prevent excessive memory usage.
async function readHtml(response: Response): Promise<string> {
    // Get a reader for the response body, which allows reading the stream of data in chunks. If the reader is not available, return an empty string.
    const reader = response.body?.getReader();
    if (!reader) return "";

    // Create a TextDecoder to decode the binary data from the stream into text. Initialize an empty string to accumulate the HTML content.
    const decoder = new TextDecoder();

    // Read the response body in chunks, decoding each chunk and appending it to the HTML string. Stop reading when the end of the stream is reached or when the HTML string reaches 200,000 characters.
    let html = "";

    // Read the response body in chunks, decoding each chunk and appending it to the HTML string. Stop reading when the end of the stream is reached or when the HTML string reaches 200,000 characters.
    while (html.length < 200_000) {
        const { done, value } = await reader.read();
        if (done) break;
        html += decoder.decode(value, { stream: true });
    }

    // Cancel the reader to free up resources and return the accumulated HTML string, limited to 200,000 characters.
    await reader.cancel();
    return html.slice(0, 200_000);
}

// Fetches a link preview for a given URL, extracting the title, description, and image from the page's metadata. Returns a SocialMediaLinkPreview object with the extracted information or fallback values if the preview cannot be fetched.
async function fetchLinkPreview(
    link: { url: string; title: string | null }
): Promise<SocialMediaLinkPreview> {
    // Create a fallback SocialMediaLinkPreview object with the original URL, hostname, title, and null values for description and image. This will be returned if the preview cannot be fetched or parsed.
    const originalUrl = new URL(link.url);

    // Create a fallback SocialMediaLinkPreview object with the original URL, hostname, title, and null values for description and image. This will be returned if the preview cannot be fetched or parsed.
    const fallback: SocialMediaLinkPreview = {
        url: link.url,
        host: originalUrl.hostname,
        title: link.title ?? originalUrl.hostname,
        description: null,
        image: null,
    };

    try {
        // Initialize the current URL to the original link URL and declare a variable for the Response object. This will be used to handle potential redirects and fetch the final page content.
        let currentUrl = link.url;
        let response: Response | undefined;

        // Follow up to 3 redirects to get the final URL and response. If the final URL is not a public HTTPS URL or the response is not OK, return the fallback preview.
        for (let redirects = 0; redirects <= 3; redirects++) {
            // Follow up to 3 redirects to get the final URL and response. If the final URL is not a public HTTPS URL or the response is not OK, return the fallback preview.
            if (!(await isPublicHttpsUrl(currentUrl))) return fallback;
            response = await fetch(currentUrl, {
                headers: { Accept: "text/html" },
                redirect: "manual",
                signal: AbortSignal.timeout(4000),
            });

            // If the response status is not a redirect (3xx), break the loop. If the response has a "location" header and the number of redirects is less than 3, update the current URL to the new location and continue. Otherwise, return the fallback preview.
            if (response.status < 300 || response.status >= 400) break;
            const location = response.headers.get("location");
            if (!location || redirects === 3) return fallback;
            currentUrl = new URL(location, currentUrl).href;
        }

        // If the response is not OK or the content type is not HTML, return the fallback preview. Otherwise, read the HTML content and extract the title, description, and image from the metadata.
        if (
            !response?.ok ||
            !response.headers.get("content-type")?.toLowerCase().includes("text/html")
        ) {
            return fallback;
        }

        // Read the HTML content from the response and extract the title, description, and image from the metadata. If the image URL is not a public HTTPS URL, set it to null. Return a SocialMediaLinkPreview object with the extracted information or fallback values if any of the metadata is missing.
        const html = await readHtml(response);
        const finalUrl = new URL(currentUrl);
        const titleTag = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1];
        const title = getMetaContent(html, "og:title") ??
            getMetaContent(html, "twitter:title") ??
            (titleTag ? htmlToText(titleTag) : null);
        const description = getMetaContent(html, "og:description") ??
            getMetaContent(html, "description") ??
            getMetaContent(html, "twitter:description");
        const rawImage = getMetaContent(html, "og:image") ??
            getMetaContent(html, "twitter:image");
        let image: string | null = null;
        if (rawImage) {
            const imageUrl = new URL(rawImage, finalUrl).href;
            if (await isPublicHttpsUrl(imageUrl)) image = imageUrl;
        }

        // Return a SocialMediaLinkPreview object with the extracted information or fallback values if any of the metadata is missing. The title and description are truncated to 180 and 320 characters, respectively, to ensure they fit within typical display constraints.
        return {
            ...fallback,
            host: getMetaContent(html, "og:site_name") ?? finalUrl.hostname,
            title: title ? htmlToText(title).slice(0, 180) : fallback.title,
            description: description ? htmlToText(description).slice(0, 320) : null,
            image,
        };
    } catch (error) {
        console.warn(`Could not load link preview for ${link.url}:`, error);
        return fallback;
    }
}

async function fetchPostStats(postUrl: string): Promise<SocialMediaPostStats | null> {
    try {
        const pathParts = new URL(postUrl).pathname.split("/").filter(Boolean);
        const statusId = pathParts[pathParts.length - 1];
        if (!statusId) return null;

        const response = await fetch(`https://api.fxtwitter.com/status/${statusId}`, {
            cache: "no-store",
            signal: AbortSignal.timeout(4000),
        });
        if (!response.ok) return null;

        const data = await response.json() as {
            tweet?: {
                replies?: number;
                retweets?: number;
                likes?: number;
                views?: number | null;
            };
        };
        if (!data.tweet) return null;

        return {
            replies: data.tweet.replies ?? 0,
            reposts: data.tweet.retweets ?? 0,
            likes: data.tweet.likes ?? 0,
            views: data.tweet.views ?? null,
        };
    } catch (error) {
        console.warn(`[social-posts] Could not load stats for ${postUrl}:`, error);
        return null;
    }
}

// The GET handler fetches the social feed, parses it, and returns a JSON array of posts.
export async function GET() {
    const feedUrl = `https://fxtwitter.com/${ACCOUNT_HANDLE}/feed.xml`;
    console.info("[social-posts] Request started", {
        account: ACCOUNT_HANDLE,
        feedUrl,
    });

    // Fetch the feed from fxtwitter.com, which caches the Twitter feed and provides it as XML.
    try {
        let response = await fetch(feedUrl, {
            next: { revalidate: 900 }, // cache for 15 minutes
        });
        console.info("[social-posts] Feed response", {
            status: response.status,
            statusText: response.statusText,
            ok: response.ok,
            contentType: response.headers.get("content-type"),
        });

        // A cached upstream error can outlive a brief outage, so retry once without cache.
        if (!response.ok) {
            console.warn("[social-posts] Retrying failed feed request without cache", {
                status: response.status,
            });
            const retryUrl = new URL(feedUrl);
            retryUrl.searchParams.set("_", Date.now().toString());
            response = await fetch(retryUrl, { cache: "no-store" });
            console.info("[social-posts] Feed retry response", {
                status: response.status,
                statusText: response.statusText,
                ok: response.ok,
                contentType: response.headers.get("content-type"),
            });
        }

        // If both attempts fail, return a 502 Bad Gateway error with the final status code.
        if (!response.ok) {
            console.error("[social-posts] Feed request failed", {
                status: response.status,
                statusText: response.statusText,
            });
            return Response.json(
                { error: `Feed request failed with status ${response.status}` },
                { status: 502 }
            );
        }

        // Parse the XML response into a JavaScript object.
        const parsed = (await parseStringPromise(await response.text())) as ParsedFeed;
        const items = parsed.rss.channel[0].item ?? [];
        console.info("[social-posts] Feed parsed", { itemCount: items.length });

        // Map the raw items to a more convenient structure for the client.
        const parsedPosts = items.map((item) => {
                const url = item.link[0];
                const text = htmlToText(item.description[0]);
                const media = (item.enclosure ?? []).reduce<SocialMediaAttachment[]>(
                    (attachments, { $: attachment }) => {
                        if (attachment.type.startsWith("image/")) {
                            attachments.push({
                                url: attachment.url,
                                kind: "image",
                                mimeType: attachment.type,
                            });
                        } else if (attachment.type.startsWith("video/")) {
                            attachments.push({
                                url: attachment.url,
                                kind: "video",
                                mimeType: attachment.type,
                            });
                        }
                        return attachments;
                    },
                    []
                );

                // Normalize feed data and retain supported image and video attachments.
                return {
                    url,
                    handle: new URL(url).pathname.split("/")[1] ?? "",
                    text,
                    date: new Date(item.pubDate[0]).toISOString(),
                    media,
                    links: extractExternalLinks(item.description[0], text, url),
                };
            });
        const postsWithLinks = parsedPosts.filter(
            (post) => post.handle.toLowerCase() === ACCOUNT_HANDLE.toLowerCase()
        );
        console.info("[social-posts] Posts filtered", {
            parsed: parsedPosts.length,
            authoredByAccount: postsWithLinks.length,
            filteredOut: parsedPosts.length - postsWithLinks.length,
        });

        const posts: SocialMediaPost[] = await Promise.all(
            postsWithLinks.map(async (post, index) => {
                const { links, ...socialPost } = post;
                const linkPreviews = index < 3
                    ? await Promise.all(links.map(fetchLinkPreview))
                    : [];
                const stats = index < 3 ? await fetchPostStats(post.url) : null;
                return { ...socialPost, linkPreviews, stats };
            })
        );
        console.info("[social-posts] Response ready", {
            posts: posts.length,
            postsWithMedia: posts.filter((post) => post.media.length > 0).length,
            postsWithLinkPreviews: posts.filter((post) => post.linkPreviews.length > 0).length,
        });

        return Response.json(posts);
    } catch (error) {
        console.error("[social-posts] Failed to build response", error);
        return Response.json({ error: "Failed to load social posts" }, { status: 500 });
    }
}