import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type PublishEnvironment = 'production' | 'preview';

interface PreflightSummary {
  buildReady: boolean;
  envConfigured: boolean;
  targetVerified: boolean;
}

interface ValidatedPublishPayload {
  confirmed: true;
  project: 'art-portfolio';
  environment: PublishEnvironment;
  confirmationPhrase: string;
  preflight: PreflightSummary;
  requestedBy: string;
  notes?: string;
}

interface VercelDeployResponse {
  job?: {
    id?: string;
    state?: string;
    createdAt?: number;
  };
}

interface PublishRecord {
  confirmationId: string;
  project: 'art-portfolio';
  environment: PublishEnvironment;
  status: 'dispatched' | 'recorded';
  confirmedAt: string;
  requestedBy: string;
  confirmationPhrase: string;
  preflight: PreflightSummary;
  notes?: string;
  vercelJobId?: string;
  vercelJobState?: string;
  persisted: boolean;
}

interface PublishErrorResponse {
  ok: false;
  error: string;
  details?: string[];
}

interface PublishSuccessResponse {
  ok: true;
  data: PublishRecord;
}

const EXPECTED_PROJECT = 'art-portfolio' as const;
const VALID_ENVIRONMENTS: ReadonlySet<PublishEnvironment> = new Set([
  'production',
  'preview',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function validatePreflight(value: unknown): {
  valid: boolean;
  preflight?: PreflightSummary;
  errors: string[];
} {
  if (!isRecord(value)) {
    return {
      valid: false,
      errors: ['preflight summary object is required'],
    };
  }

  const errors: string[] = [];
  if (value.buildReady !== true) {
    errors.push('preflight.buildReady must be true');
  }
  if (value.envConfigured !== true) {
    errors.push('preflight.envConfigured must be true');
  }
  if (value.targetVerified !== true) {
    errors.push('preflight.targetVerified must be true');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    preflight: {
      buildReady: true,
      envConfigured: true,
      targetVerified: true,
    },
    errors: [],
  };
}

function validatePayload(body: unknown): {
  valid: boolean;
  payload?: ValidatedPublishPayload;
  errors: string[];
} {
  if (!isRecord(body)) {
    return {
      valid: false,
      errors: ['Request body must be a JSON object'],
    };
  }

  const errors: string[] = [];

  if (body.confirmed !== true) {
    errors.push('Explicit confirmation (confirmed: true) is required to publish');
  }

  if (body.project !== EXPECTED_PROJECT) {
    errors.push(`Target project must be "${EXPECTED_PROJECT}"`);
  }

  const environment = body.environment;
  if (
    typeof environment !== 'string' ||
    !VALID_ENVIRONMENTS.has(environment as PublishEnvironment)
  ) {
    errors.push('environment must be either "production" or "preview"');
  }

  if (!isNonEmptyString(body.confirmationPhrase)) {
    errors.push('confirmationPhrase must be a non-empty string');
  } else if (
    body.confirmationPhrase.trim().toUpperCase() !== 'SHIP ART-PORTFOLIO' &&
    body.confirmationPhrase.trim().toUpperCase() !== 'CONFIRM'
  ) {
    errors.push(
      'confirmationPhrase must match "SHIP ART-PORTFOLIO" or "CONFIRM"'
    );
  }

  const preflightResult = validatePreflight(body.preflight);
  if (!preflightResult.valid) {
    errors.push(...preflightResult.errors);
  }

  if (
    body.notes !== undefined &&
    typeof body.notes !== 'string'
  ) {
    errors.push('notes must be a string when provided');
  }

  if (
    body.requestedBy !== undefined &&
    !isNonEmptyString(body.requestedBy)
  ) {
    errors.push('requestedBy must be a non-empty string when provided');
  }

  if (errors.length > 0 || !preflightResult.preflight) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    payload: {
      confirmed: true,
      project: EXPECTED_PROJECT,
      environment: environment as PublishEnvironment,
      confirmationPhrase: (body.confirmationPhrase as string).trim(),
      preflight: preflightResult.preflight,
      requestedBy: isNonEmptyString(body.requestedBy)
        ? body.requestedBy.trim()
        : 'studio-admin',
      notes: typeof body.notes === 'string' && body.notes.trim().length > 0
        ? body.notes.trim()
        : undefined,
    },
    errors: [],
  };
}

async function persistPublishRecord(record: PublishRecord): Promise<boolean> {
  try {
    const logDir = path.join(process.cwd(), '.vercel');
    const logFile = path.join(logDir, 'publish-confirmations.json');
    await mkdir(logDir, { recursive: true });

    let existing: PublishRecord[] = [];
    try {
      const raw = await readFile(logFile, 'utf8');
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        existing = parsed as PublishRecord[];
      }
    } catch {
      existing = [];
    }

    const updated = [...existing.slice(-49), record];
    await writeFile(logFile, JSON.stringify(updated, null, 2), 'utf8');
    return true;
  } catch {
    return false;
  }
}

