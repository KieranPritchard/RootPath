import DownloadButton from "@/components/buttons/DownloadButton";
import ImageButton from "@/components/buttons/ImageButton";
import LinkButton from "@/components/buttons/LinkButton";
import type { LinkItem } from "@/types/link-item";

export default function QuickLinkItem({ item }: { item: LinkItem }) {
  if (item.type === "link") {
    return <LinkButton text={item.text} link={item.link} icon={item.icon} />;
  }

  if (item.type === "download") {
    return (
      <DownloadButton
        text={item.text}
        file={item.file}
        fileName={item.fileName}
        icon={item.icon}
      />
    );
  }

  return (
    <ImageButton
      text={item.text}
      image={item.image}
      altText={item.altText}
      icon={item.icon}
    />
  );
}
