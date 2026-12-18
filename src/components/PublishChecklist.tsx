"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

export type CheckStatus = "pass" | "warn" | "fail";

export interface PublishCheckItem {
  id: string;
  category: string;
  label: string;
  description: string;
  status: CheckStatus;
  detail?: string;
  durationMs?: number;
}

export interface PublishChecklistProps {
  checks: PublishCheckItem[];
  projectTarget?: string;
  isRunning?: boolean;
  onRerun?: () => void;
}

interface StatusConfig {
  label: string;
  badgeClass: string;
  iconClass: string;
  rowAccentClass: string;
}

const STATUS_CONFIG: Record<CheckStatus, StatusConfig> = {
  pass: {
    label: "Passed",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    iconClass: "text-emerald-700",
    rowAccentClass: "border-stone-200 bg-white",
  },
  warn: {
    label: "Warning",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    iconClass: "text-amber-600",
    rowAccentClass: "border-amber-200/80 bg-amber-50/30",
  },
  fail: {
    label: "Failed",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    iconClass: "text-rose-700",
    rowAccentClass: "border-rose-200 bg-rose-50/40",
  },
};

function renderStatusIcon(status: CheckStatus): React.JSX.Element {
  const iconClass = STATUS_CONFIG[status].iconClass;
  if (status === "pass") {
    return <CheckCircle2 className={`h-5 w-5 shrink-0 ${iconClass}`} aria-hidden="true" />;
  }
  if (status === "warn") {
    return <AlertTriangle className={`h-5 w-5 shrink-0 ${iconClass}`} aria-hidden="true" />;
  }
  return <XCircle className={`h-5 w-5 shrink-0 ${iconClass}`} aria-hidden="true" />;
}

export function PublishChecklist({
  checks,
  projectTarget = "art-portfolio",
  isRunning = false,
  onRerun,
}: PublishChecklistProps): React.JSX.Element {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [activeFilter, setActiveFilter] = useState<"all" | CheckStatus>("all");

  const passCount = checks.filter((item) => item.status === "pass").length;
  const warnCount = checks.filter((item) => item.status === "warn").length;
  const failCount = checks.filter((item) => item.status === "fail").length;

  const filteredChecks =
    activeFilter === "all"
      ? checks
      : checks.filter((item) => item.status === activeFilter);

  const toggleExpand = (id: string): void => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const overallStatusLabel =
    failCount > 0
      ? "Blocked — resolve failed checks"
      : warnCount > 0
        ? "Ready with warnings"
        : "All pre-flight checks passed";

  const overallBadgeClass =
    failCount > 0
      ? "border-rose-200 bg-rose-50 text-rose-800"
      : warnCount > 0
        ? "border-amber-200 bg-amber-50 text-amber-800"
        : "border-emerald-200 bg-emerald-50 text-emerald-800";

  return (
    <section
      aria-label="Pre-flight verification checklist"
      className="rounded-2xl border border-stone-200 bg-stone-50/70 p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-stone-900">
            <ShieldCheck className="h-5 w-5 text-stone-700" aria-hidden="true" />
            <h2 className="text-lg font-medium tracking-tight">
              Pre-Flight Verification
            </h2>
          </div>
          <p className="text-sm text-stone-600">
            Target project:{" "}
            <span className="font-mono text-xs font-medium text-stone-800">
              {projectTarget}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${overallBadgeClass}`}
          >
            {overallStatusLabel}
          </span>

          {onRerun ? (
            <button
              type="button"
              onClick={onRerun}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRunning ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {isRunning ? "Verifying..." : "Re-run checks"}
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter checks by status">
          {(
            [
              { key: "all", label: `All (${checks.length})` },
              { key: "pass", label: `Passed (${passCount})` },
              { key: "warn", label: `Warnings (${warnCount})` },
              { key: "fail", label: `Failed (${failCount})` },
            ] as const
          ).map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab.key)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-stone-900 text-stone-50"
                    : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-stone-500">
          {passCount} of {checks.length} checks passing
        </p>
      </div>

      {filteredChecks.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-stone-300 bg-white px-4 py-8 text-center text-sm text-stone-500">
          No verification checks match the selected filter.
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {filteredChecks.map((check) => {
            const config = STATUS_CONFIG[check.status];
            const hasDetail = Boolean(check.detail && check.detail.trim().length > 0);
            const isExpanded = Boolean(expandedIds[check.id]);

            return (
              <li
                key={check.id}
                className={`rounded-xl border transition-colors ${config.rowAccentClass}`}
              >
                <div className="flex items-start justify-between gap-4 p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">{renderStatusIcon(check.status)}</div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium uppercase tracking-wider text-stone-500">
                          {check.category}
                        </span>
                        <span className="text-stone-300" aria-hidden="true">
                          /
                        </span>
                        <h3 className="text-sm font-medium text-stone-900">
                          {check.label}
                        </h3>
                      </div>
                      <p className="text-sm leading-relaxed text-stone-600">
                        {check.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {typeof check.durationMs === "number" ? (
                      <span className="hidden font-mono text-xs text-stone-400 sm:inline">
                        {check.durationMs}ms
                      </span>
                    ) : null}

                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.badgeClass}`}
                    >
                      {config.label}
                    </span>

                    {hasDetail ? (
                      <button
                        type="button"
                        onClick={() => toggleExpand(check.id)}
                        aria-expanded={isExpanded}
                        aria-label={`Toggle details for ${check.label}`}
                        className="rounded-lg p-1 text-stone-500 transition-colors hover:bg-stone-200/60 hover:text-stone-800"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    ) : null}
                  </div>
                </div>

                {hasDetail && isExpanded ? (
                  <div className="border-t border-stone-200/80 bg-stone-100/60 px-4 py-3">
                    <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-stone-700">
                      {check.detail}
                    </pre>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default PublishChecklist;