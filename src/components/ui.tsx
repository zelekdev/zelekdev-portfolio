import Link from "next/link";

export const DISCORD_URL = "https://discord.gg/mX34GErzKG";

type BtnProps = { href: string; children: string; variant?: "primary" | "quiet"; external?: boolean };

export function Button({ href, children, variant = "primary", external }: BtnProps) {
  const className = `btn btn--${variant}`;
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="zelekdev, strona główna">
      <svg viewBox="0 0 34 28" aria-hidden="true">
        <path d="M1 5.5h20L4.6 22.5H22" fill="none" stroke="currentColor" strokeWidth="4.4" />
        <path d="M27 19.8h5v5h-5z" fill="currentColor" />
      </svg>
      <span>zelekdev</span>
    </Link>
  );
}
