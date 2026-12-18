import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';

export const dynamic = 'force-dynamic';

type PreflightStatus = 'pass' | 'warn' | 'fail';

interface PreflightCheck {
  id: string;
  label: string;
  status: PreflightStatus;
  detail: string;
  required: boolean;
}

interface PreflightSummary {
  passed: number;
  warnings: number;
  failed: number;
  total: number;
}

interface PreflightResponse {
  project: string;
  targetPath: string;
  vercelProject: string;
  readyToPublish: boolean;
  requiresConfirmation: boolean;
  checkedAt: string;
  checks: PreflightCheck[];
  summary: PreflightSummary;
}

interface PackageJsonShape {
  name?: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
}

interface VercelProjectJson {
  projectId?: string;
  orgId?: string;
  projectName?: string;
}

const TARGET_PROJECT_PATH = '/home/art/projects/art-portfolio';
const VERCEL_PROJECT_NAME = 'art-portfolio';

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function isDirectory(targetPath: string): Promise<boolean> {
  try {
    const stats = await fs.stat(targetPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

async function readJsonFile<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function resolveProjectRoot(): Promise<{ root: string; usingFallback: boolean }> {
  if (await isDirectory(TARGET_PROJECT_PATH)) {
    return { root: TARGET_PROJECT_PATH, usingFallback: false };
  }
  return { root: process.cwd(), usingFallback: true };
}

async function checkProjectDirectory(root: string, usingFallback: boolean): Promise<PreflightCheck> {
  const exists = await isDirectory(root);
  if (!exists) {
    return {
      id: 'project-directory',
      label: 'Project Directory',
      status: 'fail',
      detail: `Target directory ${TARGET_PROJECT_PATH} was not found.`,
      required: true,
    };
  }

  if (usingFallback) {
    return {
      id: 'project-directory',
      label: 'Project Directory',
      status: 'warn',
      detail: `${TARGET_PROJECT_PATH} not mounted; inspecting active workspace ${root}.`,
      required: true,
    };
  }

  return {
    id: 'project-directory',
    label: 'Project Directory',
    status: 'pass',
    detail: `Verified project root at ${root}.`,
    required: true,
  };
}

async function checkPackageManifest(root: string): Promise<PreflightCheck> {
  const pkgPath = path.join(root, 'package.json');
  const pkg = await readJsonFile<PackageJsonShape>(pkgPath);

  if (!pkg) {
    return {
      id: 'package-json',
      label: 'Package Manifest',
      status: 'fail',
      detail: 'Missing or invalid package.json in project root.',
      required: true,
    };
  }

  const hasBuildScript = Boolean(pkg.scripts && typeof pkg.scripts.build === 'string');
  const hasNextDependency = Boolean(pkg.dependencies && typeof pkg.dependencies.next === 'string');

  if (!hasBuildScript || !hasNextDependency) {
    return {
      id: 'package-json',
      label: 'Package Manifest',
      status: 'fail',
      detail: 'package.json must define a "build" script and "next" dependency.',
      required: true,
    };
  }

  return {
    id: 'package-json',
    label: 'Package Manifest',
    status: 'pass',
    detail: `Valid manifest for "${pkg.name ?? VERCEL_PROJECT_NAME}" with Next.js ${pkg.dependencies?.next ?? ''}.`.trim(),
    required: true,
  };
}

async function checkNextConfig(root: string): Promise<PreflightCheck> {
  const candidates = ['next.config.ts', 'next.config.mjs', 'next.config.js'];
  for (const filename of candidates) {
    if (await pathExists(path.join(root, filename))) {
      return {
        id: 'next-config',
        label: 'Next.js Configuration',
        status: 'pass',
        detail: `Found ${filename}.`,
        required: true,
      };
    }
  }

  return {
    id: 'next-config',
    label: 'Next.js Configuration',
    status: 'fail',
    detail: 'No next.config.ts, next.config.mjs, or next.config.js found.',
    required: true,
  };
}

async function checkTypeScriptConfig(root: string): Promise<PreflightCheck> {
  const tsconfigPath = path.join(root, 'tsconfig.json');
  const exists = await pathExists(tsconfigPath);

  if (!exists) {
    return {
      id: 'tsconfig',
      label: 'TypeScript Configuration',
      status: 'fail',
      detail: 'Missing tsconfig.json in project root.',
      required: true,
    };
  }

  return {
    id: 'tsconfig',
    label: 'TypeScript Configuration',
    status: 'pass',
    detail: 'tsconfig.json present.',
    required: true,
  };
}

async function checkBuildArtifact(root: string): Promise<PreflightCheck> {
  const nextDir = path.join(root, '.next');
  const buildIdPath = path.join(nextDir, 'BUILD_ID');

  if (await pathExists(buildIdPath)) {
    const buildId = (await fs.readFile(buildIdPath, 'utf8')).trim();
    return {
      id: 'build-output',
      label: 'Production Build Artifact',
      status: 'pass',
      detail: `Verified .next/BUILD_ID (${buildId}).`,
      required: false,
    };
  }

  if (await isDirectory(nextDir)) {
    return {
      id: 'build-output',
      label: 'Production Build Artifact',
      status: 'warn',
      detail: '.next directory exists without BUILD_ID; Vercel will run a fresh production build.',
      required: false,
    };
  }

  return {
    id: 'build-output',
    label: 'Production Build Artifact',
    status: 'warn',
    detail: 'No local .next build found; Vercel will execute next build during deployment.',
    required: false,
  };
}

async function checkVercelTarget(root: string): Promise<PreflightCheck> {
  const vercelProjectPath = path.join(root, '.vercel', 'project.json');
  const linkedProject = await readJsonFile<VercelProjectJson>(vercelProjectPath);
  const hasVercelToken = Boolean(process.env.VERCEL_TOKEN);
  const hasProjectEnv = Boolean(process.env.VERCEL_PROJECT_ID || process.env.VERCEL_ORG_ID);

  if (linkedProject?.projectId && linkedProject?.orgId) {
    const resolvedName = linkedProject.projectName ?? VERCEL_PROJECT_NAME;
    return {
      id: 'vercel-target',
      label: 'Vercel Project Target',
      status: 'pass',
      detail: `Linked to Vercel project "${resolvedName}" (${linkedProject.projectId}).`,
      required: true,
    };
  }

  if (hasVercelToken || hasProjectEnv) {
    return {
      id: 'vercel-target',
      label: 'Vercel Project Target',
      status: 'pass',
      detail: `Environment configured for Vercel target "${VERCEL_PROJECT_NAME}".`,
      required: true,
    };
  }

  return {
    id: 'vercel-target',
    label: 'Vercel Project Target',
    status: 'warn',
    detail: `No .vercel/project.json or VERCEL_TOKEN detected; deployment will target "${VERCEL_PROJECT_NAME}" upon CLI auth.`,
    required: false,
  };
}

function summarizeChecks(checks: PreflightCheck[]): PreflightSummary {
  let passed = 0;
  let warnings = 0;
  let failed = 0;

  for (const check of checks) {
    if (check.status === 'pass') {
      passed += 1;
    } else if (check.status === 'warn') {
      warnings += 1;
    } else {
      failed += 1;
    }
  }

  return {
    passed,
    warnings,
    failed,
    total: checks.length,
  };
}

export async function GET(): Promise<NextResponse<PreflightResponse | { error: string }>> {
  try {
    const { root, usingFallback } = await resolveProjectRoot();

    const checks = await Promise.all([
      checkProjectDirectory(root, usingFallback),
      checkPackageManifest(root),
      checkNextConfig(root),
      checkTypeScriptConfig(root),
      checkBuildArtifact(root),
      checkVercelTarget(root),
    ]);

    const summary = summarizeChecks(checks);
    const readyToPublish = summary.failed === 0;

    const response: PreflightResponse = {
      project: VERCEL_PROJECT_NAME,
      targetPath: TARGET_PROJECT_PATH,
      vercelProject: VERCEL_PROJECT_NAME,
      readyToPublish,
      requiresConfirmation: true,
      checkedAt: new Date().toISOString(),
      checks,
      summary,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to run pre-flight checks.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}