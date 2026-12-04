import type { Picture } from "@sveltejs/enhanced-img";
import BSLFlashcards from "#lib/images/bsl-flashcards.png?enhanced&w=640";
import CPCBureau from "#lib/images/cpc-bureau.png?enhanced&w=640";
import CPCTravel from "#lib/images/cpc-travel.png?enhanced&w=640";
import FriaryMillTraining from "#lib/images/friary-mill-training.png?enhanced&w=640";
import GPUIRSS from "#lib/images/gpui-rss.png?enhanced&w=640";
import Qbit from "#lib/images/qbit.png?enhanced&w=640";
import Sapere from "#lib/images/sapere.png?enhanced&w=640";
import Vikui from "#lib/images/vikui.png?enhanced&w=640";

export type Project = {
  title: string;
  href?: string;
  /** An `?enhanced` image import, for `<enhanced:img>` */
  thumbnail: Picture;
  year: number;
  languages: string[];
  status: "Released" | "Beta" | "Development" | "Private";
};

export const projects: Project[] = [
  {
    title: "Vikui",
    thumbnail: Vikui,
    status: "Released",
    href: "https://github.com/bobbymannino/vikui",
    languages: ["rust", "gpui"],
    year: 2026,
  },
  {
    title: "qBit",
    thumbnail: Qbit,
    status: "Released",
    href: "https://github.com/bobbymannino/qbit",
    languages: ["rust", "gpui"],
    year: 2026,
  },
  {
    title: "GPUI RSS",
    thumbnail: GPUIRSS,
    status: "Released",
    href: "https://github.com/bobbymannino/gpui-rss",
    languages: ["rust", "gpui"],
    year: 2026,
  },
  {
    title: "Sapere",
    thumbnail: Sapere,
    status: "Beta",
    languages: ["sveltekit", "postgres"],
    href: "https://sapere.bobman.dev",
    year: 2026,
  },
  {
    title: "BSL Flashcards",
    thumbnail: BSLFlashcards,
    status: "Released",
    languages: ["sveltekit"],
    href: "https://bsl-flashcards.bobman.dev",
    year: 2025,
  },
  {
    title: "Friary Mill Training",
    thumbnail: FriaryMillTraining,
    status: "Private",
    languages: ["nextjs", "postgres", "dufs"],
    year: 2025,
  },
  {
    title: "CPC Bureau de Change",
    thumbnail: CPCBureau,
    languages: ["sveltekit", "postgres"],
    status: "Released",
    year: 2022,
  },
  {
    title: "CPC Travel",
    thumbnail: CPCTravel,
    languages: ["sveltekit", "postgres", "firebase", "stripe"],
    status: "Released",
    year: 2020,
  },
];
