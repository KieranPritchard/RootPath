import { Globe } from "lucide-react";
import { linksConfig, iconComponents } from "@/lib/links";
import type { LinkItem } from "@/types/linkItem";
import { publicUrl } from "@/lib/publicUrl";

// loadLinks function to load the links from the linksConfig and add the appropriate icons and public URLs
export async function loadLinks(): Promise<LinkItem[]> {
  // Map through the linksConfig and add the appropriate icons and public URLs
  return linksConfig.map((item): LinkItem => {
    // Get the icon component for the link item, defaulting to the Globe icon if not found
    const icon = iconComponents[item.icon] ?? <Globe />;

    // Add the appropriate public URL for the link item based on its type
    if (item.type === "link") {
      return { ...item, icon };
    }

    // Add the appropriate public URL for the download link item
    if (item.type === "download") {
      return {
        ...item,
        icon,
        file: publicUrl(item.file || "/documents/kieran_pritchard_cv.pdf"),
      };
    }

    // Add the appropriate public URL for the QR code link item
    return {
      ...item,
      icon,
      image: publicUrl(item.image || "/images/qr-code.png"),
    };
  });
}
