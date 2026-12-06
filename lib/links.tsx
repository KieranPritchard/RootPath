import { Globe, Download, Share2, UserCircle, Pen } from "lucide-react";
import { siCredly, siGithub } from "simple-icons";
import { FaLinkedin } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6"

// Types and Ultilities
import type { LinkItem } from "@/types/link-item";
import { SimpleIcon } from "@/lib/simpleIcon";

type LinkConfig =
  | { id: string; type: "link"; text: string; link: string; icon: string }
  | { id: string; type: "download"; text: string; file: string; fileName: string; icon: string }
  | { id: string; type: "image"; text: string; image: string; altText: string; icon: string };

const iconComponents: Record<string, React.ReactNode> = {
  Globe: <Globe />,
  Download: <Download />,
  Share2: <Share2 />,
  UserCircle: <UserCircle />,
  Pen: <Pen />,
  Github: <SimpleIcon icon={siGithub} />,
  Linkedin: <FaLinkedin />,
  X: <FaXTwitter />,
  Credly: <SimpleIcon icon={siCredly} />
};

function publicUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${path.replace(/^\/+/, "")}`;
}

export async function loadLinks(): Promise<LinkItem[]> {
  const response = await fetch(publicUrl("/links.json"));
  if (!response.ok) {
    throw new Error(`Could not load links.json (HTTP ${response.status})`);
  }

  const config: unknown = await response.json();
  if (!Array.isArray(config)) {
    throw new Error("links.json must contain an array");
  }

  return (config as LinkConfig[]).map((item): LinkItem => {
    const icon = iconComponents[item.icon] ?? <Globe />;

    if (item.type === "link") {
      return { ...item, icon };
    }

    if (item.type === "download") {
      return {
        ...item,
        icon,
        file: publicUrl(item.file || "/documents/kieran_pritchard_cv.pdf"),
      };
    }

    return {
      ...item,
      icon,
      image: publicUrl(item.image || "/images/qr-code.png"),
    };
  });
}
