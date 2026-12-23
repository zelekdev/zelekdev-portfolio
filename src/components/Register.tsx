import Link from "next/link";
import { categories } from "@/data/portfolio";
import Print from "./Print";

/** Rejestr kategorii: każdy wiersz prowadzi na podstronę. */
export default function Register() {
  return (
    <section id="portfolio" className="register container" aria-labelledby="portfolio-title">
      <h2 id="portfolio-title">Strony, sklepy i aplikacje</h2>
      <ul>
        {categories.map((c) => {
          const image = c.cover?.image ?? c.projects.find((p) => p.image)?.image;
          return (
            <li key={c.slug}>
              <Link href={`/portfolio/${c.slug}`} className="register__row" data-pictured={image ? true : undefined}>
                <h3>{c.title}</h3>
                <p className="register__what">
                  {c.projects.length ? c.projects.map((p) => p.name).join(", ") : "Realizacje pojawią się wkrótce"}
                </p>
                {c.cover?.video ? (
                  <video className="register__video" src={c.cover.video} muted loop playsInline controls preload="metadata" />
                ) : (
                  image && <Print src={image} alt="" />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
