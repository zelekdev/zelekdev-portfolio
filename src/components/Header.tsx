"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DISCORD_URL, Logo } from "./ui";

export default function Header() {
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  const close = () => setMenu(false);

  return (
    <header className="slab">
      <a className="skip" href="#tresc">
        Przejdź do treści
      </a>
      <nav className="container slab__row" aria-label="Główna">
        <Logo />
        <button
          type="button"
          className="slab__toggle"
          aria-expanded={menu}
          aria-controls="menu"
          onClick={() => setMenu((v) => !v)}
        >
          {menu ? "Zamknij" : "Menu"}
        </button>
        <ul id="menu" className="slab__links" data-open={menu || undefined}>
          <li>
            <Link href="/#portfolio" onClick={close}>
              Portfolio
            </Link>
          </li>
          <li>
            <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" onClick={close}>
              Discord
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
