"use client";

import { useState, type ReactElement } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  isPublish?: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Gallery', href: '/' },
  { label: 'Ship / Publish', href: '/publish', isPublish: true },
];

function isActiveRoute(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar(): ReactElement {
  const pathname = usePathname() ?? '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const toggleMobileMenu = (): void => {
    setMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = (): void => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone-200/80 bg-stone-50/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="group flex items-baseline gap-2.5 text-stone-900 transition-opacity hover:opacity-80"
        >
          <span className="font-serif text-lg font-medium tracking-tight sm:text-xl">
            art-portfolio
          </span>
          <span className="hidden text-[11px] font-medium uppercase tracking-[0.2em] text-stone-400 sm:inline">
            Curated Works
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActiveRoute(pathname, item.href);

            if (item.isPublish) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] transition-all ${
                    active
                      ? 'border-stone-900 bg-stone-900 text-stone-50 shadow-sm'
                      : 'border-stone-300 bg-white text-stone-800 hover:border-stone-900 hover:bg-stone-900 hover:text-stone-50'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? 'bg-emerald-400' : 'bg-amber-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? 'text-stone-900'
                    : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    className="absolute inset-x-0 -bottom-[21px] h-px bg-stone-900"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={toggleMobileMenu}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-700 transition-colors hover:bg-stone-100 hover:text-stone-900 md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileMenuOpen ? (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-stone-200 bg-stone-50 px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const active = isActiveRoute(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                    active
                      ? 'bg-stone-900 text-stone-50'
                      : 'text-stone-700 hover:bg-stone-200/70 hover:text-stone-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.isPublish ? (
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  ) : null}
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

export default Navbar;