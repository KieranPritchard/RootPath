import React from "react";

// Expression to extract the mentions
const MENTION_RE = /(?<![\w@])@(\w{1,15})\b/g;

// Component to render the post text with mentions as clickable links
export function PostText({ text }: { text: string }) {
  // Array to hold the parts of the text, including plain text and mention links
  const parts: React.ReactNode[] = [];
  let last = 0;

  // Loops over each of the matches
  for (const match of text.matchAll(MENTION_RE)) {
    // Stores the start of the match and pushs it to the rest of the text
    const start = match.index!;
    if (start > last) parts.push(text.slice(last, start));

    parts.push(
      <a
        key={start}
        href={`https://x.com/${match[1]}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary hover:underline"
      >
        @{match[1]}
      </a>
    );
    last = start + match[0].length;
  }

  // Returns the parts
  parts.push(text.slice(last));
  return <>{parts}</>;
}