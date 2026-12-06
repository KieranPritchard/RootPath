import { parseStringPromise } from "xml2js";

// xml2js wraps every element in an array by default, and puts attributes under "$"
interface FeedItem {
    title: string[];
    link: string[];
    guid: { _: string; $: { isPermaLink: string } }[];
    pubDate: string[];
    description: string[];
    enclosure?: { $: { url: string; length: string; type: string } }[];
}

// Stores the parsed feed structure
interface ParsedFeed {
    rss: {
        channel: { item: FeedItem[] }[];
    };
}

export async function GET() {
    // Fetches the social posts from the FXTwitter feed and returns them as JSON
    try {
        // Fetch the feed from FXTwitter
        const response = await fetch("https://fxtwitter.com/Overf10w_0x/feed.xml", {
            next: { revalidate: 900 }, // cache for 15 minutes
        });

        // If the response is not OK, return an error response
        if (!response.ok) {
            return Response.json(
                { error: `Feed request failed with status ${response.status}` },
                { status: 502 }
            );
        }

        // Parse the XML response into a JavaScript object
        const xmlData = await response.text();
        const parsed = (await parseStringPromise(xmlData)) as ParsedFeed;

        // Extract the items from the parsed feed, defaulting to an empty array if none are found
        const items = parsed.rss.channel[0].item ?? [];

        // Return the items as a JSON response
        return Response.json(items);
    } catch (error) {
        // Log the error and return a 500 response if something goes wrong
        console.error("Failed to load social posts:", error);
        return Response.json({ error: "Failed to load social posts" }, { status: 500 });
    }
}