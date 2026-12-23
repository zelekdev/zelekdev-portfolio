import type { Metadata } from "next";
import { Chakra_Petch, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";

const chakra = Chakra_Petch({ variable: "--font-chakra", subsets: ["latin", "latin-ext"], weight: "600" });
const plex = IBM_Plex_Sans({ variable: "--font-plex", subsets: ["latin", "latin-ext"], weight: ["400", "500"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: "500", preload: false });

export const metadata: Metadata = {
  title: "zelekdev | Developer i designer",
  description: "zelekdev projektuje i programuje strony internetowe, sklepy i aplikacje, od szkicu po wdrożenie.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${chakra.variable} ${plex.variable} ${mono.variable}`}>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
