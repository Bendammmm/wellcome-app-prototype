/// <reference types="vite/client" />
/**
 * Unified multi-environment configuration for Test / UAT / Prod lifecycle.
 *
 * Resolution precedence:
 * 1. Explicit non-prod `VITE_APP_ENV` (`dev` | `test` | `uat`) from `.env.<mode>` or Vercel dashboard.
 * 2. Vercel system environment fallback (`VITE_VERCEL_ENV` + `VITE_VERCEL_GIT_COMMIT_REF`):
 *    - `preview` on `uat` / `uat/*` branch -> `uat`
 *    - `preview` on any other branch (`dev`, `feat/*`) -> `test`
 *    - `development` -> `dev`
 *    - `production` -> `prod`
 * 3. Explicit `VITE_APP_ENV=prod` (`.env.production` / `npm run build:prod`).
 * 4. Vite `import.meta.env.DEV` fallback -> `dev`, otherwise `prod`.
 */

export type AppEnvironment = 'dev' | 'test' | 'uat' | 'prod';

export type EnvBadgeTone = 'cyan' | 'amber' | 'violet' | 'slate';

export interface EnvBadgeMeta {
  label: string;
  shortLabel: string;
  description: string;
  tone: EnvBadgeTone;
}

export interface AppEnvConfig {
  env: AppEnvironment;
  isDev: boolean;
  isTest: boolean;
  isUat: boolean;
  isProd: boolean;
  appVersion: string;
  gitBranch: string | null;
  enableDebugTools: boolean;
  qaInspectorDefaultOpen: boolean;
  badge: EnvBadgeMeta;
}

interface ViteEnvRecord {
  MODE?: string;
  DEV?: boolean;
  PROD?: boolean;
  VITE_APP_ENV?: string;
  VITE_APP_VERSION?: string;
  VITE_ENABLE_QA_INSPECTOR?: string;
  VITE_VERCEL_ENV?: string;
  VITE_VERCEL_GIT_COMMIT_REF?: string;
}

function readViteEnv(): ViteEnvRecord {
  // IMPORTANT: Direct `import.meta.env.VITE_*` property accesses are required so Vite
  // statically inlines `.env.<mode>` values at build time.
  return {
    MODE: import.meta.env.MODE,
    DEV: import.meta.env.DEV,
    PROD: import.meta.env.PROD,
    VITE_APP_ENV: import.meta.env.VITE_APP_ENV,
    VITE_APP_VERSION: import.meta.env.VITE_APP_VERSION,
    VITE_ENABLE_QA_INSPECTOR: import.meta.env.VITE_ENABLE_QA_INSPECTOR,
    VITE_VERCEL_ENV: import.meta.env.VITE_VERCEL_ENV,
    VITE_VERCEL_GIT_COMMIT_REF: import.meta.env.VITE_VERCEL_GIT_COMMIT_REF,
  };
}

function normalizeAppEnv(raw?: string): AppEnvironment | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v === 'dev' || v === 'development') return 'dev';
  if (v === 'test' || v === 'testing' || v === 'preview') return 'test';
  if (v === 'uat' || v === 'staging' || v === 'qa') return 'uat';
  if (v === 'prod' || v === 'production') return 'prod';
  return null;
}

export function resolveAppEnvironment(envRecord: ViteEnvRecord = readViteEnv()): AppEnvironment {
  const explicit = normalizeAppEnv(envRecord.VITE_APP_ENV);
  const vercelEnv = envRecord.VITE_VERCEL_ENV?.trim().toLowerCase();
  const vercelBranch = envRecord.VITE_VERCEL_GIT_COMMIT_REF?.trim().toLowerCase() ?? '';

  // 1. Explicit dev / test / uat always wins (covers --mode test/uat, local dev, and Vercel per-env overrides)
  if (explicit === 'dev' || explicit === 'test' || explicit === 'uat') {
    return explicit;
  }

  // 2. Vercel system env inference (important when Vercel builds preview branches with default `npm run build`)
  if (vercelEnv === 'preview') {
    if (vercelBranch === 'uat' || vercelBranch.startsWith('uat/')) {
      return 'uat';
    }
    return 'test';
  }
  if (vercelEnv === 'development') {
    return 'dev';
  }
  if (vercelEnv === 'production') {
    return 'prod';
  }

  // 3. Explicit prod (e.g. `npm run build` / `npm run build:prod`)
  if (explicit === 'prod') {
    return 'prod';
  }

  // 4. Vite dev/prod fallback
  return envRecord.DEV ? 'dev' : 'prod';
}

