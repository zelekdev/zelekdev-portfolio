/** Zrzut wydrukowany jednym kolorem; kolor wraca, gdy wskażesz wiersz (na dotyku jest od razu). */
export default function Print({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="print">
      {/* zwykły <img>, żeby działały linki z dowolnej domeny bez konfiguracji next/image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" width={1600} height={1000} />
      <span className="print__ink" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" loading="lazy" width={1600} height={1000} />
      </span>
    </span>
  );
}
