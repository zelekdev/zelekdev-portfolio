"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";

const SiteModel = dynamic(() => import("./SiteModel"), { ssr: false });

export default function Stage() {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  return (
    <figure className="stage" data-ready={ready || undefined}>
      <div className="stage__view">
        {/* zrzut zostaje, gdy przeglądarka nie ma WebGL albo JavaScriptu */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/portfolio/zelekicons.png"
          width={1907}
          height={951}
          alt="ZelekIcons: panel z formularzem do generowania ikon pixel art i gotową ikoną palmy"
        />
        <SiteModel onReady={onReady} />
      </div>
      <figcaption>ZelekIcons, panel do ikon pixel art. Przeciągnij, żeby obrócić.</figcaption>
    </figure>
  );
}
