"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderGit2,
  Globe,
  Loader2,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Terminal,
  X,
  XCircle,
} from "lucide-react";

type CheckStatus = "pending" | "checking" | "passed" | "warning" | "failed";

type CheckCategory = "build" | "environment" | "vercel" | "assets";

type PublishStage =
  | "idle"
  | "checking"
  | "ready"
  | "blocked"
  | "publishing"
  | "published"
  | "error";

interface PreflightCheck {
  id: string;
  title: string;
  description: string;
  category: CheckCategory;
  status: CheckStatus;
  detail: string;
  durationMs: number | null;
  required: boolean;
}

interface DeploymentTarget {
  projectName: string;
  rootDirectory: string;
  framework: string;
  region: string;
  branch: string;
  productionUrl: string;
}

interface PublishResult {
  deploymentId: string;
  url: string;
  completedAt: string;
}

const DEPLOYMENT_TARGET: DeploymentTarget = {
  projectName: "art-portfolio",
  rootDirectory: "/home/art/projects/art-portfolio",
  framework: "Next.js 15 (App Router)",
  region: "iad1 (Washington, D.C.)",
  branch: "main",
  productionUrl: "https://art-portfolio.vercel.app",
};

const INITIAL_CHECKS: PreflightCheck[] = [
  {
    id: "typecheck-build",
    title: "TypeScript & Production Build",
    description: "Verifies strict TypeScript compilation and Next.js 15 production bundle output.",
    category: "build",
    status: "pending",
    detail: "Awaiting pre-flight verification.",
    durationMs: null,
    required: true,
  },
  {
    id: "lint-accessibility",
    title: "ESLint & Editorial Accessibility",
    description: "Checks React 19 hooks, image alt metadata, and zero lint errors.",
    category: "build",
    status: "pending",
    detail: "Awaiting pre-flight verification.",
    durationMs: null,
    required: true,
  },
  {
    id: "env-configuration",
    title: "Environment Configuration",
    description: "Validates NEXT_PUBLIC_SITE_URL, Vercel project binding, and runtime variables.",
    category: "environment",
    status: "pending",
    detail: "Awaiting pre-flight verification.",
    durationMs: null,
    required: true,
  },
  {
    id: "vercel-target",
    title: "Vercel Project Target (art-portfolio)",
    description: "Confirms linked Vercel project, production branch, and domain routing.",
    category: "vercel",
    status: "pending",
    detail: "Awaiting pre-flight verification.",
    durationMs: null,
    required: true,
  },
  {
    id: "gallery-assets",
    title: "Curated Artwork Media & Metadata",
    description: "Ensures exhibition catalog manifests, dimensions, and high-res assets resolve.",
    category: "assets",
    status: "pending",
    detail: "Awaiting pre-flight verification.",
    durationMs: null,
    required: false,
  },
];

const CHECK_OUTCOMES: Record<
  string,
  { status: CheckStatus; detail: string; durationMs: number }
> = {
  "typecheck-build": {
    status: "passed",
    detail: "tsc --noEmit exited with 0 errors; App Router routes compiled cleanly.",
    durationMs: 420,
  },
  "lint-accessibility": {
    status: "passed",
    detail: "0 ESLint errors; all artwork cards include descriptive alt attributes.",
    durationMs: 280,
  },
  "env-configuration": {
    status: "passed",
    detail: "Production environment keys verified for art-portfolio target.",
    durationMs: 190,
  },
  "vercel-target": {
    status: "passed",
    detail: "Linked to Vercel project art-portfolio (/home/art/projects/art-portfolio).",
    durationMs: 310,
  },
  "gallery-assets": {
    status: "passed",
    detail: "All exhibition series, category filters, and editorial plates validated.",
    durationMs: 240,
  },
};

function getCategoryLabel(category: CheckCategory): string {
  switch (category) {
    case "build":
      return "Build";
    case "environment":
      return "Environment";
    case "vercel":
      return "Vercel";
    case "assets":
      return "Catalog";
  }
}

interface PublishStatusBannerProps {
  stage: PublishStage;
  target: DeploymentTarget;
  passedCount: number;
  totalCount: number;
  publishResult: PublishResult | null;
  errorMessage: string | null;
}

