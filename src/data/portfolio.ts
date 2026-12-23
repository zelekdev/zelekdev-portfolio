/**
 * ─────────────────────────────────────────────────────────────
 *  PORTFOLIO: tu dodajesz kategorie i projekty
 * ─────────────────────────────────────────────────────────────
 *
 * Zdjęcia i filmy możesz podać na dwa sposoby:
 *  1. link z internetu, np. "https://i.imgur.com/abc123.png"
 *  2. plik wrzucony do folderu /public, np. plik public/portfolio/sklep.png
 *     wpisujesz jako "/portfolio/sklep.png"
 *
 * ── Obrazek kategorii (to, co widać w sekcji Portfolio przy przewijaniu)
 *   cover: { image: "https://..." }      → zdjęcie
 *   cover: { video: "/portfolio/a.mp4" } → film (wyciszony, w pętli)
 *   brak `cover`                         → rysowana makieta (pole `scene`)
 *
 * ── Projekt (karta na podstronie kategorii /portfolio/<slug>)
 *   {
 *     name: "Sklep MineShop",                 // wymagane
 *     image: "https://i.imgur.com/abc.png",   // zdjęcie / zrzut ekranu
 *     description: "Krótki opis projektu.",
 *     url: "https://mineshop.pl",             // przycisk „Zobacz projekt”
 *     tags: ["Next.js", "Stripe"],
 *     year: 2026,
 *   },
 *
 * Kolejność w tablicy = kolejność na stronie.
 */

export type Project = {
  name: string;
  image?: string;
  description?: string;
  url?: string;
  tags?: string[];
  year?: number;
};

export type Cover = { image: string; video?: never } | { video: string; image?: never };

export type Category = {
  /** adres podstrony: /portfolio/<slug> */
  slug: string;
  title: string;
  /** opis pod tytułem na podstronie kategorii */
  description?: string;
  /** makieta pokazywana, gdy nie ma `cover` */
  scene: "web" | "shop" | "brand";
  /** obrazek lub film kategorii w sekcji Portfolio na stronie głównej */
  cover?: Cover;
  projects: Project[];
};

export const categories: Category[] = [
  {
    slug: "strony-internetowe",
    title: "Strony internetowe",
    scene: "web",
    // cover: { image: "https://i.imgur.com/TJPM8L5.png" },
    projects: [
      // { name: "Strona studia", image: "https://...", url: "https://...", tags: ["Next.js"], year: 2026 },
    ],
  },
  {
    slug: "sklepy",
    title: "ItemShopy Minecraft",
    scene: "shop",
    // cover: { image: "https://..." },
    projects: [],
  },
  {
    slug: "panele",
    title: "Aplikacje webowe",
    scene: "web",
    cover: { image: "https://i.imgur.com/TJPM8L5.png" },
    projects: [
      { name: "ZelekIcons + ZelekIcons API", image: "https://i.imgur.com/TJPM8L5.png", url: "https://icons.z3lekdev.pl", tags: ["Next.js"], year: 2026 },
    ],
  },
];

/** Miniatury „Ostatnie projekty” w hero. */
export const recent = [
  { name: "Panel klienta", hue: 255 },
  { name: "Sklep z odzieżą", hue: 340 },
  { name: "Strona studia", hue: 190 },
  { name: "Serwer gier", hue: 140 },
];