function parseQaQueryFlag(search: string): boolean {
  if (!search) return false;
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('qa')?.trim().toLowerCase();
    return raw === '1' || raw === 'true';
  } catch {
    return false;
  }
}

/**
 * Capture `?qa=1` at module load time BEFORE `hydrateStoreFromUrl()` runs `replaceState`
 * so `?qa=1` works reliably in Prod builds even after canonical URL normalization.
 */
const INITIAL_QA_QUERY_ENABLED =
  typeof window !== 'undefined' ? parseQaQueryFlag(window.location.search) : false;

const ENV_BADGE_MAP: Record<AppEnvironment, EnvBadgeMeta> = {
  dev: {
    label: 'DEV · Local',
    shortLabel: 'DEV',
    description: 'Local development environment with full debug and Visual QA tools',
    tone: 'cyan',
  },
  test: {
    label: 'TEST · Preview',
    shortLabel: 'TEST',
    description: 'Feature branch preview environment with full debug tools',
    tone: 'amber',
  },
  uat: {
    label: 'UAT · Review',
    shortLabel: 'UAT',
    description: 'Visual QA and stakeholder review environment with QA Inspector enabled by default',
    tone: 'violet',
  },
  prod: {
    label: 'PROD · Live',
    shortLabel: 'PROD',
    description: 'Frozen presentation environment with internal QA tools hidden by default',
    tone: 'slate',
  },
};

function buildAppEnvConfig(): AppEnvConfig {
  const raw = readViteEnv();
  const env = resolveAppEnvironment(raw);
  const appVersion = raw.VITE_APP_VERSION?.trim() || '2.0.0';
  const gitBranch = raw.VITE_VERCEL_GIT_COMMIT_REF?.trim() || null;

  return {
    env,
    isDev: env === 'dev',
    isTest: env === 'test',
    isUat: env === 'uat',
    isProd: env === 'prod',
    appVersion,
    gitBranch,
    enableDebugTools: env !== 'prod',
    qaInspectorDefaultOpen: env === 'uat',
    badge: ENV_BADGE_MAP[env],
  };
}

export const APP_ENV_CONFIG: AppEnvConfig = buildAppEnvConfig();

export function isQaQueryOverrideActive(search?: string): boolean {
  if (search !== undefined) {
    return parseQaQueryFlag(search);
  }
  if (typeof window === 'undefined') return INITIAL_QA_QUERY_ENABLED;
  return INITIAL_QA_QUERY_ENABLED || parseQaQueryFlag(window.location.search);
}

export function getQaInspectorAccess(search?: string): {
  /** Whether the UAT Visual QA section should be rendered in DirectorDock */
  visible: boolean;
  /** Whether the UAT Visual QA drawer should start expanded */
  defaultExpanded: boolean;
  /** Whether access was explicitly unlocked via `?qa=1` */
  unlockedByQuery: boolean;
} {
  const unlockedByQuery = isQaQueryOverrideActive(search);

  if (APP_ENV_CONFIG.isUat) {
    return {
      visible: true,
      defaultExpanded: true,
      unlockedByQuery,
    };
  }

  if (APP_ENV_CONFIG.isProd) {
    return {
      visible: unlockedByQuery,
      defaultExpanded: unlockedByQuery,
      unlockedByQuery,
    };
  }

  // dev / test: available in dock, expanded automatically if ?qa=1
  return {
    visible: true,
    defaultExpanded: unlockedByQuery,
    unlockedByQuery,
  };
}