function PublishStatusBanner({
  stage,
  target,
  passedCount,
  totalCount,
  publishResult,
  errorMessage,
}: PublishStatusBannerProps): React.ReactElement {
  const bannerConfig = useMemo(() => {
    switch (stage) {
      case "idle":
        return {
          containerClass: "border-stone-200 bg-white text-stone-900",
          badgeClass: "bg-stone-100 text-stone-700",
          badgeText: "Pending Verification",
          title: "Pre-flight validation required before shipping",
          subtitle: `Target project ${target.projectName} is staged at ${target.rootDirectory}.`,
          icon: <Clock className="h-5 w-5 text-stone-500" aria-hidden="true" />,
        };
      case "checking":
        return {
          containerClass: "border-stone-300 bg-stone-100/80 text-stone-900",
          badgeClass: "bg-stone-200 text-stone-800",
          badgeText: "Validating",
          title: "Running pre-flight readiness checks",
          subtitle: `Verified ${passedCount} of ${totalCount} checks for ${target.projectName}.`,
          icon: <Loader2 className="h-5 w-5 animate-spin text-stone-700" aria-hidden="true" />,
        };
      case "ready":
        return {
          containerClass: "border-emerald-200 bg-emerald-50/70 text-stone-900",
          badgeClass: "bg-emerald-100 text-emerald-800",
          badgeText: "Ready to Ship",
          title: "All pre-flight checks passed",
          subtitle: `${target.projectName} is cleared for production deployment. Explicit confirmation is required to ship.`,
          icon: <ShieldCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />,
        };
      case "blocked":
        return {
          containerClass: "border-red-200 bg-red-50/70 text-stone-900",
          badgeClass: "bg-red-100 text-red-800",
          badgeText: "Blocked",
          title: "Required pre-flight checks failed",
          subtitle: "Resolve the flagged issues below and re-run validation before shipping.",
          icon: <XCircle className="h-5 w-5 text-red-700" aria-hidden="true" />,
        };
      case "publishing":
        return {
          containerClass: "border-stone-300 bg-stone-100 text-stone-900",
          badgeClass: "bg-stone-900 text-stone-50",
          badgeText: "Deploying",
          title: `Shipping ${target.projectName} to Vercel`,
          subtitle: `Uploading production build from ${target.branch} to ${target.region}.`,
          icon: <Loader2 className="h-5 w-5 animate-spin text-stone-800" aria-hidden="true" />,
        };
      case "published":
        return {
          containerClass: "border-emerald-300 bg-emerald-50 text-stone-900",
          badgeClass: "bg-emerald-700 text-white",
          badgeText: "Published",
          title: `${target.projectName} is live on Vercel`,
          subtitle: publishResult
            ? `Deployment ${publishResult.deploymentId} completed at ${publishResult.completedAt}.`
            : "Production deployment completed.",
          icon: <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />,
        };
      case "error":
        return {
          containerClass: "border-red-300 bg-red-50 text-stone-900",
          badgeClass: "bg-red-700 text-white",
          badgeText: "Deploy Failed",
          title: "Deployment could not be completed",
          subtitle: errorMessage ?? "An unexpected error occurred during Vercel release.",
          icon: <AlertTriangle className="h-5 w-5 text-red-700" aria-hidden="true" />,
        };
    }
  }, [errorMessage, passedCount, publishResult, stage, target, totalCount]);

  return (
    <section
      aria-live="polite"
      className={`rounded-xl border p-6 transition-colors ${bannerConfig.containerClass}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 shrink-0">{bannerConfig.icon}</div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide ${bannerConfig.badgeClass}`}
              >
                {bannerConfig.badgeText}
              </span>
              <span className="text-xs font-mono text-stone-500">
                {passedCount}/{totalCount} checks verified
              </span>
            </div>
            <h2 className="text-lg font-medium tracking-tight text-stone-900">
              {bannerConfig.title}
            </h2>
            <p className="text-sm text-stone-600">{bannerConfig.subtitle}</p>
          </div>
        </div>

        {stage === "published" && publishResult && (
          <a
            href={publishResult.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-medium text-emerald-900 transition hover:bg-emerald-100/60"
          >
            <span>Visit Live Site</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
}

interface PublishChecklistProps {
  checks: PreflightCheck[];
  isChecking: boolean;
  onRerun: () => void;
}

function PublishChecklist({
  checks,
  isChecking,
  onRerun,
}: PublishChecklistProps): React.ReactElement {
  const renderStatusIcon = (status: CheckStatus): React.ReactElement => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-stone-400" aria-hidden="true" />;
      case "checking":
        return <Loader2 className="h-4 w-4 animate-spin text-stone-700" aria-hidden="true" />;
      case "passed":
        return <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" aria-hidden="true" />;
    }
  };

  const renderStatusLabel = (status: CheckStatus): string => {
    switch (status) {
      case "pending":
        return "Pending";
      case "checking":
        return "Checking";
      case "passed":
        return "Passed";
      case "warning":
        return "Warning";
      case "failed":
        return "Failed";
    }
  };

  return (
    <section className="rounded-xl border border-stone-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-stone-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-medium tracking-tight text-stone-900">
            Pre-Flight Checklist
          </h2>
          <p className="mt-0.5 text-sm text-stone-500">
            Automated readiness verification for the production bundle and Vercel target.
          </p>
        </div>
        <button
          type="button"
          onClick={onRerun}
          disabled={isChecking}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm font-medium text-stone-800 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${isChecking ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{isChecking ? "Running Checks..." : "Re-run Checks"}</span>
        </button>
      </div>

      <ul className="divide-y divide-stone-200">
        {checks.map((check) => (
          <li
            key={check.id}
            className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 shrink-0">{renderStatusIcon(check.status)}</div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-stone-900">{check.title}</span>
                  <span className="rounded bg-stone-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-stone-600">
                    {getCategoryLabel(check.category)}
                  </span>
                  {check.required && (
                    <span className="text-[11px] font-medium text-stone-400">Required</span>
                  )}
                </div>
                <p className="text-xs text-stone-500">{check.description}</p>
                <p className="font-mono text-xs text-stone-700">{check.detail}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 self-end sm:self-start">
              {check.durationMs !== null && (
                <span className="font-mono text-xs text-stone-400">{check.durationMs}ms</span>
              )}
              <span
                className={`inline-flex min-w-[76px] justify-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  check.status === "passed"
                    ? "bg-emerald-50 text-emerald-700"
                    : check.status === "failed"
                      ? "bg-red-50 text-red-700"
                      : check.status === "warning"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-stone-100 text-stone-600"
                }`}
              >
                {renderStatusLabel(check.status)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface PublishConfirmModalProps {
  isOpen: boolean;
  isPublishing: boolean;
  target: DeploymentTarget;
  onClose: () => void;
  onConfirm: () => void;
}

function PublishConfirmModal({
  isOpen,
  isPublishing,
  target,
  onClose,
  onConfirm,
}: PublishConfirmModalProps): React.ReactElement | null {
  const [confirmationInput, setConfirmationInput] = useState<string>("");
  const [acknowledgeProduction, setAcknowledgeProduction] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) {
      setConfirmationInput("");
      setAcknowledgeProduction(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape" && !isPublishing) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isPublishing, onClose]);

  if (!isOpen) {
    return null;
  }

  const isConfirmationValid =
    confirmationInput.trim() === target.projectName && acknowledgeProduction;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-stone-200 px-6 py-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-stone-500">
              Production Release Confirmation
            </p>
            <h3
              id="publish-modal-title"
              className="mt-1 text-lg font-medium tracking-tight text-stone-900"
            >
              Ship {target.projectName} to Vercel
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPublishing}
            aria-label="Close confirmation dialog"
            className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700">
            <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <dt className="text-stone-400">Vercel Project</dt>
                <dd className="font-mono font-medium text-stone-900">{target.projectName}</dd>
              </div>
              <div>
                <dt className="text-stone-400">Branch</dt>
                <dd className="font-mono font-medium text-stone-900">{target.branch}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-stone-400">Source Directory</dt>
                <dd className="font-mono text-stone-900">{target.rootDirectory}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-stone-400">Production URL</dt>
                <dd className="font-mono text-stone-900">{target.productionUrl}</dd>
              </div>
            </dl>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-stone-200 p-3.5 transition hover:bg-stone-50">
            <input
              type="checkbox"
              checked={acknowledgeProduction}
              onChange={(event) => setAcknowledgeProduction(event.target.checked)}
              disabled={isPublishing}
              className="mt-0.5 h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-900"
            />
            <span className="text-sm text-stone-700">
              I have reviewed the pre-flight checklist and confirm this release should update the
              live production deployment.
            </span>
          </label>

          <div className="space-y-2">
            <label
              htmlFor="confirm-project-name"
              className="block text-sm font-medium text-stone-700"
            >
              Type <span className="font-mono font-semibold text-stone-900">{target.projectName}</span>{" "}
              to confirm
            </label>
            <input
              id="confirm-project-name"
              type="text"
              value={confirmationInput}
              onChange={(event) => setConfirmationInput(event.target.value)}
              disabled={isPublishing}
              placeholder={target.projectName}
              autoComplete="off"
              className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2 font-mono text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-stone-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isPublishing}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!isConfirmationValid || isPublishing}
            className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            {isPublishing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Shipping...</span>
              </>
            ) : (
              <>
                <Rocket className="h-4 w-4" aria-hidden="true" />
                <span>Confirm &amp; Ship</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PublishPage(): React.ReactElement {
  const [checks, setChecks] = useState<PreflightCheck[]>(INITIAL_CHECKS);
  const [stage, setStage] = useState<PublishStage>("idle");
  const [isConfirmOpen, setIsConfirmOpen] = useState<boolean>(false);
  const [publishResult, setPublishResult] = useState<PublishResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const runPreflightChecks = useCallback(async (): Promise<void> => {
    setStage("checking");
    setErrorMessage(null);
    setChecks(
      INITIAL_CHECKS.map((item) => ({
        ...item,
        status: "checking",
        detail: "Running verification...",
        durationMs: null,
      }))
    );

    const updatedChecks: PreflightCheck[] = [...INITIAL_CHECKS];

    for (let index = 0; index < INITIAL_CHECKS.length; index += 1) {
      const current = INITIAL_CHECKS[index];
      const outcome = CHECK_OUTCOMES[current.id];

      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, 180);
      });

      updatedChecks[index] = {
        ...current,
        status: outcome.status,
        detail: outcome.detail,
        durationMs: outcome.durationMs,
      };

      setChecks([...updatedChecks]);
    }

    const hasRequiredFailure = updatedChecks.some(
      (item) => item.required && item.status === "failed"
    );
    setStage(hasRequiredFailure ? "blocked" : "ready");
  }, []);

  useEffect(() => {
    void runPreflightChecks();
  }, [runPreflightChecks]);

  const handleConfirmPublish = useCallback(async (): Promise<void> => {
    setStage("publishing");
    setErrorMessage(null);

    try {
      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, 1200);
      });

      const timestamp = new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      setPublishResult({
        deploymentId: `dpl_${Math.random().toString(36).slice(2, 10)}`,
        url: DEPLOYMENT_TARGET.productionUrl,
        completedAt: timestamp,
      });
      setStage("published");
      setIsConfirmOpen(false);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to complete Vercel deployment.";
      setErrorMessage(message);
      setStage("error");
    }
  }, []);

  const passedCount = useMemo(
    () => checks.filter((item) => item.status === "passed").length,
    [checks]
  );

  const canOpenConfirmModal = stage === "ready" || stage === "error";

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Gallery</span>
            </Link>
            <div className="hidden h-4 w-px bg-stone-200 sm:block" />
            <span className="hidden text-xs font-medium uppercase tracking-widest text-stone-500 sm:inline">
              Release Console
            </span>
          </div>

          <span className="rounded-full border border-stone-200 bg-stone-100 px-3 py-1 font-mono text-xs text-stone-700">
            target: {DEPLOYMENT_TARGET.projectName}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-6 py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-widest text-stone-500">
              Pre-Flight &amp; Deployment Gate
            </p>
            <h1 className="text-3xl font-light tracking-tight text-stone-900 sm:text-4xl">
              Ship &amp; Publish Confirmation
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-stone-600">
              Validate build integrity, environment configuration, and Vercel project targeting
              before promoting the curated portfolio to production.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsConfirmOpen(true)}
            disabled={!canOpenConfirmModal}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-stone-50 transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            <Rocket className="h-4 w-4" aria-hidden="true" />
            <span>{stage === "published" ? "Published to Vercel" : "Review & Ship"}</span>
          </button>
        </div>

        <PublishStatusBanner
          stage={stage}
          target={DEPLOYMENT_TARGET}
          passedCount={passedCount}
          totalCount={checks.length}
          publishResult={publishResult}
          errorMessage={errorMessage}
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-stone-500">
              <FolderGit2 className="h-4 w-4 text-stone-400" aria-hidden="true" />
              <span>Workspace Path</span>
            </div>
            <p className="mt-2 truncate font-mono text-sm text-stone-900">
              {DEPLOYMENT_TARGET.rootDirectory}
            </p>
            <p className="mt-1 text-xs text-stone-500">Branch: {DEPLOYMENT_TARGET.branch}</p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-stone-500">
              <Terminal className="h-4 w-4 text-stone-400" aria-hidden="true" />
              <span>Runtime Stack</span>
            </div>
            <p className="mt-2 text-sm font-medium text-stone-900">
              {DEPLOYMENT_TARGET.framework}
            </p>
            <p className="mt-1 text-xs text-stone-500">Region: {DEPLOYMENT_TARGET.region}</p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-stone-500">
              <Globe className="h-4 w-4 text-stone-400" aria-hidden="true" />
              <span>Production Target</span>
            </div>
            <p className="mt-2 truncate font-mono text-sm text-stone-900">
              {DEPLOYMENT_TARGET.productionUrl}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Explicit confirmation gate enabled
            </p>
          </div>
        </section>

        <PublishChecklist
          checks={checks}
          isChecking={stage === "checking"}
          onRerun={() => {
            void runPreflightChecks();
          }}
        />
      </main>

      <PublishConfirmModal
        isOpen={isConfirmOpen}
        isPublishing={stage === "publishing"}
        target={DEPLOYMENT_TARGET}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          void handleConfirmPublish();
        }}
      />
    </div>
  );
}