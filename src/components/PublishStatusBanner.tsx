"use client";

import { useState, type ReactElement } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  GitBranch,
  Globe,
  Loader2,
  RotateCcw,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export type PublishState =
  | "idle"
  | "validating"
  | "ready"
  | "confirming"
  | "deploying"
  | "published"
  | "failed";

export interface VercelDeploymentSummary {
  projectName: string;
  environment: "production" | "preview";
  targetBranch?: string;
  region?: string;
  deploymentId?: string;
  deploymentUrl?: string;
  commitSha?: string;
  buildDurationMs?: number;
}

export interface PublishStatusBannerProps {
  status: PublishState;
  confirmedAt?: string | Date | null;
  confirmedBy?: string | null;
  deployment?: VercelDeploymentSummary | null;
  errorMessage?: string | null;
  publishHref?: string;
  onRetry?: () => void;
  className?: string;
}

interface StatusVisualConfig {
  label: string;
  headline: string;
  description: string;
  containerClass: string;
  badgeClass: string;
  iconClass: string;
  icon: LucideIcon;
  animateIcon: boolean;
}

const STATUS_CONFIG: Record<PublishState, StatusVisualConfig> = {
  idle: {
    label: "Pre-Flight Pending",
    headline: "Awaiting release validation",
    description:
      "Run pre-flight checks to verify build readiness, environment variables, and Vercel target configuration.",
    containerClass: "border-stone-200 bg-stone-50/90 text-stone-900",
    badgeClass: "border-stone-300 bg-white text-stone-700",
    iconClass: "text-stone-600",
    icon: ShieldCheck,
    animateIcon: false,
  },
  validating: {
    label: "Validating",
    headline: "Running pre-flight checks",
    description:
      "Inspecting Next.js production build status, environment configuration, and Vercel project linkage.",
    containerClass: "border-stone-300 bg-stone-100/80 text-stone-900",
    badgeClass: "border-stone-300 bg-white text-stone-800",
    iconClass: "text-stone-700",
    icon: Loader2,
    animateIcon: true,
  },
  ready: {
    label: "Ready to Ship",
    headline: "All pre-flight checks passed",
    description:
      "Explicit operator confirmation is required before triggering the Vercel deployment.",
    containerClass: "border-stone-300 bg-white text-stone-900",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    iconClass: "text-emerald-700",
    icon: CheckCircle2,
    animateIcon: false,
  },
  confirming: {
    label: "Awaiting Confirmation",
    headline: "Confirmation recorded, preparing ship",
    description:
      "Release approval has been logged and the deployment payload is queued for Vercel.",
    containerClass: "border-amber-200 bg-amber-50/60 text-stone-900",
    badgeClass: "border-amber-300 bg-amber-100/80 text-amber-900",
    iconClass: "text-amber-700",
    icon: Clock,
    animateIcon: false,
  },
  deploying: {
    label: "Deploying",
    headline: "Shipping to Vercel",
    description:
      "Uploading build artifacts and promoting the release on the configured Vercel target.",
    containerClass: "border-stone-300 bg-stone-100 text-stone-900",
    badgeClass: "border-stone-400 bg-white text-stone-900",
    iconClass: "text-stone-800",
    icon: Loader2,
    animateIcon: true,
  },
  published: {
    label: "Published",
    headline: "Deployment live on Vercel",
    description:
      "The curated portfolio release is confirmed, built, and serving traffic.",
    containerClass: "border-emerald-200 bg-emerald-50/40 text-stone-900",
    badgeClass: "border-emerald-300 bg-emerald-100/70 text-emerald-900",
    iconClass: "text-emerald-700",
    icon: CheckCircle2,
    animateIcon: false,
  },
  failed: {
    label: "Publish Blocked",
    headline: "Deployment or pre-flight check failed",
    description:
      "Resolve the reported issue before re-confirming the release to Vercel.",
    containerClass: "border-rose-200 bg-rose-50/50 text-stone-900",
    badgeClass: "border-rose-300 bg-rose-100/80 text-rose-900",
    iconClass: "text-rose-700",
    icon: AlertTriangle,
    animateIcon: false,
  },
};

function formatConfirmationTimestamp(
  value: string | Date | null | undefined
): string | null {
  if (!value) {
    return null;
  }

  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function formatBuildDuration(ms: number | undefined): string | null {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms < 0) {
    return null;
  }

  if (ms < 1000) {
    return `${Math.round(ms)}ms`;
  }

  return `${(ms / 1000).toFixed(1)}s`;
}

function normalizeExternalUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function PublishStatusBanner({
  status,
  confirmedAt = null,
  confirmedBy = null,
  deployment = null,
  errorMessage = null,
  publishHref,
  onRetry,
  className = "",
}: PublishStatusBannerProps): ReactElement {
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  const config = STATUS_CONFIG[status];
  const StatusIcon = config.icon;
  const formattedTimestamp = formatConfirmationTimestamp(confirmedAt);
  const formattedDuration = formatBuildDuration(deployment?.buildDurationMs);
  const deploymentHref = deployment?.deploymentUrl
    ? normalizeExternalUrl(deployment.deploymentUrl)
    : null;

  const handleCopyUrl = async (): Promise<void> => {
    if (!deploymentHref || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(deploymentHref);
      setCopiedUrl(true);
      window.setTimeout(() => {
        setCopiedUrl(false);
      }, 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <section
      aria-live="polite"
      aria-label="Publish and deployment status"
      className={`rounded-sm border p-5 sm:p-6 transition-colors ${config.containerClass} ${className}`.trim()}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 shrink-0">
            <StatusIcon
              aria-hidden="true"
              className={`h-5 w-5 ${config.iconClass} ${
                config.animateIcon ? "animate-spin" : ""
              }`.trim()}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.14em] ${config.badgeClass}`}
              >
                {config.label}
              </span>

              {deployment ? (
                <span className="text-xs font-medium tracking-wide text-stone-600">
                  Target:{" "}
                  <span className="font-mono text-stone-900">
                    {deployment.projectName}
                  </span>
                </span>
              ) : null}
            </div>

            <h2 className="font-serif text-lg font-normal tracking-tight text-stone-900 sm:text-xl">
              {config.headline}
            </h2>

            <p className="max-w-2xl text-sm leading-relaxed text-stone-600">
              {status === "failed" && errorMessage ? errorMessage : config.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
          {status === "failed" && onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-stone-800 transition-colors hover:border-stone-400 hover:bg-stone-50"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              Re-run Checks
            </button>
          ) : null}

          {publishHref ? (
            <Link
              href={publishHref}
              className="inline-flex items-center gap-1.5 rounded-sm border border-stone-900 bg-stone-900 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-stone-50 transition-colors hover:bg-stone-800"
            >
              Open Pre-Flight
            </Link>
          ) : null}

          {deploymentHref ? (
            <div className="flex items-center gap-1.5">
              <a
                href={deploymentHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-stone-900 transition-colors hover:border-stone-400 hover:bg-stone-50"
              >
                Visit Deployment
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={handleCopyUrl}
                aria-label="Copy deployment URL"
                className="inline-flex items-center justify-center rounded-sm border border-stone-300 bg-white p-1.5 text-stone-700 transition-colors hover:border-stone-400 hover:bg-stone-50"
              >
                {copiedUrl ? (
                  <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-700" />
                ) : (
                  <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {(formattedTimestamp || deployment) ? (
        <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-stone-200/80 pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <dt className="flex items-center gap-1.5 uppercase tracking-[0.12em] text-stone-500">
              <Clock aria-hidden="true" className="h-3.5 w-3.5" />
              Confirmation
            </dt>
            <dd className="font-medium text-stone-900">
              {formattedTimestamp ? (
                <span className="tabular-nums">
                  {formattedTimestamp}
                  {confirmedBy ? ` · ${confirmedBy}` : ""}
                </span>
              ) : (
                <span className="text-stone-500">Not yet confirmed</span>
              )}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="flex items-center gap-1.5 uppercase tracking-[0.12em] text-stone-500">
              <Globe aria-hidden="true" className="h-3.5 w-3.5" />
              Vercel Environment
            </dt>
            <dd className="font-medium capitalize text-stone-900">
              {deployment ? (
                <span>
                  {deployment.environment}
                  {deployment.region ? ` · ${deployment.region}` : ""}
                </span>
              ) : (
                <span className="text-stone-500">Unassigned</span>
              )}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="flex items-center gap-1.5 uppercase tracking-[0.12em] text-stone-500">
              <GitBranch aria-hidden="true" className="h-3.5 w-3.5" />
              Source Revision
            </dt>
            <dd className="font-mono text-stone-900">
              {deployment?.targetBranch || deployment?.commitSha ? (
                <span>
                  {deployment.targetBranch ?? "main"}
                  {deployment.commitSha ? ` @ ${deployment.commitSha.slice(0, 7)}` : ""}
                </span>
              ) : (
                <span className="font-sans text-stone-500">Pending snapshot</span>
              )}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="uppercase tracking-[0.12em] text-stone-500">
              Deployment Summary
            </dt>
            <dd className="font-mono text-stone-900">
              {deployment?.deploymentId || formattedDuration ? (
                <span>
                  {deployment?.deploymentId ?? "queued"}
                  {formattedDuration ? ` · ${formattedDuration}` : ""}
                </span>
              ) : (
                <span className="font-sans text-stone-500">No active build</span>
              )}
            </dd>
          </div>
        </dl>
      ) : null}
    </section>
  );
}

export default PublishStatusBanner;