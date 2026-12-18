export type PreflightCheckStatus = "pass" | "warn" | "fail" | "pending";

export type PreflightCheckCategory =
  | "build"
  | "environment"
  | "vercel"
  | "assets";

export interface PreflightCheck {
  id: string;
  label: string;
  description: string;
  category: PreflightCheckCategory;
  status: PreflightCheckStatus;
  message: string;
  durationMs?: number;
  details?: Record<string, string | number | boolean>;
}

export interface PreflightSummary {
  total: number;
  passed: number;
  warnings: number;
  failed: number;
  pending: number;
  readyToShip: boolean;
  checkedAt: string;
}

export type PublishEnvironment = "production" | "preview";

export interface VercelProjectTarget {
  projectName: string;
  projectPath: string;
  framework: "nextjs";
  nodeVersion: string;
  region: string;
  productionBranch: string;
  teamSlug?: string;
}

export interface PublishRequest {
  projectName: string;
  projectPath: string;
  environment: PublishEnvironment;
  confirmed: boolean;
  confirmationPhrase: string;
  checks: PreflightCheck[];
  requestedAt: string;
  commitMessage?: string;
}

export type VercelDeploymentState =
  | "idle"
  | "queued"
  | "building"
  | "ready"
  | "error"
  | "canceled";

export interface VercelDeploymentStatus {
  deploymentId: string;
  projectName: string;
  state: VercelDeploymentState;
  environment: PublishEnvironment;
  url: string | null;
  inspectorUrl: string | null;
  createdAt: string;
  readyAt: string | null;
  errorMessage?: string;
}

export interface PublishConfirmation {
  confirmed: boolean;
  confirmationPhrase: string;
  confirmedAt: string;
  target: VercelProjectTarget;
  preflightSummary: PreflightSummary;
  deployment: VercelDeploymentStatus | null;
}