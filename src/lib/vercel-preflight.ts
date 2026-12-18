import { access, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

export type PreflightStatus = 'pass' | 'warn' | 'fail';

export type PreflightCheckId =
  | 'source-path'
  | 'target-project'
  | 'vercel-config'
  | 'package-manifest'
  | 'build-readiness'
  | 'environment';

export interface PreflightCheckItem {
  id: PreflightCheckId;
  label: string;
  description: string;
  status: PreflightStatus;
  detail: string;
  required: boolean;
}

export interface VercelConfigSummary {
  exists: boolean;
  framework: string | null;
  buildCommand: string | null;
  outputDirectory: string | null;
  regions: string[];
}

export interface PreflightReport {
  ok: boolean;
  readyToShip: boolean;
  checkedAt: string;
  sourcePath: string;
  targetProject: string;
  framework: string;
  checks: PreflightCheckItem[];
  vercelConfig: VercelConfigSummary;
  blockers: string[];
  warnings: string[];
}

export interface PreflightOptions {
  sourcePath?: string;
  targetProject?: string;
}

export interface ShipConfirmationPayload {
  confirmed: boolean;
  targetProject: string;
  sourcePath: string;
  acknowledgedWarnings?: boolean;
}

export interface ShipValidationResult {
  allowed: boolean;
  reason: string | null;
}

export const DEFAULT_SOURCE_PATH = '/home/art/projects/art-portfolio';
export const DEFAULT_TARGET_PROJECT = 'art-portfolio';

const PROJECT_NAME_PATTERN = /^[a-z0-9](?:[a-z0-9._-]{0,98}[a-z0-9])?$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getString(record: Record<string, unknown>, key: string): string | null {
  const value = record[key];
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function getStringArray(record: Record<string, unknown>, key: string): string[] {
  const value = record[key];
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function isDirectory(targetPath: string): Promise<boolean> {
  try {
    const stats = await stat(targetPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

async function readJsonObject(filePath: string): Promise<Record<string, unknown> | null> {
  try {
    const raw = await readFile(filePath, 'utf8');
    const parsed: unknown = JSON.parse(raw);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function validateSourcePath(sourcePath: string): Promise<PreflightCheckItem> {
  const normalized = path.resolve(sourcePath);
  const exists = await pathExists(normalized);

  if (!exists) {
    return {
      id: 'source-path',
      label: 'Source Directory',
      description: 'Verify the local project root exists and is accessible.',
      status: 'fail',
      detail: `Directory not found at ${normalized}.`,
      required: true,
    };
  }

  const directory = await isDirectory(normalized);
  if (!directory) {
    return {
      id: 'source-path',
      label: 'Source Directory',
      description: 'Verify the local project root exists and is accessible.',
      status: 'fail',
      detail: `Expected a directory at ${normalized}, but found a file.`,
      required: true,
    };
  }

  return {
    id: 'source-path',
    label: 'Source Directory',
    description: 'Verify the local project root exists and is accessible.',
    status: 'pass',
    detail: `Verified project root at ${normalized}.`,
    required: true,
  };
}

function validateTargetProject(
  targetProject: string,
  packageName: string | null
): PreflightCheckItem {
  const trimmed = targetProject.trim();

  if (!PROJECT_NAME_PATTERN.test(trimmed)) {
    return {
      id: 'target-project',
      label: 'Vercel Project Target',
      description: 'Confirm target project identifier matches Vercel naming rules.',
      status: 'fail',
      detail: `Invalid Vercel project name "${trimmed}".`,
      required: true,
    };
  }

  if (trimmed !== DEFAULT_TARGET_PROJECT) {
    return {
      id: 'target-project',
      label: 'Vercel Project Target',
      description: 'Confirm target project identifier matches Vercel naming rules.',
      status: 'warn',
      detail: `Target project "${trimmed}" differs from default "${DEFAULT_TARGET_PROJECT}".`,
      required: true,
    };
  }

  if (packageName !== null && packageName !== trimmed) {
    return {
      id: 'target-project',
      label: 'Vercel Project Target',
      description: 'Confirm target project identifier matches Vercel naming rules.',
      status: 'warn',
      detail: `Target "${trimmed}" does not match package.json name "${packageName}".`,
      required: true,
    };
  }

  return {
    id: 'target-project',
    label: 'Vercel Project Target',
    description: 'Confirm target project identifier matches Vercel naming rules.',
    status: 'pass',
    detail: `Target project locked to "${trimmed}".`,
    required: true,
  };
}

async function inspectVercelConfig(
  sourcePath: string
): Promise<{ check: PreflightCheckItem; summary: VercelConfigSummary }> {
  const vercelConfigPath = path.join(sourcePath, 'vercel.json');
  const exists = await pathExists(vercelConfigPath);

  if (!exists) {
    return {
      check: {
        id: 'vercel-config',
        label: 'vercel.json Configuration',
        description: 'Check for explicit Vercel deployment configuration.',
        status: 'fail',
        detail: `Missing vercel.json in ${sourcePath}.`,
        required: true,
      },
      summary: {
        exists: false,
        framework: null,
        buildCommand: null,
        outputDirectory: null,
        regions: [],
      },
    };
  }

  const parsed = await readJsonObject(vercelConfigPath);
  if (!parsed) {
    return {
      check: {
        id: 'vercel-config',
        label: 'vercel.json Configuration',
        description: 'Check for explicit Vercel deployment configuration.',
        status: 'fail',
        detail: 'vercel.json exists but could not be parsed as a valid JSON object.',
        required: true,
      },
      summary: {
        exists: true,
        framework: null,
        buildCommand: null,
        outputDirectory: null,
        regions: [],
      },
    };
  }

  const framework = getString(parsed, 'framework');
  const buildCommand = getString(parsed, 'buildCommand');
  const outputDirectory = getString(parsed, 'outputDirectory');
  const regions = getStringArray(parsed, 'regions');

  if (framework !== null && framework !== 'nextjs') {
    return {
      check: {
        id: 'vercel-config',
        label: 'vercel.json Configuration',
        description: 'Check for explicit Vercel deployment configuration.',
        status: 'warn',
        detail: `vercel.json declares framework "${framework}" instead of "nextjs".`,
        required: true,
      },
      summary: {
        exists: true,
        framework,
        buildCommand,
        outputDirectory,
        regions,
      },
    };
  }

  return {
    check: {
      id: 'vercel-config',
      label: 'vercel.json Configuration',
      description: 'Check for explicit Vercel deployment configuration.',
      status: 'pass',
      detail: framework
        ? `Valid vercel.json detected (framework: ${framework}).`
        : 'Valid vercel.json detected with Next.js auto-detection.',
      required: true,
    },
    summary: {
      exists: true,
      framework,
      buildCommand,
      outputDirectory,
      regions,
    },
  };
}

async function inspectPackageManifest(sourcePath: string): Promise<{
  check: PreflightCheckItem;
  packageName: string | null;
  hasBuildScript: boolean;
  nextVersion: string | null;
}> {
  const pkgPath = path.join(sourcePath, 'package.json');
  const pkg = await readJsonObject(pkgPath);

  if (!pkg) {
    return {
      check: {
        id: 'package-manifest',
        label: 'Package Manifest',
        description: 'Validate package.json scripts and Next.js dependency.',
        status: 'fail',
        detail: `Missing or invalid package.json at ${pkgPath}.`,
        required: true,
      },
      packageName: null,
      hasBuildScript: false,
      nextVersion: null,
    };
  }

  const packageName = getString(pkg, 'name');
  const scripts = isRecord(pkg.scripts) ? pkg.scripts : null;
  const buildScript = scripts ? getString(scripts, 'build') : null;
  const dependencies = isRecord(pkg.dependencies) ? pkg.dependencies : null;
  const nextVersion = dependencies ? getString(dependencies, 'next') : null;

  if (!buildScript) {
    return {
      check: {
        id: 'package-manifest',
        label: 'Package Manifest',
        description: 'Validate package.json scripts and Next.js dependency.',
        status: 'fail',
        detail: 'package.json is missing a "build" script.',
        required: true,
      },
      packageName,
      hasBuildScript: false,
      nextVersion,
    };
  }

  if (!nextVersion) {
    return {
      check: {
        id: 'package-manifest',
        label: 'Package Manifest',
        description: 'Validate package.json scripts and Next.js dependency.',
        status: 'fail',
        detail: 'package.json dependencies must include "next".',
        required: true,
      },
      packageName,
      hasBuildScript: true,
      nextVersion: null,
    };
  }

  return {
    check: {
      id: 'package-manifest',
      label: 'Package Manifest',
      description: 'Validate package.json scripts and Next.js dependency.',
      status: 'pass',
      detail: `Found build script "${buildScript}" with next ${nextVersion}.`,
      required: true,
    },
    packageName,
    hasBuildScript: true,
    nextVersion,
  };
}

async function inspectBuildReadiness(
  sourcePath: string,
  hasBuildScript: boolean,
  nextVersion: string | null
): Promise<PreflightCheckItem> {
  if (!hasBuildScript || !nextVersion) {
    return {
      id: 'build-readiness',
      label: 'Build Readiness',
      description: 'Ensure Next.js configuration, TypeScript config, and app router entry exist.',
      status: 'fail',
      detail: 'Cannot verify build readiness without valid package.json build script and next dependency.',
      required: true,
    };
  }

  const nextConfigCandidates = ['next.config.ts', 'next.config.mjs', 'next.config.js'];
  const configChecks = await Promise.all(
    nextConfigCandidates.map((filename) => pathExists(path.join(sourcePath, filename)))
  );
  const hasNextConfig = configChecks.some(Boolean);
  const hasTsConfig = await pathExists(path.join(sourcePath, 'tsconfig.json'));
  const hasAppLayout =
    (await pathExists(path.join(sourcePath, 'src', 'app', 'layout.tsx'))) ||
    (await pathExists(path.join(sourcePath, 'app', 'layout.tsx')));
  const hasNextBuildArtifact = await pathExists(path.join(sourcePath, '.next', 'BUILD_ID'));

  if (!hasNextConfig || !hasTsConfig || !hasAppLayout) {
    const missing: string[] = [];
    if (!hasNextConfig) {
      missing.push('next.config.*');
    }
    if (!hasTsConfig) {
      missing.push('tsconfig.json');
    }
    if (!hasAppLayout) {
      missing.push('app/layout.tsx');
    }

    return {
      id: 'build-readiness',
      label: 'Build Readiness',
      description: 'Ensure Next.js configuration, TypeScript config, and app router entry exist.',
      status: 'fail',
      detail: `Missing required build files: ${missing.join(', ')}.`,
      required: true,
    };
  }

  if (!hasNextBuildArtifact) {
    return {
      id: 'build-readiness',
      label: 'Build Readiness',
      description: 'Ensure Next.js configuration, TypeScript config, and app router entry exist.',
      status: 'warn',
      detail: 'Project structure is valid; run "npm run build" locally or let Vercel execute the production build.',
      required: true,
    };
  }

  return {
    id: 'build-readiness',
    label: 'Build Readiness',
    description: 'Ensure Next.js configuration, TypeScript config, and app router entry exist.',
    status: 'pass',
    detail: 'Verified Next.js config, tsconfig.json, App Router layout, and .next/BUILD_ID artifact.',
    required: true,
  };
}

function inspectEnvironment(): PreflightCheckItem {
  const hasVercelToken = Boolean(process.env.VERCEL_TOKEN && process.env.VERCEL_TOKEN.trim().length > 0);
  const hasVercelOrg = Boolean(process.env.VERCEL_ORG_ID && process.env.VERCEL_ORG_ID.trim().length > 0);
  const hasVercelProject = Boolean(
    process.env.VERCEL_PROJECT_ID && process.env.VERCEL_PROJECT_ID.trim().length > 0
  );

  if (hasVercelToken && hasVercelOrg && hasVercelProject) {
    return {
      id: 'environment',
      label: 'Deployment Environment',
      description: 'Check optional Vercel CLI/API credentials for automated shipping.',
      status: 'pass',
      detail: 'VERCEL_TOKEN, VERCEL_ORG_ID, and VERCEL_PROJECT_ID are configured.',
      required: false,
    };
  }

  return {
    id: 'environment',
    label: 'Deployment Environment',
    description: 'Check optional Vercel CLI/API credentials for automated shipping.',
    status: 'warn',
    detail: 'Automated Vercel API tokens are not set; interactive Vercel CLI authentication will be used on ship.',
    required: false,
  };
}

export async function runVercelPreflight(
  options: PreflightOptions = {}
): Promise<PreflightReport> {
  const sourcePath = path.resolve(options.sourcePath ?? DEFAULT_SOURCE_PATH);
  const targetProject = (options.targetProject ?? DEFAULT_TARGET_PROJECT).trim();

  const sourceCheck = await validateSourcePath(sourcePath);
  const packageResult = await inspectPackageManifest(sourcePath);
  const targetCheck = validateTargetProject(targetProject, packageResult.packageName);
  const vercelResult = await inspectVercelConfig(sourcePath);
  const buildCheck = await inspectBuildReadiness(
    sourcePath,
    packageResult.hasBuildScript,
    packageResult.nextVersion
  );
  const envCheck = inspectEnvironment();

  const checks: PreflightCheckItem[] = [
    sourceCheck,
    targetCheck,
    vercelResult.check,
    packageResult.check,
    buildCheck,
    envCheck,
  ];

  const blockers = checks
    .filter((item) => item.status === 'fail')
    .map((item) => `${item.label}: ${item.detail}`);

  const warnings = checks
    .filter((item) => item.status === 'warn')
    .map((item) => `${item.label}: ${item.detail}`);

  const ok = blockers.length === 0;

  return {
    ok,
    readyToShip: ok,
    checkedAt: new Date().toISOString(),
    sourcePath,
    targetProject,
    framework: vercelResult.summary.framework ?? 'nextjs',
    checks,
    vercelConfig: vercelResult.summary,
    blockers,
    warnings,
  };
}

export function validateShipConfirmation(
  report: PreflightReport,
  payload: ShipConfirmationPayload
): ShipValidationResult {
  if (!payload.confirmed) {
    return {
      allowed: false,
      reason: 'Explicit user confirmation is required before shipping to Vercel.',
    };
  }

  if (!report.readyToShip || report.blockers.length > 0) {
    return {
      allowed: false,
      reason: `Pre-flight checks failed: ${report.blockers[0] ?? 'Resolve blockers before shipping.'}`,
    };
  }

  const normalizedPayloadPath = path.resolve(payload.sourcePath);
  if (normalizedPayloadPath !== report.sourcePath) {
    return {
      allowed: false,
      reason: `Source path mismatch: expected ${report.sourcePath}, received ${normalizedPayloadPath}.`,
    };
  }

  if (payload.targetProject.trim() !== report.targetProject) {
    return {
      allowed: false,
      reason: `Target project mismatch: expected "${report.targetProject}", received "${payload.targetProject.trim()}".`,
    };
  }

  if (report.warnings.length > 0 && payload.acknowledgedWarnings === false) {
    return {
      allowed: false,
      reason: 'Pre-flight warnings must be acknowledged before proceeding.',
    };
  }

  return {
    allowed: true,
    reason: null,
  };
}