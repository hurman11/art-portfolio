import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

const NAVIGATION_LINKS: readonly FooterLink[] = [
  { label: "Selected Works", href: "/" },
  { label: "Exhibitions", href: "/#exhibitions" },
  { label: "About Studio", href: "/#about" },
  { label: "Pre-flight & Publish", href: "/publish" },
];

const ARTIST_LINKS: readonly FooterLink[] = [
  { label: "Instagram", href: "https://instagram.com", external: true },
  { label: "Artsy", href: "https://artsy.net", external: true },
  { label: "CV & Press", href: "/#press" },
];

export function Footer(): ReactElement {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-stone-200 bg-stone-50 text-stone-600">
      <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-block font-serif text-xl tracking-tight text-stone-900 transition-colors hover:text-stone-600"
            >
              art-portfolio
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-500">
              Curated contemporary works exploring materiality, quiet geometry,
              and warm mineral surfaces.
            </p>
            <a
              href="mailto:studio@art-portfolio.studio"
              className="mt-5 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-stone-700 transition-colors hover:text-stone-950"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>studio@art-portfolio.studio</span>
            </a>
          </div>

          <nav
            aria-label="Portfolio navigation"
            className="md:col-span-3"
          >
            <h2 className="text-xs font-medium uppercase tracking-widest text-stone-400">
              Portfolio
            </h2>
            <ul className="mt-4 space-y-2.5">
              {NAVIGATION_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-stone-600 transition-colors hover:text-stone-950"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav
            aria-label="Artist links"
            className="md:col-span-4"
          >
            <h2 className="text-xs font-medium uppercase tracking-widest text-stone-400">
              Connect &amp; Archive
            </h2>
            <ul className="mt-4 space-y-2.5">
              {ARTIST_LINKS.map((item) => (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-stone-600 transition-colors hover:text-stone-950"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 text-stone-400"
                        aria-hidden="true"
                      />
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      className="text-sm text-stone-600 transition-colors hover:text-stone-950"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-stone-200/80 pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-stone-500">
            &copy; {currentYear} art-portfolio. All rights reserved.
          </p>

          <Link
            href="/publish"
            className="inline-flex items-center gap-2.5 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs text-stone-600 transition-colors hover:border-stone-300 hover:text-stone-900"
          >
            <span
              className="h-2 w-2 rounded-full bg-emerald-600"
              aria-hidden="true"
            />
            <span>Vercel Target:</span>
            <span className="font-mono font-medium text-stone-900">
              art-portfolio
            </span>
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;