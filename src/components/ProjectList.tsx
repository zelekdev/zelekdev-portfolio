import type { Project } from "@/data/portfolio";
import Print from "./Print";

/** "https://..." z szablonu danych nie jest prawdziwym adresem, więc nie robimy z niego linku. */
function realUrl(url?: string) {
  return url && /^https?:\/\/[^./\s]+(\.[^./\s]+)+/.test(url) ? url : undefined;
}

export default function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ul className="projects">
      {projects.map(({ name, image, description, url, tags, year, detail, phone }) => {
        const href = realUrl(url);
        return (
          <li key={name} className="project">
            {image && <Print src={image} alt={`Zrzut ekranu: ${name}`} />}
            <div className="project__facts">
              <h2>{name}</h2>
              {description && <p>{description}</p>}
              <dl>
                {year && (
                  <div>
                    <dt>Rok</dt>
                    <dd className="num">{year}</dd>
                  </div>
                )}
                {!!tags?.length && (
                  <div>
                    <dt>Technologie</dt>
                    <dd>{tags.join(", ")}</dd>
                  </div>
                )}
              </dl>
              {href && (
                <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn--quiet">
                  Zobacz projekt
                </a>
              )}
            </div>
            {detail && phone && (
              <div className="project__more">
                <Print src={detail} alt={`${name}: dalsza część strony`} />
                <Print src={phone} alt={`${name} na telefonie`} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
