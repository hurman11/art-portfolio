"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FolderGit2,
  Globe,
  Loader2,
  Rocket,
  ShieldCheck,
  X,
} from "lucide-react";

export type PublishTargetEnvironment = "production" | "preview";

export interface PublishTargetSummary {
  sourcePath: string;
  projectName: string;
  environment: PublishTargetEnvironment;
  branch?: string;
  commitSha?: string;
  domain?: string;
}

export interface PublishConfirmationPayload {
  projectName: string;
  environment: PublishTargetEnvironment;
  confirmedAt: string;
}

export interface PublishConfirmModalProps {
  isOpen: boolean;
  target: PublishTargetSummary;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onConfirm: (payload: PublishConfirmationPayload) => void | Promise<void>;
}

export function PublishConfirmModal({
  isOpen,
  target,
  isSubmitting = false,
  errorMessage = null,
  onClose,
  onConfirm,
}: PublishConfirmModalProps): React.ReactElement | null {
  const [acknowledged, setAcknowledged] = useState<boolean>(false);
  const [typedProjectName, setTypedProjectName] = useState<string>("");

  const titleId = useId();
  const descriptionId = useId();
  const projectInputId = useId();
  const checkboxId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect((): void => {
    if (!isOpen) {
      setAcknowledged(false);
      setTypedProjectName("");
    }
  }, [isOpen, target.projectName, target.environment]);

  useEffect((): (() => void) | void => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout((): void => {
      inputRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return (): void => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  const trimmedInput = typedProjectName.trim();
  const isProjectNameMatched = trimmedInput === target.projectName;
  const canConfirm = acknowledged && isProjectNameMatched && !isSubmitting;
  const isProduction = target.environment === "production";

  const handleBackdropClick = (
    event: React.MouseEvent<HTMLDivElement>
  ): void => {
    if (event.target === event.currentTarget && !isSubmitting) {
      onClose();
    }
  };

  const handleProjectInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    setTypedProjectName(event.target.value);
  };

  const handleAcknowledgementChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    setAcknowledged(event.target.checked);
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();
    if (!canConfirm) {
      return;
    }

    await onConfirm({
      projectName: target.projectName,
      environment: target.environment,
      confirmedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 px-4 py-6 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 text-stone-900 shadow-2xl">
        <div className="flex items-start justify-between border-b border-stone-200 bg-white px-6 py-5">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                isProduction
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-stone-200 bg-stone-100 text-stone-700"
              }`}
            >
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone-500">
                Deployment Sign-Off
              </p>
              <h2
                id={titleId}
                className="mt-0.5 font-serif text-xl font-medium tracking-tight text-stone-900"
              >
                Confirm Vercel Publish
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close confirmation dialog"
            className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
          <p id={descriptionId} className="text-sm leading-relaxed text-stone-600">
            Verify the source directory, Vercel project target, and deployment
            environment below before initiating the release.
          </p>

          <dl className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-stone-500">
                <FolderGit2 className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                Source Path
              </dt>
              <dd className="font-mono text-xs text-stone-800 break-all sm:text-right">
                {target.sourcePath}
              </dd>
            </div>

            <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Vercel Project
              </dt>
              <dd className="font-mono text-xs font-semibold text-stone-900 sm:text-right">
                {target.projectName}
              </dd>
            </div>

            <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-stone-500">
                <Globe className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                Target Environment
              </dt>
              <dd className="sm:text-right">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
                    isProduction
                      ? "border-amber-300 bg-amber-50 text-amber-900"
                      : "border-stone-300 bg-stone-100 text-stone-800"
                  }`}
                >
                  {target.environment}
                </span>
              </dd>
            </div>

            {target.branch ? (
              <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Git Branch
                </dt>
                <dd className="font-mono text-xs text-stone-700 sm:text-right">
                  {target.branch}
                  {target.commitSha ? ` (${target.commitSha.slice(0, 7)})` : ""}
                </dd>
              </div>
            ) : null}

            {target.domain ? (
              <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Target Domain
                </dt>
                <dd className="font-mono text-xs text-stone-700 sm:text-right">
                  {target.domain}
                </dd>
              </div>
            ) : null}
          </dl>

          {isProduction ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <span>
                You are shipping directly to <strong>production</strong>. Live
                traffic on <span className="font-mono">{target.projectName}</span>{" "}
                will be updated immediately upon deployment completion.
              </span>
            </div>
          ) : null}

          <div className="space-y-3">
            <div>
              <label
                htmlFor={projectInputId}
                className="block text-xs font-medium text-stone-700"
              >
                Type{" "}
                <span className="rounded bg-stone-200/80 px-1.5 py-0.5 font-mono text-stone-900">
                  {target.projectName}
                </span>{" "}
                to confirm target project
              </label>
              <div className="relative mt-1.5">
                <input
                  ref={inputRef}
                  id={projectInputId}
                  type="text"
                  value={typedProjectName}
                  onChange={handleProjectInputChange}
                  disabled={isSubmitting}
                  placeholder={target.projectName}
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 pr-9 font-mono text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10 disabled:cursor-not-allowed disabled:bg-stone-100"
                />
                {isProjectNameMatched ? (
                  <CheckCircle2
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            </div>

            <label
              htmlFor={checkboxId}
              className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-xs leading-relaxed text-stone-700 transition-colors hover:border-stone-300"
            >
              <input
                id={checkboxId}
                type="checkbox"
                checked={acknowledged}
                onChange={handleAcknowledgementChange}
                disabled={isSubmitting}
                className="mt-0.5 h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-900"
              />
              <span>
                I have verified the source path, Vercel project name, and{" "}
                <span className="font-medium text-stone-900">
                  {target.environment}
                </span>{" "}
                environment, and authorize this deployment.
              </span>
            </label>
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
            >
              {errorMessage}
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-2.5 border-t border-stone-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canConfirm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-stone-50 transition-colors hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Deploying to Vercel...
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  Confirm &amp; Ship
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PublishConfirmModal;