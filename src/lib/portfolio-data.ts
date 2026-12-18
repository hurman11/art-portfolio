export type ArtworkMediumCategory =
  | 'Painting'
  | 'Sculpture'
  | 'Photography'
  | 'Mixed Media'
  | 'Installation';

export type ArtworkCategory = 'All' | ArtworkMediumCategory;

export type ArtworkAvailability = 'Available' | 'Acquired' | 'Exhibition Only';

export type ArtworkAspectRatio = 'portrait' | 'landscape' | 'square';

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  year: number;
  category: ArtworkMediumCategory;
  medium: string;
  dimensions: string;
  collectionId: string;
  collectionTitle: string;
  availability: ArtworkAvailability;
  priceUsd: number | null;
  edition?: string;
  location: string;
  description: string;
  curatorialNote: string;
  aspectRatio: ArtworkAspectRatio;
  palette: readonly string[];
  imageUrl: string;
  imageAlt: string;
  featured: boolean;
}

export interface Collection {
  id: string;
  slug: string;
  title: string;
  yearRange: string;
  subtitle: string;
  statement: string;
  artworkCount: number;
  coverImageUrl: string;
  coverImageAlt: string;
}

export interface ExhibitionRecord {
  year: number;
  title: string;
  venue: string;
  city: string;
  type: 'Solo' | 'Group';
}

export interface ArtistMetadata {
  name: string;
  monogram: string;
  tagline: string;
  location: string;
  studioAddress: string;
  email: string;
  instagramHandle: string;
  bio: string;
  statement: string;
  representedBy: string;
  exhibitions: readonly ExhibitionRecord[];
}

export interface PortfolioStats {
  totalWorks: number;
  availableWorks: number;
  collectionsCount: number;
  categoriesCount: number;
}

function createGalleryPlateUri(
  background: string,
  primaryShape: string,
  secondaryShape: string,
  accentLine: string,
  aspectRatio: ArtworkAspectRatio
): string {
  const dimensions =
    aspectRatio === 'landscape'
      ? { width: 1200, height: 900 }
      : aspectRatio === 'square'
        ? { width: 1000, height: 1000 }
        : { width: 900, height: 1200 };

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dimensions.width} ${dimensions.height}" width="${dimensions.width}" height="${dimensions.height}">`,
    `<rect width="${dimensions.width}" height="${dimensions.height}" fill="${background}"/>`,
    `<rect x="${Math.round(dimensions.width * 0.14)}" y="${Math.round(dimensions.height * 0.16)}" width="${Math.round(dimensions.width * 0.52)}" height="${Math.round(dimensions.height * 0.58)}" fill="${primaryShape}" opacity="0.88"/>`,
    `<circle cx="${Math.round(dimensions.width * 0.64)}" cy="${Math.round(dimensions.height * 0.48)}" r="${Math.round(Math.min(dimensions.width, dimensions.height) * 0.22)}" fill="${secondaryShape}" opacity="0.82"/>`,
    `<line x1="${Math.round(dimensions.width * 0.1)}" y1="${Math.round(dimensions.height * 0.82)}" x2="${Math.round(dimensions.width * 0.9)}" y2="${Math.round(dimensions.height * 0.82)}" stroke="${accentLine}" stroke-width="3" opacity="0.75"/>`,
    `</svg>`,
  ].join('');

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const ARTWORK_CATEGORIES: readonly ArtworkCategory[] = [
  'All',
  'Painting',
  'Sculpture',
  'Photography',
  'Mixed Media',
  'Installation',
];

export const ARTIST_METADATA: ArtistMetadata = {
  name: 'Elena Vance',
  monogram: 'EV',
  tagline: 'Contemporary Material Studies & Spatial Minimalism',
  location: 'Zurich & Kyoto',
  studioAddress: 'Limmatquai 94, 8001 Zurich',
  email: 'studio@elenavance.art',
  instagramHandle: '@elenavance.studio',
  representedBy: 'Galerie Nordraum, Zurich',
  bio: 'Elena Vance (b. 1988) works across mineral pigment painting, cast limestone, and architectural photography. Her practice investigates how weathered stone, raw linen, and diffuse daylight register quiet passages of time.',
  statement:
    'Working with crushed marble dust, charred cedar, and unbleached Belgian linen, each piece is constructed through slow accretion and subtraction. Rather than depicting landscape, the surfaces hold physical memory—chalky sediment, hairline fractures, and warm tonal shifts calibrated for contemplative gallery spaces.',
  exhibitions: [
    {
      year: 2025,
      title: 'Sediment and Interval',
      venue: 'Kunsthalle Aarau',
      city: 'Aarau, Switzerland',
      type: 'Solo',
    },
    {
      year: 2024,
      title: 'Quiet Limestone',
      venue: 'Galerie Nordraum',
      city: 'Zurich, Switzerland',
      type: 'Solo',
    },
    {
      year: 2024,
      title: 'Forms of Silence',
      venue: 'Kyoto Art Center',
      city: 'Kyoto, Japan',
      type: 'Group',
    },
    {
      year: 2023,
      title: 'Mineral & Horizon',
      venue: 'Fondazione Pietra',
      city: 'Milan, Italy',
      type: 'Group',
    },
  ],
};

