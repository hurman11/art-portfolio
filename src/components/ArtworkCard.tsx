"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export type ArtworkAvailability = "available" | "reserved" | "sold";

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  medium: string;
  dimensions: string;
  year: number;
  category: string;
  availability: ArtworkAvailability;
  imageUrl: string;
  imageAlt?: string;
  price?: string;
  edition?: string;
  featured?: boolean;
}

export interface ArtworkCardProps {
  artwork: Artwork;
  onSelect?: (artwork: Artwork) => void;
  priority?: boolean;
}

interface AvailabilityStyle {
  label: string;
  dotClassName: string;
  badgeClassName: string;
}

const AVAILABILITY_STYLES: Record<ArtworkAvailability, AvailabilityStyle> = {
  available: {
    label: "Available",
    dotClassName: "bg-emerald-700",
    badgeClassName: "border-stone-300 bg-stone-50/95 text-stone-800",
  },
  reserved: {
    label: "Reserved",
    dotClassName: "bg-amber-600",
    badgeClassName: "border-amber-200 bg-amber-50/95 text-amber-900",
  },
  sold: {
    label: "Acquired",
    dotClassName: "bg-stone-400",
    badgeClassName: "border-stone-200 bg-stone-100/95 text-stone-500",
  },
};

export function ArtworkCard({
  artwork,
  onSelect,
  priority = false,
}: ArtworkCardProps): React.ReactElement {
  const status = AVAILABILITY_STYLES[artwork.availability];
  const altText =
    artwork.imageAlt ??
    `${artwork.title}, ${artwork.medium}, ${String(artwork.year)}`;

  const handleSelect = (): void => {
    if (onSelect) {
      onSelect(artwork);
    }
  };

  const previewContent = (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100">
      <Image
        src={artwork.imageUrl}
        alt={altText}
        fill
        priority={priority}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
      <div className="pointer-events-none absolute inset-0 bg-stone-950/0 transition-colors duration-500 group-hover:bg-stone-950/5" />
      <div
        className={`absolute left-3 top-3 inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] backdrop-blur-sm ${status.badgeClassName}`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${status.dotClassName}`}
          aria-hidden="true"
        />
        <span>{status.label}</span>
      </div>
    </div>
  );

  return (
    <article className="group flex flex-col border-b border-stone-200 pb-6 transition-colors duration-300">
      {onSelect ? (
        <button
          type="button"
          onClick={handleSelect}
          aria-label={`Inspect ${artwork.title}`}
          className="block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-800 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50"
        >
          {previewContent}
        </button>
      ) : (
        <Link
          href={`/artwork/${artwork.slug}`}
          aria-label={`View ${artwork.title}`}
          className="block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-800 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50"
        >
          {previewContent}
        </Link>
      )}

      <div className="mt-4 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {onSelect ? (
              <button
                type="button"
                onClick={handleSelect}
                className="inline-flex items-center gap-1 text-left font-serif text-lg leading-snug tracking-tight text-stone-900 transition-colors hover:text-stone-600 focus:outline-none focus-visible:underline"
              >
                <span className="truncate">{artwork.title}</span>
              </button>
            ) : (
              <Link
                href={`/artwork/${artwork.slug}`}
                className="inline-flex items-center gap-1 font-serif text-lg leading-snug tracking-tight text-stone-900 transition-colors hover:text-stone-600 focus:outline-none focus-visible:underline"
              >
                <span className="truncate">{artwork.title}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-stone-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-stone-700"
                  aria-hidden="true"
                />
              </Link>
            )}
          </div>

          <span className="shrink-0 pt-0.5 font-mono text-xs tabular-nums text-stone-500">
            {artwork.year}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-stone-600">
          {artwork.medium}
        </p>

        <div className="mt-1 flex items-center justify-between gap-3 text-[11px] tracking-wide text-stone-500">
          <span>{artwork.dimensions}</span>
          {artwork.price && artwork.availability === "available" ? (
            <span className="font-mono font-medium text-stone-800">
              {artwork.price}
            </span>
          ) : artwork.edition ? (
            <span className="uppercase tracking-[0.12em] text-stone-400">
              {artwork.edition}
            </span>
          ) : (
            <span className="uppercase tracking-[0.12em] text-stone-400">
              {artwork.category}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default ArtworkCard;