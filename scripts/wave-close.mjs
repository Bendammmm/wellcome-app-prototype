#!/usr/bin/env node
/**
 * Wave Closer & Hygiene Cleaner (`node wellcome-app/scripts/wave-close.mjs [--wave wave-15] [--dry-run]`)
 *
 * Run after merging and verifying a wave into `dev` / `uat`:
 *  1. Removes leftover `../wellcome-wt-*` temporary Git worktrees (if their branch is already merged into `dev`).
 *  2. Deletes local `feat/*` & `dev-wave*` branches already merged into `dev` (never touches `main`, `dev`, `uat`, or unmerged branches).
 *  3. Archives completed (`RUN_STATE_IDLE`) `subtask` and `qa` conversations in Antigravity sidebar via
 *     `ConversationService/UpdateConversation` (`"archived": true`) so transcripts remain 100% preserved
 *     while keeping the left conversation list clean.
 */

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const waveIdx = args.indexOf('--wave');
const waveFilter = waveIdx >= 0 ? args[waveIdx + 1] : null;

const PROTECTED_BRANCHES = new Set(['main', 'dev', 'uat']);

function git(...gitArgs) {
  return execFileSync('git', ['-C', APP_ROOT, ...gitArgs], { encoding: 'utf8' }).trim();
}

// 1. Discover branches already merged into `dev`
const mergedBranches = new Set(
  git('branch', '--merged', 'dev')
    .split('\n')
    .map((line) => line.replace(/^[*+]\s*/, '').trim())
    .filter((b) => b && !PROTECTED_BRANCHES.has(b))
);

// 2. Clean up leftover `wellcome-wt-*` worktrees whose branch is merged into `dev`
const wtRaw = git('worktree', 'list', '--porcelain');
const worktrees = [];
let currentWt = {};
for (const line of wtRaw.split('\n')) {
  if (line.startsWith('worktree ')) {
    if (currentWt.path) worktrees.push(currentWt);
    currentWt = { path: line.slice('worktree '.length).trim() };
  } else if (line.startsWith('branch refs/heads/')) {
    currentWt.branch = line.slice('branch refs/heads/'.length).trim();
  }
}
if (currentWt.path) worktrees.push(currentWt);

const removedWorktrees = [];
for (const wt of worktrees) {
  if (wt.path === APP_ROOT) continue;
  const base = path.basename(wt.path);
  if (base.startsWith('wellcome-wt-') && (!wt.branch || mergedBranches.has(wt.branch))) {
    if (!dryRun) {
      git('worktree', 'remove', '--force', wt.path);
    }
    removedWorktrees.push(`${base} (${wt.branch || 'detached'})`);
  }
}
if (!dryRun) {
  git('worktree', 'prune');
}

// 3. Delete local branches already merged into `dev`
const deletedBranches = [];
for (const branch of mergedBranches) {
  if (branch.startsWith('feat/') || branch.startsWith('fix/') || branch.startsWith('dev-wave')) {
    if (!dryRun) {
      git('branch', '-d', branch);
    }
    deletedBranches.push(branch);
  }
}

// 4. Archive completed (`RUN_STATE_IDLE`) `subtask` & `qa` conversations via ConversationService
const lsAddress = process.env.ANTIGRAVITY_LS_ADDRESS;
const csrfToken = process.env.ANTIGRAVITY_CSRF_TOKEN;
const archivedConversations = [];

if (lsAddress && csrfToken) {
  const tagQueries = waveFilter
    ? [
        ['subtask', waveFilter],
        ['qa', waveFilter],
      ]
    : [['subtask'], ['qa']];
  try {
    const seenIds = new Set();
    for (const tags of tagQueries) {
      const listRes = await fetch(
        `http://${lsAddress}/product.v1.ConversationService/ListConversations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Connect-Protocol-Version': '1',
            'x-antigravity-csrf-token': csrfToken,
          },
          body: JSON.stringify({
            pageSize: 100,
            tags,
            includeArchived: false,
          }),
        }
      );

      if (!listRes.ok) {
        console.warn(
          `⚠️ ConversationService returned ${listRes.status}; run wave-close.mjs outside sandbox to archive sidebar conversations.`
        );
        break;
      }

      const { conversations = [] } = await listRes.json();
      for (const conv of conversations) {
        if (seenIds.has(conv.id)) continue;
        seenIds.add(conv.id);
        if (conv.state?.runState !== 'RUN_STATE_IDLE') continue;
        const title = conv.annotations?.title || conv.state?.summary || conv.id;
        if (!dryRun) {
          const updRes = await fetch(
            `http://${lsAddress}/product.v1.ConversationService/UpdateConversation`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Connect-Protocol-Version': '1',
                'x-antigravity-csrf-token': csrfToken,
              },
              body: JSON.stringify({
                conversationId: conv.id,
                annotations: { archived: true },
              }),
            }
          );
          if (!updRes.ok) {
            console.warn(`⚠️ Failed to archive ${conv.id}: ${await updRes.text()}`);
            continue;
          }
        }
        archivedConversations.push(`${title} (${conv.id})`);
      }
    }
  } catch (err) {
    console.warn(
      `⚠️ ConversationService unreachable in sandbox (${err?.cause?.code || err?.message}); rerun wave-close.mjs outside sandbox to archive sidebar conversations.`
    );
  }
} else {
  console.warn('⚠️ ANTIGRAVITY_LS_ADDRESS not set; skipped conversation archiving.');
}

console.log(
  JSON.stringify(
    {
      dryRun,
      removedWorktreesCount: removedWorktrees.length,
      deletedMergedBranchesCount: deletedBranches.length,
      archivedSubtaskConversationsCount: archivedConversations.length,
      removedWorktrees,
      deletedBranches,
      archivedConversations,
    },
    null,
    2
  )
);
