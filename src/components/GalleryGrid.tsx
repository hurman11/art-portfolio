"use client";

import React, { useMemo, useState, type ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight, Maximize2, X } from "lucide-react";

export type ArtworkMedium =
  | "All"
  | "Oil on Linen"
  | "Mixed Media"
  | "Sculpture"
  | "Archival Print";

export type ArtworkCollection =
  | "All Collections"
  | "Limestone Studies"
  | "Quiet Horizons"
  | "Monolith Series";

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  year: number;
  medium: Exclude<ArtworkMedium, "All">;
  collection: Exclude<ArtworkCollection, "All Collections">;
  dimensions: string;
  price: string;
  available: boolean;
  aspectRatio: "portrait" | "landscape" | "square" | "tall";
  palette: [string, string, string];
  imageUrl?: string;
  description: string;
}

export interface GalleryGridProps {
  artworks?: Artwork[];
  title?: string;
  subtitle?: string;
}

const DEFAULT_ARTWORKS: Artwork[] = [
  {
    id: "art-01",
    slug: "limestone-study-iv",
    title: "Limestone Study IV",
    year: 2025,
    medium: "Oil on Linen",
    collection: "Limestone Studies",
    dimensions: "120 × 150 cm",
    price: "$6,400",
    available: true,
    aspectRatio: "portrait",
    palette: ["#E7E5E4", "#A8A29E", "#44403C"],
    description:
      "Layered mineral pigment and cold-pressed linseed oil exploring weathered quarry strata in morning light.",
  },
  {
    id: "art-02",
    slug: "horizon-in-raw-umber",
    title: "Horizon in Raw Umber",
    year: 2025,
    medium: "Mixed Media",
    collection: "Quiet Horizons",
    dimensions: "140 × 95 cm",
    price: "$5,800",
    available: true,
    aspectRatio: "landscape",
    palette: ["#D6D3D1", "#78716C", "#292524"],
    description:
      "Ground travertine dust, charcoal, and acrylic wash suspended across unprimed Belgian canvas.",
  },
  {
    id: "art-03",
    slug: "standing-form-ii",
    title: "Standing Form II",
    year: 2024,
    medium: "Sculpture",
    collection: "Monolith Series",
    dimensions: "68 × 24 × 22 cm",
    price: "$8,200",
    available: false,
    aspectRatio: "tall",
    palette: ["#F5F5F4", "#57534E", "#1C1917"],
    description:
      "Hand-carved Roman travertine vessel mounted on a blackened bronze plinth.",
  },
  {
    id: "art-04",
    slug: "ochre-threshold",
    title: "Ochre Threshold",
    year: 2025,
    medium: "Oil on Linen",
    collection: "Quiet Horizons",
    dimensions: "100 × 100 cm",
    price: "$4,900",
    available: true,
    aspectRatio: "square",
    palette: ["#E7E0D8", "#B49A78", "#3F352C"],
    description:
      "Subtle tonal transitions between warm sandstone and muted iron oxide.",
  },
  {
    id: "art-05",
    slug: "ash-and-plaster-ix",
    title: "Ash & Plaster IX",
    year: 2024,
    medium: "Mixed Media",
    collection: "Limestone Studies",
    dimensions: "90 × 120 cm",
    price: "$4,200",
    available: true,
    aspectRatio: "portrait",
    palette: ["#FAFAF9", "#D6D3D1", "#57534E"],
    description:
      "Lime plaster relief scored with graphite and sealed in matte beeswax.",
  },
  {
    id: "art-06",
    slug: "monolith-edition-03",
    title: "Monolith Edition 03",
    year: 2025,
    medium: "Archival Print",
    collection: "Monolith Series",
    dimensions: "70 × 50 cm (Ed. of 15)",
    price: "$1,350",
    available: true,
    aspectRatio: "landscape",
    palette: ["#E5E5E5", "#737373", "#171717"],
    description:
      "Museum-grade pigment print on Hahnemühle Photo Rag Baryta, signed and numbered.",
  },
];

const MEDIUM_FILTERS: ArtworkMedium[] = [
  "All",
  "Oil on Linen",
  "Mixed Media",
  "Sculpture",
  "Archival Print",
];

const COLLECTION_FILTERS: ArtworkCollection[] = [
  "All Collections",
  "Limestone Studies",
  "Quiet Horizons",
  "Monolith Series",
];

