import Link from "next/link";
import { categories } from "@/data/portfolio";
import { Button, DISCORD_URL, Logo } from "./ui";

/** Zamknięcie strony jak tabliczka rysunkowa w rogu arkusza. */
export default function Footer() {
  return (
    <footer id="kontakt" className="foot">
      <div className="container">
        <div className="plate">
          <div className="plate__ask">
            <h2>Masz pomysł na projekt?</h2>
            <Button href={DISCORD_URL} external>
              Napisz na Discordzie
            </Button>
          </div>
          <dl className="plate__cells">
            <div>
              <dt>Wykonawca</dt>
              <dd>zelekdev</dd>
            </div>
            <div>
              <dt>Rola</dt>
              <dd>Developer i designer</dd>
            </div>
            <div>
              <dt>Zakres</dt>
              <dd>Strony, sklepy, aplikacje</dd>
            </div>
          </dl>
        </div>

        <div className="foot__index">
          <div>
            <Logo />
            <p className="foot__legal">© 2026 zelekdev</p>
          </div>
          <ul aria-label="Portfolio">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/portfolio/${c.slug}`}>{c.title}</Link>
              </li>
            ))}
          </ul>
          <ul aria-label="Strona">
            <li>
              <Link href="/">Start</Link>
            </li>
          </ul>
          <ul aria-label="Kontakt">
            <li>
              <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
                Discord
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