export const COLLECTIONS: readonly Collection[] = [
  {
    id: 'quiet-limestone',
    slug: 'quiet-limestone',
    title: 'Quiet Limestone',
    yearRange: '2024–2025',
    subtitle: 'Mineral pigment and raw linen studies',
    statement:
      'A series of large-format reliefs and monoliths built from Jura limestone dust, slaked lime, and unprimed linen, examining matte light absorption.',
    artworkCount: 3,
    coverImageUrl: createGalleryPlateUri('#EAE5DD', '#D4CBC0', '#9E9386', '#575049', 'portrait'),
    coverImageAlt: 'Warm stone neutral composition from the Quiet Limestone collection',
  },
  {
    id: 'thermal-and-ash',
    slug: 'thermal-and-ash',
    title: 'Thermal & Ash',
    yearRange: '2023–2024',
    subtitle: 'Charred timber, iron oxide, and bronze',
    statement:
      'Works shaped by controlled kiln firing and oxidation, contrasting velvety carbon surfaces against warm travertine and brushed bronze.',
    artworkCount: 3,
    coverImageUrl: createGalleryPlateUri('#DFD8CE', '#443E38', '#B8A898', '#2C2723', 'landscape'),
    coverImageAlt: 'Charcoal and warm ochre study from the Thermal and Ash collection',
  },
  {
    id: 'spatial-intervals',
    slug: 'spatial-intervals',
    title: 'Spatial Intervals',
    yearRange: '2022–2025',
    subtitle: 'Architectural photography and site installations',
    statement:
      'Silver gelatin prints and suspended plaster planes documenting thresholds of natural light across brutalist and monastic interiors.',
    artworkCount: 3,
    coverImageUrl: createGalleryPlateUri('#F2EFE9', '#C8C0B4', '#8A8177', '#3B3631', 'square'),
    coverImageAlt: 'Minimalist architectural light study from Spatial Intervals',
  },
];

