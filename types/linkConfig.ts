export type LinkConfig =
  | { id: string; type: "link"; text: string; link: string; icon: string }
  | { id: string; type: "download"; text: string; file: string; fileName: string; icon: string }
  | { id: string; type: "image"; text: string; image: string; altText: string; icon: string };