function getAspectClass(ratio: Artwork["aspectRatio"]): string {
  switch (ratio) {
    case "portrait":
      return "aspect-[4/5]";
    case "landscape":
      return "aspect-[4/3]";
    case "square":
      return "aspect-square";
    case "tall":
      return "aspect-[3/4]";
  }
}

export function GalleryGrid({
  artworks = DEFAULT_ARTWORKS,
  title = "Selected Works",
  subtitle = "Contemporary studies in mineral pigment, raw linen, and carved stone.",
}: GalleryGridProps): ReactElement {
  const [selectedMedium, setSelectedMedium] = useState<ArtworkMedium>("All");
  const [selectedCollection, setSelectedCollection] =
    useState<ArtworkCollection>("All Collections");
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [activeArtwork, setActiveArtwork] = useState<Artwork | null>(null);

  const filteredArtworks = useMemo<Artwork[]>(() => {
    return artworks.filter((item) => {
      const matchesMedium =
        selectedMedium === "All" || item.medium === selectedMedium;
      const matchesCollection =
        selectedCollection === "All Collections" ||
        item.collection === selectedCollection;
      const matchesAvailability = !onlyAvailable || item.available;
      return matchesMedium && matchesCollection && matchesAvailability;
    });
  }, [artworks, selectedMedium, selectedCollection, onlyAvailable]);

  const resetFilters = (): void => {
    setSelectedMedium("All");
    setSelectedCollection("All Collections");
    setOnlyAvailable(false);
  };

  return (
    <section className="w-full bg-stone-50 text-stone-900 py-16 px-6 md:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-12 flex flex-col gap-6 border-b border-stone-200 pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.22em] text-stone-500">
              Curated Catalogue
            </p>
            <h2 className="font-serif text-3xl font-light tracking-tight text-stone-900 md:text-4xl">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="collection-select"
              className="text-xs uppercase tracking-[0.16em] text-stone-500"
            >
              Collection
            </label>
            <select
              id="collection-select"
              value={selectedCollection}
              onChange={(event) =>
                setSelectedCollection(event.target.value as ArtworkCollection)
              }
              className="rounded-none border border-stone-300 bg-white px-3 py-2 text-xs uppercase tracking-[0.12em] text-stone-800 transition-colors focus:border-stone-900 focus:outline-none"
            >
              {COLLECTION_FILTERS.map((collection) => (
                <option key={collection} value={collection}>
                  {collection}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlyAvailable((prev) => !prev)}
              aria-pressed={onlyAvailable}
              className={`border px-3 py-2 text-xs uppercase tracking-[0.12em] transition-colors ${
                onlyAvailable
                  ? "border-stone-900 bg-stone-900 text-stone-50"
                  : "border-stone-300 bg-white text-stone-700 hover:border-stone-500"
              }`}
            >
              Available Only
            </button>
          </div>
        </header>

        <div
          role="tablist"
          aria-label="Filter works by medium"
          className="mb-10 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex flex-wrap gap-2">
            {MEDIUM_FILTERS.map((medium) => {
              const isActive = selectedMedium === medium;
              return (
                <button
                  key={medium}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedMedium(medium)}
                  className={`px-4 py-2 text-xs uppercase tracking-[0.16em] transition-colors ${
                    isActive
                      ? "bg-stone-900 text-stone-50"
                      : "bg-stone-200/60 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  {medium}
                </button>
              );
            })}
          </div>

          <p className="text-xs uppercase tracking-[0.16em] text-stone-500">
            Showing {filteredArtworks.length} of {artworks.length} works
          </p>
        </div>

        {filteredArtworks.length === 0 ? (
          <div className="border border-stone-200 bg-white px-6 py-20 text-center">
            <p className="font-serif text-xl text-stone-800">
              No works match the current selection.
            </p>
            <p className="mt-2 text-sm text-stone-500">
              Adjust your medium or collection filters to view the full archive.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 border border-stone-900 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-stone-900 transition-colors hover:bg-stone-900 hover:text-stone-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="columns-1 gap-8 space-y-8 sm:columns-2 lg:columns-3">
            {filteredArtworks.map((artwork) => (
              <article
                key={artwork.id}
                className="group break-inside-avoid border border-stone-200/80 bg-white p-4 transition-colors hover:border-stone-400"
              >
                <div
                  className={`relative w-full overflow-hidden bg-stone-100 ${getAspectClass(
                    artwork.aspectRatio
                  )}`}
                >
                  {artwork.imageUrl ? (
                    <img
                      src={artwork.imageUrl}
                      alt={`${artwork.title}, ${artwork.medium}, ${artwork.year}`}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      aria-label={`${artwork.title} tonal composition`}
                      className="relative h-full w-full transition-transform duration-700 group-hover:scale-[1.03]"
                      style={{
                        background: `linear-gradient(155deg, ${artwork.palette[0]} 0%, ${artwork.palette[1]} 55%, ${artwork.palette[2]} 100%)`,
                      }}
                    >
                      <div className="absolute inset-6 border border-stone-900/10" />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveArtwork(artwork)}
                    aria-label={`Inspect ${artwork.title}`}
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center bg-stone-900/80 text-stone-50 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 focus:opacity-100"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-lg font-normal text-stone-900">
                      {artwork.title}
                    </h3>
                    <p className="mt-1 text-xs uppercase tracking-[0.14em] text-stone-500">
                      {artwork.medium} · {artwork.year}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      {artwork.dimensions}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="block text-sm font-medium text-stone-900">
                      {artwork.price}
                    </span>
                    <span
                      className={`mt-1 inline-block text-[11px] uppercase tracking-[0.14em] ${
                        artwork.available
                          ? "text-stone-600"
                          : "text-stone-400 line-through"
                      }`}
                    >
                      {artwork.available ? "Available" : "Acquired"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                  <span className="text-[11px] uppercase tracking-[0.14em] text-stone-400">
                    {artwork.collection}
                  </span>
                  <Link
                    href={`/publish?work=${encodeURIComponent(artwork.slug)}`}
                    className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.14em] text-stone-800 transition-colors hover:text-stone-500"
                  >
                    Inquire
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {activeArtwork ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 p-4 backdrop-blur-sm"
          onClick={() => setActiveArtwork(null)}
        >
          <div
            className="relative grid w-full max-w-4xl grid-cols-1 bg-stone-50 shadow-2xl md:grid-cols-2"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveArtwork(null)}
              aria-label="Close artwork preview"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center border border-stone-200 bg-white text-stone-800 transition-colors hover:bg-stone-900 hover:text-stone-50"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="aspect-[4/5] w-full bg-stone-200">
              {activeArtwork.imageUrl ? (
                <img
                  src={activeArtwork.imageUrl}
                  alt={activeArtwork.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="h-full w-full"
                  style={{
                    background: `linear-gradient(155deg, ${activeArtwork.palette[0]} 0%, ${activeArtwork.palette[1]} 55%, ${activeArtwork.palette[2]} 100%)`,
                  }}
                />
              )}
            </div>

            <div className="flex flex-col justify-between p-8 md:p-10">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
                  {activeArtwork.collection}
                </p>
                <h3
                  id="lightbox-title"
                  className="mt-2 font-serif text-3xl font-light text-stone-900"
                >
                  {activeArtwork.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-stone-600">
                  {activeArtwork.description}
                </p>

                <dl className="mt-8 space-y-3 border-t border-stone-200 pt-6 text-xs">
                  <div className="flex justify-between">
                    <dt className="uppercase tracking-[0.14em] text-stone-500">
                      Year
                    </dt>
                    <dd className="text-stone-900">{activeArtwork.year}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="uppercase tracking-[0.14em] text-stone-500">
                      Medium
                    </dt>
                    <dd className="text-stone-900">{activeArtwork.medium}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="uppercase tracking-[0.14em] text-stone-500">
                      Dimensions
                    </dt>
                    <dd className="text-stone-900">
                      {activeArtwork.dimensions}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="uppercase tracking-[0.14em] text-stone-500">
                      Valuation
                    </dt>
                    <dd className="font-medium text-stone-900">
                      {activeArtwork.price}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-stone-200 pt-6">
                <span className="text-xs uppercase tracking-[0.16em] text-stone-500">
                  {activeArtwork.available
                    ? "Available for Acquisition"
                    : "Private Collection"}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveArtwork(null)}
                  className="bg-stone-900 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-stone-50 transition-colors hover:bg-stone-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default GalleryGrid;