async function dispatchVercelHook(
  hookUrl: string,
  payload: ValidatedPublishPayload,
  confirmationId: string
): Promise<{
  ok: boolean;
  jobId?: string;
  jobState?: string;
  error?: string;
}> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(hookUrl);
  } catch {
    return { ok: false, error: 'Configured VERCEL_DEPLOY_HOOK_URL is invalid' };
  }

  if (parsedUrl.protocol !== 'https:') {
    return {
      ok: false,
      error: 'Configured VERCEL_DEPLOY_HOOK_URL must use HTTPS',
    };
  }

  try {
    const response = await fetch(parsedUrl.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        confirmationId,
        project: payload.project,
        environment: payload.environment,
        requestedBy: payload.requestedBy,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return {
        ok: false,
        error: `Vercel deploy hook returned status ${response.status}`,
      };
    }

    let deployData: VercelDeployResponse = {};
    try {
      deployData = (await response.json()) as VercelDeployResponse;
    } catch {
      deployData = {};
    }

    return {
      ok: true,
      jobId: deployData.job?.id,
      jobState: deployData.job?.state,
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to reach Vercel deploy hook';
    return { ok: false, error: message };
  }
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<PublishSuccessResponse | PublishErrorResponse>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: 'Invalid JSON payload',
      },
      { status: 400 }
    );
  }

  const validation = validatePayload(body);
  if (!validation.valid || !validation.payload) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Publish confirmation validation failed',
        details: validation.errors,
      },
      { status: 400 }
    );
  }

  const payload = validation.payload;
  const confirmationId = randomUUID();
  const confirmedAt = new Date().toISOString();
  const deployHookUrl = process.env.VERCEL_DEPLOY_HOOK_URL?.trim();

  let status: 'dispatched' | 'recorded' = 'recorded';
  let vercelJobId: string | undefined;
  let vercelJobState: string | undefined;

  if (deployHookUrl) {
    const dispatchResult = await dispatchVercelHook(
      deployHookUrl,
      payload,
      confirmationId
    );
    if (!dispatchResult.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: dispatchResult.error ?? 'Failed to dispatch Vercel deployment',
        },
        { status: 502 }
      );
    }
    status = 'dispatched';
    vercelJobId = dispatchResult.jobId;
    vercelJobState = dispatchResult.jobState;
  }

  const record: PublishRecord = {
    confirmationId,
    project: payload.project,
    environment: payload.environment,
    status,
    confirmedAt,
    requestedBy: payload.requestedBy,
    confirmationPhrase: payload.confirmationPhrase,
    preflight: payload.preflight,
    notes: payload.notes,
    vercelJobId,
    vercelJobState,
    persisted: false,
  };

  record.persisted = await persistPublishRecord(record);

  return NextResponse.json(
    {
      ok: true,
      data: record,
    },
    { status: 201 }
  );
}