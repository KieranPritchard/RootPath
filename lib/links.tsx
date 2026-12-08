import { Globe, Download, Share2, UserCircle, Pen } from "lucide-react";
import { siCredly, siGithub } from "simple-icons";
import { FaLinkedin } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6"

// TODO: Add comments to ensure clarity on the purpose of each section and prop

// Types and Ultilities
import { SimpleIcon } from "@/lib/simpleIcon";
import type { LinkConfig } from "@/types/linkConfig";

// Stores the icon components for the links
export const iconComponents: Record<string, React.ReactNode> = {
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

// Stores the configuration for the links
export const linksConfig: LinkConfig[] = [
  {
    id: "portfolio",
    type: "link",
    text: "View My Portfolio",
    link: "https://www.kpritchard.co.uk",
    icon: "UserCircle",
  },
  {
    id: "github",
    type: "link",
    text: "View My GitHub",
    link: "https://github.com/KieranPritchard",
    icon: "Github",
  },
  {
    id: "blog",
    type: "link",
    text: "View My Blog",
    link: "https://www.kpritchard.co.uk/blog",
    icon: "Pen",
  },
  {
    id: "ctf",
    type: "link",
    text: "CTF Write Ups",
    link: "https://writeups.kpritchard.co.uk/",
    icon: "Globe",
  },
  {
    id: "linkedin",
    type: "link",
    text: "Connect on LinkedIn",
    link: "https://www.linkedin.com/in/kieran-pritchard",
    icon: "Linkedin",
  },
  {
    id: "Credly",
    type: "link",
    text: "View My Credentials",
    link: "https://www.credly.com/users/kieran-pritchard.27bdf72a",
    icon: "Credly",
  },
  {
    id: "cv",
    type: "download",
    text: "Download My C.V",
    file: "/documents/kieran_pritchard_cv.pdf",
    fileName: "KieranPritchard-C.V.pdf",
    icon: "Download",
  },
  {
    id: "x",
    type: "link",
    text: "Follow on X",
    link: "https://x.com/Overf10w_0x",
    icon: "X",
  },
  {
    id: "share",
    type: "image",
    text: "Share with others",
    image: "/images/qr-code.png",
    altText: "QR code to share portfolio",
    icon: "Share2",
  },
];