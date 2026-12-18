export type ArtworkCategory =
  | "Painting"
  | "Sculpture"
  | "Photography"
  | "Mixed Media"
  | "Installation"
  | "Works on Paper";

export type ArtworkAvailability =
  | "available"
  | "reserved"
  | "sold"
  | "private-collection"
  | "exhibition-only";

export type DimensionUnit = "cm" | "in";

export interface ArtworkDimensions {
  width: number;
  height: number;
  depth?: number;
  unit: DimensionUnit;
}

export interface ArtworkImage {
  url: string;
  alt: string;
  width: number;
  height: number;
  blurDataUrl?: string;
  caption?: string;
}

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  year: number;
  category: ArtworkCategory;
  medium: string;
  dimensions: ArtworkDimensions;
  description: string;
  curatorialNote?: string;
  provenance?: string;
  availability: ArtworkAvailability;
  price?: number;
  currency?: "USD" | "EUR" | "GBP";
  edition?: string;
  featured: boolean;
  collectionId?: string;
  exhibitionIds: string[];
  primaryImage: ArtworkImage;
  detailImages: ArtworkImage[];
  tags: string[];
}

export interface Collection {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  yearRange: string;
  description: string;
  curatorialEssay?: string;
  coverImage: ArtworkImage;
  artworkIds: string[];
  featured: boolean;
  order: number;
}

export type ExhibitionType = "solo" | "group" | "art-fair" | "biennale";

export interface Exhibition {
  id: string;
  slug: string;
  title: string;
  type: ExhibitionType;
  venue: string;
  city: string;
  country: string;
  startDate: string;
  endDate: string;
  description: string;
  curatorialText?: string;
  coverImage: ArtworkImage;
  installationImages: ArtworkImage[];
  artworkIds: string[];
  catalogUrl?: string;
  pressUrl?: string;
  status: "upcoming" | "current" | "past";
}

export interface ArtistEducation {
  institution: string;
  degree: string;
  location: string;
  year: number;
}

export interface ArtistAward {
  title: string;
  organization: string;
  location: string;
  year: number;
}

export interface GalleryRepresentation {
  galleryName: string;
  city: string;
  country: string;
  websiteUrl: string;
  contactEmail?: string;
}

export interface ArtistSocialLink {
  platform: "instagram" | "artsy" | "website" | "linkedin" | "vimeo";
  label: string;
  url: string;
}

export interface ArtistProfile {
  name: string;
  tagline: string;
  location: string;
  studioLocation: string;
  email: string;
  inquiryEmail: string;
  statement: string;
  biography: string[];
  portraitImage: ArtworkImage;
  education: ArtistEducation[];
  awards: ArtistAward[];
  representation: GalleryRepresentation[];
  socialLinks: ArtistSocialLink[];
  pressQuotes: Array<{
    quote: string;
    source: string;
    year: number;
  }>;
}