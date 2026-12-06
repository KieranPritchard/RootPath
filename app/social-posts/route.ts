import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type {
    SocialMediaAttachment,
    SocialMediaLinkPreview,
    SocialMediaPost,
} from "@/types/socialMediaPost";
import { parseStringPromise } from "xml2js";

export const dynamic = "force-static";
export const revalidate = 900;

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

function decodeHtmlEntities(value: string): string {
    return value.replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39);/g, (entity) => ENTITIES[entity] ?? entity);
}

function extractExternalLinks(html: string, text: string, postUrl: string): { url: string; title: string | null }[] {
    const anchors = Array.from(
        html.matchAll(/<a\b[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi),
        ([, url, title]) => ({
            url: decodeHtmlEntities(url),
            title: htmlToText(title),
        })
    );
    const textLinks = Array.from(
        text.matchAll(/https?:\/\/[^\s<>"']+/gi),
        ([url]) => ({ url: url.replace(/[),.!?;:]+$/, ""), title: null })
    );
    const links = new Map<string, { url: string; title: string | null }>();

    for (const link of [...anchors, ...textLinks]) {
        try {
            const url = new URL(link.url);
            const host = url.hostname.toLowerCase();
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

            if (!links.has(url.href)) {
                links.set(url.href, { url: url.href, title: link.title || null });
            }
        } catch {
            continue;
        }
    }

    return [...links.values()].slice(0, 2);
}

function isPublicAddress(address: string): boolean {
    if (isIP(address) === 4) {
        const [first, second, third] = address.split(".").map(Number);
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

    if (isIP(address) === 6) {
        const firstGroup = Number.parseInt(address.split(":")[0] || "0", 16);
        return firstGroup >= 0x2000 && firstGroup <= 0x3fff;
    }

    return false;
}

async function isPublicHttpsUrl(value: string): Promise<boolean> {
    try {
        const url = new URL(value);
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

        const addresses = await lookup(url.hostname, { all: true, verbatim: true });
        return addresses.length > 0 && addresses.every(({ address }) => isPublicAddress(address));
    } catch {
        return false;
    }
}

function getMetaContent(html: string, name: string): string | null {
    for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
        const attributes = new Map<string, string>();
        for (const [, key, doubleQuoted, singleQuoted, unquoted] of tag.matchAll(
            /([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g
        )) {
            attributes.set(key.toLowerCase(), decodeHtmlEntities(doubleQuoted ?? singleQuoted ?? unquoted));
        }

        if (
            (attributes.get("property") ?? attributes.get("name"))?.toLowerCase() === name
        ) {
            return attributes.get("content")?.trim() || null;
        }
    }

    return null;
}

async function readHtml(response: Response): Promise<string> {
    const reader = response.body?.getReader();
    if (!reader) return "";

    const decoder = new TextDecoder();
    let html = "";
    while (html.length < 200_000) {
        const { done, value } = await reader.read();
        if (done) break;
        html += decoder.decode(value, { stream: true });
    }
    await reader.cancel();
    return html.slice(0, 200_000);
}

async function fetchLinkPreview(
    link: { url: string; title: string | null }
): Promise<SocialMediaLinkPreview> {
    const originalUrl = new URL(link.url);
    const fallback: SocialMediaLinkPreview = {
        url: link.url,
        host: originalUrl.hostname,
        title: link.title ?? originalUrl.hostname,
        description: null,
        image: null,
    };

    try {
        let currentUrl = link.url;
        let response: Response | undefined;
        for (let redirects = 0; redirects <= 3; redirects++) {
            if (!(await isPublicHttpsUrl(currentUrl))) return fallback;
            response = await fetch(currentUrl, {
                headers: { Accept: "text/html" },
                redirect: "manual",
                signal: AbortSignal.timeout(4000),
            });

            if (response.status < 300 || response.status >= 400) break;
            const location = response.headers.get("location");
            if (!location || redirects === 3) return fallback;
            currentUrl = new URL(location, currentUrl).href;
        }

        if (
            !response?.ok ||
            !response.headers.get("content-type")?.toLowerCase().includes("text/html")
        ) {
            return fallback;
        }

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

// The GET handler fetches the social feed, parses it, and returns a JSON array of posts.
export async function GET() {
    // Fetch the feed from fxtwitter.com, which caches the Twitter feed and provides it as XML.
    try {
        // Fetch the feed from fxtwitter.com, which caches the Twitter feed and provides it as XML.
        const response = await fetch(`https://fxtwitter.com/${ACCOUNT_HANDLE}/feed.xml`, {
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
        const postsWithLinks = items
            .map((item) => {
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
            })
            .filter((post) => post.handle.toLowerCase() === ACCOUNT_HANDLE.toLowerCase());
        const posts: SocialMediaPost[] = await Promise.all(
            postsWithLinks.map(async (post, index) => {
                const { links, ...socialPost } = post;
                const linkPreviews = index < 3
                    ? await Promise.all(links.map(fetchLinkPreview))
                    : [];
                return { ...socialPost, linkPreviews };
            })
        );

        return Response.json(posts);
    } catch (error) {
        console.error("Failed to load social posts:", error);
        return Response.json({ error: "Failed to load social posts" }, { status: 500 });
    }
}