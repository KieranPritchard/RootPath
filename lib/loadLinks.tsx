import { Globe } from "lucide-react";
import { linksConfig, iconComponents } from "@/lib/links";
import type { LinkItem } from "@/types/link-item";
import { publicUrl } from "@/lib/publicUrl";

export async function loadLinks(): Promise<LinkItem[]> {
  return linksConfig.map((item): LinkItem => {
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