export const ARTWORKS: readonly Artwork[] = [
  {
    id: 'art-01',
    slug: 'jura-monolith-iv',
    title: 'Jura Monolith IV',
    year: 2025,
    category: 'Painting',
    medium: 'Crushed limestone, slaked lime, and raw pigment on Belgian linen',
    dimensions: '180 × 140 cm',
    collectionId: 'quiet-limestone',
    collectionTitle: 'Quiet Limestone',
    availability: 'Available',
    priceUsd: 14500,
    location: 'Zurich Studio',
    description:
      'Twelve hand-troweled layers of Jura limestone paste over coarse Belgian linen, sanded back to reveal subtle warm umber undertones along the vertical seam.',
    curatorialNote:
      'Positioned as the anchor work of the 2025 Aarau solo presentation, Jura Monolith IV shifts markedly between morning and late-afternoon oblique light.',
    aspectRatio: 'portrait',
    palette: ['#EAE5DD', '#D1C7BA', '#9C8F80', '#4A433C'],
    imageUrl: createGalleryPlateUri('#EAE5DD', '#D1C7BA', '#9C8F80', '#4A433C', 'portrait'),
    imageAlt: 'Jura Monolith IV textured warm stone painting on linen',
    featured: true,
  },
  {
    id: 'art-02',
    slug: 'travertine-threshold',
    title: 'Travertine Threshold',
    year: 2024,
    category: 'Sculpture',
    medium: 'Honed Roman travertine and patinated bronze dowel',
    dimensions: '62 × 38 × 28 cm',
    collectionId: 'quiet-limestone',
    collectionTitle: 'Quiet Limestone',
    availability: 'Available',
    priceUsd: 9800,
    location: 'Galerie Nordraum, Zurich',
    description:
      'Carved from a single quarry offcut with its natural porous cavities left unfilled, bisected by a flush hairline inlay of hand-rubbed bronze.',
    curatorialNote:
      'Designed to rest on a low limestone plinth, inviting close inspection of the geological strata.',
    aspectRatio: 'square',
    palette: ['#E5DFD5', '#C4B9AA', '#8C7A65', '#3D352E'],
    imageUrl: createGalleryPlateUri('#E5DFD5', '#C4B9AA', '#8C7A65', '#3D352E', 'square'),
    imageAlt: 'Travertine Threshold carved stone sculpture with bronze inlay',
    featured: true,
  },
  {
    id: 'art-03',
    slug: 'chalk-horizon-ii',
    title: 'Chalk Horizon II',
    year: 2024,
    category: 'Mixed Media',
    medium: 'Gesso, marble dust, and graphite on birch panel',
    dimensions: '120 × 160 cm',
    collectionId: 'quiet-limestone',
    collectionTitle: 'Quiet Limestone',
    availability: 'Acquired',
    priceUsd: null,
    location: 'Private Collection, Basel',
    description:
      'A horizontal study divided by an incised graphite line two-thirds down the panel, balancing dense matte chalk above warm raw birch.',
    curatorialNote:
      'Demonstrates the artist’s restrained architectural proportioning and tactile surface burnishing.',
    aspectRatio: 'landscape',
    palette: ['#F1EDE6', '#D9D2C7', '#A69D91', '#383430'],
    imageUrl: createGalleryPlateUri('#F1EDE6', '#D9D2C7', '#A69D91', '#383430', 'landscape'),
    imageAlt: 'Chalk Horizon II minimalist mixed media panel',
    featured: false,
  },
  {
    id: 'art-04',
    slug: 'kiln-study-no-7',
    title: 'Kiln Study No. 7',
    year: 2024,
    category: 'Mixed Media',
    medium: 'Charred Japanese cedar, iron oxide, and beeswax on panel',
    dimensions: '150 × 110 cm',
    collectionId: 'thermal-and-ash',
    collectionTitle: 'Thermal & Ash',
    availability: 'Available',
    priceUsd: 12200,
    location: 'Zurich Studio',
    description:
      'Vertical cedar planks treated with traditional yakisugi charring, sealed in raw beeswax and brushed with warm ochre iron oxide.',
    curatorialNote:
      'The surface absorbs direct illumination while catching grazing highlights along the raised winter grain.',
    aspectRatio: 'portrait',
    palette: ['#DFD8CE', '#3F3A34', '#A8896C', '#24201C'],
    imageUrl: createGalleryPlateUri('#DFD8CE', '#3F3A34', '#A8896C', '#24201C', 'portrait'),
    imageAlt: 'Kiln Study No. 7 charred cedar and beeswax relief',
    featured: true,
  },
  {
    id: 'art-05',
    slug: 'ash-vessel-pair',
    title: 'Ash Vessel Pair',
    year: 2023,
    category: 'Sculpture',
    medium: 'Wood-fired stoneware with wild feldspar glaze',
    dimensions: '44 × 24 × 24 cm (each)',
    collectionId: 'thermal-and-ash',
    collectionTitle: 'Thermal & Ash',
    availability: 'Available',
    priceUsd: 6400,
    edition: 'Unique pair',
    location: 'Kyoto Studio',
    description:
      'Hand-coiled stoneware forms fired for ninety hours in an anagama kiln, allowing natural fly-ash deposits to vitrify into pale celadon and warm umber.',
    curatorialNote:
      'Exhibited alongside photographic studies at Kyoto Art Center in 2024.',
    aspectRatio: 'square',
    palette: ['#DDD6CB', '#8A8175', '#5C5349', '#2E2A26'],
    imageUrl: createGalleryPlateUri('#DDD6CB', '#8A8175', '#5C5349', '#2E2A26', 'square'),
    imageAlt: 'Ash Vessel Pair wood-fired stoneware sculptures',
    featured: false,
  },
  {
    id: 'art-06',
    slug: 'oxidation-field-iii',
    title: 'Oxidation Field III',
    year: 2023,
    category: 'Painting',
    medium: 'Raw umber, burnt sienna, and limewash on canvas',
    dimensions: '140 × 190 cm',
    collectionId: 'thermal-and-ash',
    collectionTitle: 'Thermal & Ash',
    availability: 'Exhibition Only',
    priceUsd: null,
    location: 'Kunsthalle Aarau (On Loan)',
    description:
      'Expansive mineral washes applied while the canvas lay flat on the studio floor, forming organic sedimentary rings as the water evaporated.',
    curatorialNote:
      'Currently on institutional loan through Autumn 2026.',
    aspectRatio: 'landscape',
    palette: ['#E6DDD0', '#B08D6E', '#6E5644', '#332A24'],
    imageUrl: createGalleryPlateUri('#E6DDD0', '#B08D6E', '#6E5644', '#332A24', 'landscape'),
    imageAlt: 'Oxidation Field III large-scale mineral pigment painting',
    featured: true,
  },
  {
    id: 'art-07',
    slug: 'cloister-aperture-11am',
    title: 'Cloister Aperture, 11:00 AM',
    year: 2025,
    category: 'Photography',
    medium: 'Archival pigment print on Hahnemühle Photo Rag Baryta',
    dimensions: '90 × 120 cm',
    collectionId: 'spatial-intervals',
    collectionTitle: 'Spatial Intervals',
    availability: 'Available',
    priceUsd: 4200,
    edition: 'Edition 2 of 5 + 1 AP',
    location: 'Zurich Studio',
    description:
      'Large-format architectural photograph capturing a single shaft of winter sunlight bisecting a poured-concrete gallery corridor in Vals.',
    curatorialNote:
      'Printed in-house on heavyweight cotton rag and mounted in an oiled smoked-oak shadow box.',
    aspectRatio: 'portrait',
    palette: ['#EDEAE4', '#B8B2A8', '#757068', '#292724'],
    imageUrl: createGalleryPlateUri('#EDEAE4', '#B8B2A8', '#757068', '#292724', 'portrait'),
    imageAlt: 'Cloister Aperture 11:00 AM architectural light photograph',
    featured: true,
  },
  {
    id: 'art-08',
    slug: 'suspended-plaster-planes',
    title: 'Suspended Plaster Planes',
    year: 2024,
    category: 'Installation',
    medium: 'Cast gypsum plaster, stainless tension cable, and ambient daylight',
    dimensions: '340 × 480 × 220 cm (variable)',
    collectionId: 'spatial-intervals',
    collectionTitle: 'Spatial Intervals',
    availability: 'Exhibition Only',
    priceUsd: null,
    location: 'Galerie Nordraum Archive',
    description:
      'Three ultra-thin cast plaster slabs suspended in parallel alignment, functioning as passive light baffles that shift tonal warmth as viewers walk around them.',
    curatorialNote:
      'Site-responsive installation adaptable to ceiling heights between 3.2 and 5 meters.',
    aspectRatio: 'landscape',
    palette: ['#F3F0EA', '#DAD4CA', '#9F978C', '#4E4942'],
    imageUrl: createGalleryPlateUri('#F3F0EA', '#DAD4CA', '#9F978C', '#4E4942', 'landscape'),
    imageAlt: 'Suspended Plaster Planes minimalist architectural installation',
    featured: false,
  },
  {
    id: 'art-09',
    slug: 'kyoto-wall-study-ii',
    title: 'Kyoto Wall Study II',
    year: 2022,
    category: 'Photography',
    medium: 'Hand-toned silver gelatin print on fiber paper',
    dimensions: '75 × 75 cm',
    collectionId: 'spatial-intervals',
    collectionTitle: 'Spatial Intervals',
    availability: 'Available',
    priceUsd: 3600,
    edition: 'Edition 4 of 7',
    location: 'Kyoto Studio',
    description:
      'Close-range study of an earthen shikkui plaster wall after rain, selenium-toned for warm neutral midtones and deep shadow separation.',
    curatorialNote:
      'Early photographic study that directly informed the surface textures of the Quiet Limestone paintings.',
    aspectRatio: 'square',
    palette: ['#E8E3DA', '#AFA79B', '#6B645B', '#2B2824'],
    imageUrl: createGalleryPlateUri('#E8E3DA', '#AFA79B', '#6B645B', '#2B2824', 'square'),
    imageAlt: 'Kyoto Wall Study II silver gelatin photograph of earthen plaster',
    featured: false,
  },
];

export function getArtworksByCategory(category: ArtworkCategory): readonly Artwork[] {
  if (category === 'All') {
    return ARTWORKS;
  }
  return ARTWORKS.filter((artwork) => artwork.category === category);
}

export function getFeaturedArtworks(): readonly Artwork[] {
  return ARTWORKS.filter((artwork) => artwork.featured);
}

export function getArtworkBySlug(slug: string): Artwork | undefined {
  return ARTWORKS.find((artwork) => artwork.slug === slug);
}

export function getCollectionBySlug(slug: string): Collection | undefined {
  return COLLECTIONS.find((collection) => collection.slug === slug);
}

export function getArtworksByCollection(collectionId: string): readonly Artwork[] {
  return ARTWORKS.filter((artwork) => artwork.collectionId === collectionId);
}

export function getPortfolioStats(): PortfolioStats {
  const availableWorks = ARTWORKS.filter(
    (artwork) => artwork.availability === 'Available'
  ).length;
  const distinctCategories = new Set(ARTWORKS.map((artwork) => artwork.category));

  return {
    totalWorks: ARTWORKS.length,
    availableWorks,
    collectionsCount: COLLECTIONS.length,
    categoriesCount: distinctCategories.size,
  };
}