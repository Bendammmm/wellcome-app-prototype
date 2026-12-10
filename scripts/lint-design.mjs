#!/usr/bin/env node
/**
 * Design-System & Split-Viewport Static Guardrail (`npm run lint:design`)
 *
 * Runs automatically before every `npm run build` (including inside worker Git worktrees)
 * to catch common AI regressions at compile time:
 *  1. Zero `lucide-react` imports inside mobile viewport pages & shared components.
 *  2. Zero direct `useAppStore` reads of `brand | variant | lang | appTheme` inside pages/shared
 *     (must read via `useEffectiveViewport()` / `useEffectiveTheme()` / `useI18n()` so dual-phone
 *     Split Compare Stage renders left & right viewports independently).
 *  3. Zero references to deprecated icon folders (`icons-mp-before`, `icons-mp-opt1`).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');
const SRC_ROOT = path.join(APP_ROOT, 'src');

function collectTsFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectTsFiles(full, acc);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

const targetFiles = [
  ...collectTsFiles(path.join(SRC_ROOT, 'pages')),
  ...collectTsFiles(path.join(SRC_ROOT, 'components', 'shared')),
];

const violations = [];

const LUCIDE_RE = /from\s+['"]lucide-react['"]/;
const STORE_VIEWPORT_LEAK_RE =
  /useAppStore\(\s*\(?(\w+)\)?\s*=>\s*\1\.(brand|variant|lang|appTheme)\b/;
const DEPRECATED_ICON_DIR_RE = /\/assets\/figma\/(icons-mp-before|icons-mp-opt1)\//;

for (const filePath of targetFiles) {
  const rel = path.relative(APP_ROOT, filePath).replace(/\\/g, '/');
  const lines = fs.readFileSync(filePath, 'utf8').split('\n');

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;

    if (LUCIDE_RE.test(line)) {
      violations.push(
        `[P0-ICON-LEAK] ${rel}:${lineNo} — 'lucide-react' is forbidden inside mobile viewport pages/shared. Use <BrandIcon /> (docs/we-mp-icon-spec.md).`
      );
    }

    if (
      rel !== 'src/components/shared/ThemeSwitcherPill.tsx' &&
      STORE_VIEWPORT_LEAK_RE.test(line)
    ) {
      violations.push(
        `[P0-SPLIT-VIEW-LEAK] ${rel}:${lineNo} — Direct useAppStore brand/variant/lang/appTheme read breaks SplitCompareStage. Use useEffectiveViewport(), useEffectiveTheme(), or useI18n().`
      );
    }

    if (
      rel !== 'src/components/shared/BrandIcon.tsx' &&
      DEPRECATED_ICON_DIR_RE.test(line)
    ) {
      violations.push(
        `[P1-DEPRECATED-ASSET] ${rel}:${lineNo} — Deprecated icon directory referenced. Use <BrandIcon /> (icons-we / icons-mp).`
      );
    }
  });
}

if (violations.length > 0) {
  console.error('\n❌ Design-System Static Gate Failed (`lint:design`):\n');
  for (const v of violations) {
    console.error(`  • ${v}`);
  }
  console.error('');
  process.exit(1);
}

console.log(`✓ lint:design passed (${targetFiles.length} page & shared component files verified)`);
