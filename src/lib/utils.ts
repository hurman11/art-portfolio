export type ClassDictionary = Record<string, boolean | null | undefined>;

export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassDictionary
  | ClassValue[];

function collectClassNames(value: ClassValue, tokens: string[]): void {
  if (!value) {
    return;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.length > 0) {
      tokens.push(trimmed);
    }
    return;
  }

  if (typeof value === "number") {
    if (Number.isFinite(value) && value !== 0) {
      tokens.push(String(value));
    }
    return;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      collectClassNames(item, tokens);
    }
    return;
  }

  if (typeof value === "object") {
    for (const [key, enabled] of Object.entries(value)) {
      if (enabled) {
        const trimmed = key.trim();
        if (trimmed.length > 0) {
          tokens.push(trimmed);
        }
      }
    }
  }
}

export function cn(...inputs: ClassValue[]): string {
  const tokens: string[] = [];
  for (const input of inputs) {
    collectClassNames(input, tokens);
  }
  return tokens.join(" ");
}

export type DateFormatStyle = "short" | "medium" | "long" | "iso";

function toValidDate(input: Date | string | number): Date | null {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date;
}

export function formatDate(
  input: Date | string | number,
  style: DateFormatStyle = "medium",
  locale = "en-US"
): string {
  const date = toValidDate(input);
  if (!date) {
    return "Invalid date";
  }

  if (style === "iso") {
    return date.toISOString();
  }

  const optionsMap: Record<Exclude<DateFormatStyle, "iso">, Intl.DateTimeFormatOptions> = {
    short: {
      year: "numeric",
      month: "short",
      day: "numeric",
    },
    medium: {
      year: "numeric",
      month: "long",
      day: "numeric",
    },
    long: {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  };

  return new Intl.DateTimeFormat(locale, optionsMap[style]).format(date);
}

export function formatYear(input: Date | string | number): string {
  if (typeof input === "number" && Number.isInteger(input) && input >= 1000 && input <= 9999) {
    return String(input);
  }
  const date = toValidDate(input);
  if (!date) {
    return "";
  }
  return String(date.getUTCFullYear());
}

export function formatRelativeTime(
  input: Date | string | number,
  now: Date = new Date()
): string {
  const date = toValidDate(input);
  if (!date) {
    return "Invalid date";
  }

  const diffSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diffSeconds < 0) {
    return formatDate(date, "short");
  }
  if (diffSeconds < 60) {
    return "just now";
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return `${diffDays}d ago`;
  }

  return formatDate(date, "short");
}

export type PreflightStatus =
  | "pass"
  | "warn"
  | "fail"
  | "pending"
  | "running"
  | "ready"
  | "blocked"
  | "shipped";

export type ArtworkStatus = "available" | "sold" | "reserved" | "exhibition";

export type BadgeStatus = PreflightStatus | ArtworkStatus;

export interface StatusBadgeStyle {
  label: string;
  badgeClass: string;
  dotClass: string;
  textClass: string;
  borderClass: string;
}

const STATUS_BADGE_MAP: Record<BadgeStatus, StatusBadgeStyle> = {
  pass: {
    label: "Passed",
    badgeClass: "bg-emerald-50/80 text-emerald-800 border-emerald-200/80",
    dotClass: "bg-emerald-600",
    textClass: "text-emerald-800",
    borderClass: "border-emerald-200/80",
  },
  ready: {
    label: "Ready to Ship",
    badgeClass: "bg-emerald-50/80 text-emerald-800 border-emerald-200/80",
    dotClass: "bg-emerald-600",
    textClass: "text-emerald-800",
    borderClass: "border-emerald-200/80",
  },
  shipped: {
    label: "Shipped",
    badgeClass: "bg-stone-900 text-stone-50 border-stone-900",
    dotClass: "bg-emerald-400",
    textClass: "text-stone-50",
    borderClass: "border-stone-900",
  },
  warn: {
    label: "Warning",
    badgeClass: "bg-amber-50/80 text-amber-800 border-amber-200/80",
    dotClass: "bg-amber-500",
    textClass: "text-amber-800",
    borderClass: "border-amber-200/80",
  },
  fail: {
    label: "Failed",
    badgeClass: "bg-rose-50/80 text-rose-800 border-rose-200/80",
    dotClass: "bg-rose-600",
    textClass: "text-rose-800",
    borderClass: "border-rose-200/80",
  },
  blocked: {
    label: "Blocked",
    badgeClass: "bg-rose-50/80 text-rose-800 border-rose-200/80",
    dotClass: "bg-rose-600",
    textClass: "text-rose-800",
    borderClass: "border-rose-200/80",
  },
  running: {
    label: "Checking",
    badgeClass: "bg-stone-100 text-stone-700 border-stone-300/80",
    dotClass: "bg-stone-600 animate-pulse",
    textClass: "text-stone-700",
    borderClass: "border-stone-300/80",
  },
  pending: {
    label: "Pending",
    badgeClass: "bg-stone-100/80 text-stone-600 border-stone-200",
    dotClass: "bg-stone-400",
    textClass: "text-stone-600",
    borderClass: "border-stone-200",
  },
  available: {
    label: "Available",
    badgeClass: "bg-stone-100/90 text-stone-800 border-stone-300/80",
    dotClass: "bg-emerald-600",
    textClass: "text-stone-800",
    borderClass: "border-stone-300/80",
  },
  reserved: {
    label: "Reserved",
    badgeClass: "bg-amber-50/80 text-amber-800 border-amber-200/80",
    dotClass: "bg-amber-500",
    textClass: "text-amber-800",
    borderClass: "border-amber-200/80",
  },
  sold: {
    label: "Private Collection",
    badgeClass: "bg-stone-100/70 text-stone-500 border-stone-200/80",
    dotClass: "bg-stone-400",
    textClass: "text-stone-500",
    borderClass: "border-stone-200/80",
  },
  exhibition: {
    label: "On Exhibition",
    badgeClass: "bg-stone-900/95 text-stone-50 border-stone-800",
    dotClass: "bg-stone-200",
    textClass: "text-stone-50",
    borderClass: "border-stone-800",
  },
};

function isKnownBadgeStatus(value: string): value is BadgeStatus {
  return Object.prototype.hasOwnProperty.call(STATUS_BADGE_MAP, value);
}

export function getStatusBadgeStyle(status: BadgeStatus | string): StatusBadgeStyle {
  const normalized = status.trim().toLowerCase();
  if (isKnownBadgeStatus(normalized)) {
    return STATUS_BADGE_MAP[normalized];
  }

  return {
    label: status.trim() || "Unknown",
    badgeClass: "bg-stone-100 text-stone-600 border-stone-200",
    dotClass: "bg-stone-400",
    textClass: "text-stone-600",
    borderClass: "border-stone-200",
  };
}

export function getStatusLabel(status: BadgeStatus | string): string {
  return getStatusBadgeStyle(status).label;
}

export function getStatusBadgeClass(status: BadgeStatus | string): string {
  return cn(
    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide",
    getStatusBadgeStyle(status).badgeClass
  );
}