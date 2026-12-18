import type { ReactElement } from 'react';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { GalleryGrid } from '@/components/GalleryGrid';

export default function HomePage(): ReactElement {
  return (
    <main className="min-h-screen bg-stone-50 text-stone-900 selection:bg-stone-900 selection:text-stone-50">
      <header className="border-b border-stone-200/80 bg-stone-50/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-stone-900" aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-[0.22em] text-stone-900">
              art-portfolio
            </span>
          </div>

          <nav aria-label="Primary navigation" className="flex items-center gap-6">
            <a
              href="#collection"
              className="text-xs uppercase tracking-[0.18em] text-stone-600 transition-colors hover:text-stone-950"
            >
              Collection
            </a>
            <Link
              href="/publish"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-stone-100 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-stone-900 transition-colors hover:border-stone-900 hover:bg-stone-900 hover:text-stone-50"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Publish</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 pb-16 pt-16 sm:px-10 sm:pb-24 sm:pt-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="mb-5 text-xs font-medium uppercase tracking-[0.24em] text-stone-500">
              Curated Contemporary Works &middot; Archive 2025&ndash;2026
            </p>
            <h1 className="font-serif text-4xl font-light leading-[1.08] tracking-tight text-stone-950 sm:text-6xl lg:text-7xl">
              Material studies in stillness, pigment, and architectural form.
            </h1>
          </div>

          <div className="lg:col-span-4 lg:pb-2">
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
              A minimalist exhibition catalog uniting recent works on raw linen, cast mineral
              sculpture, and spatial light installations prepared for public release.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a
                href="#collection"
                className="inline-flex items-center gap-2 bg-stone-900 px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-stone-50 transition-colors hover:bg-stone-800"
              >
                <span>Explore Works</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/publish"
                className="inline-flex items-center gap-2 border border-stone-300 bg-transparent px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-stone-900 transition-colors hover:border-stone-900 hover:bg-stone-100"
              >
                <span>Pre-Flight &amp; Ship</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-6 border-t border-stone-200 pt-8 sm:grid-cols-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">Target Project</p>
            <p className="mt-1 font-mono text-sm text-stone-900">art-portfolio</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">Presentation</p>
            <p className="mt-1 text-sm text-stone-900">Gallery Monograph</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">Mediums</p>
            <p className="mt-1 text-sm text-stone-900">Painting, Sculpture, Light</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">Release Gate</p>
            <Link
              href="/publish"
              className="mt-1 inline-flex items-center gap-1 text-sm text-stone-900 underline decoration-stone-300 underline-offset-4 transition-colors hover:decoration-stone-900"
            >
              <span>Vercel Confirmation</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section
        id="collection"
        aria-labelledby="collection-heading"
        className="border-t border-stone-200 bg-stone-100/50 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-stone-500">
                Selected Works
              </p>
              <h2
                id="collection-heading"
                className="mt-2 font-serif text-3xl font-light tracking-tight text-stone-950 sm:text-4xl"
              >
                Exhibition Index
              </h2>
            </div>
            <p className="max-w-md text-sm text-stone-600">
              Filter by medium to inspect dimensions, material notes, and edition availability
              across the current catalog.
            </p>
          </div>

          <GalleryGrid />
        </div>
      </section>

      <footer className="border-t border-stone-200 bg-stone-50">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center sm:px-10">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-900">
              art-portfolio
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Curated contemporary portfolio &middot; Ready for pre-flight verification.
            </p>
          </div>

          <Link
            href="/publish"
            className="inline-flex items-center gap-2 border border-stone-300 bg-white px-4 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-stone-900 transition-colors hover:border-stone-900 hover:bg-stone-900 hover:text-stone-50"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Open Publish Confirmation</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </footer>
    </main>
  );
}