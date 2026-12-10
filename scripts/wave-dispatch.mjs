#!/usr/bin/env node
/**
 * Wave Dispatcher (`node wellcome-app/scripts/wave-dispatch.mjs <manifest.json>`)
 *
 * Automates multi-conversation wave dispatch with zero repetitive shell steps:
 *  1. Validates every task model ends with `-medium` (e.g. `gemini-4-hydrogen-medium` or `gemini-4-neon-medium`).
 *  2. Creates isolated Git worktrees (`../wellcome-wt-<id>`) off `dev` and symlinks `node_modules`.
 *  3. Generates a concise, token-efficient initial prompt pointing directly to `docs/tasks/TASK-XX-*.md`
 *     and any attached Figma ground-truth screenshots (`figmaImages`), avoiding duplicate spec re-typing.
 *  4. Calls `ConversationService/CreateConversation` (run outside sandbox so localhost LS port connects cleanly).
 *
 * Manifest JSON schema:
 * {
 *   "wave": "wave-16",
 *   "projectId": "<optional, defaults to process.env.ANTIGRAVITY_PROJECT_ID>",
 *   "tasks": [
 *     {
 *       "id": "task-32",
 *       "worktreeName": "wellcome-wt-task32",
 *       "branch": "feat/task-32-example",
 *       "title": "[TASK-32] 简明任务标题 (Hydrogen-Med)",
 *       "model": "gemini-4-hydrogen-medium",
 *       "specPath": "/Users/user/Documents/Antigravity/testDesignUpdate/docs/tasks/TASK-32-example.md",
 *       "figmaImages": [
 *         "/Users/user/Documents/Antigravity/testDesignUpdate/docs/tasks/assets/task-32-ref.png"
 *       ]
 *     }
 *   ]
 * }
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(APP_ROOT, '..');

const manifestArg = process.argv[2];
if (!manifestArg) {
  console.error('Usage: node wellcome-app/scripts/wave-dispatch.mjs <manifest.json>');
  process.exit(1);
}

const lsAddress = process.env.ANTIGRAVITY_LS_ADDRESS;
const csrfToken = process.env.ANTIGRAVITY_CSRF_TOKEN;
if (!lsAddress || !csrfToken) {
  console.error('Missing ANTIGRAVITY_LS_ADDRESS or ANTIGRAVITY_CSRF_TOKEN in environment.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(path.resolve(manifestArg), 'utf8'));
const projectId = manifest.projectId || process.env.ANTIGRAVITY_PROJECT_ID;
if (!projectId) {
  console.error('Missing projectId (pass in manifest or ANTIGRAVITY_PROJECT_ID).');
  process.exit(1);
}

for (const task of manifest.tasks || []) {
  if (!task.model || !task.model.endsWith('-medium')) {
    console.error(
      `❌ Token Guardrail: Task "${task.id}" has model="${task.model}". Must explicitly end with "-medium" (e.g. "gemini-4-hydrogen-medium" or "gemini-4-neon-medium").`
    );
    process.exit(1);
  }
  if (!fs.existsSync(task.specPath)) {
    console.error(`❌ Missing spec file for ${task.id}: ${task.specPath}`);
    process.exit(1);
  }
}

const results = [];

for (const task of manifest.tasks) {
  const wtDir = path.join(WORKSPACE_ROOT, task.worktreeName || `wellcome-wt-${task.id.replace('-', '')}`);

  if (!fs.existsSync(wtDir)) {
    execFileSync('git', ['-C', APP_ROOT, 'worktree', 'add', wtDir, '-b', task.branch, 'dev'], {
      stdio: 'inherit',
    });
  }
  const nmTarget = path.join(wtDir, 'node_modules');
  if (!fs.existsSync(nmTarget)) {
    fs.symlinkSync(path.join(APP_ROOT, 'node_modules'), nmTarget, 'dir');
  }

  const figmaRefs =
    Array.isArray(task.figmaImages) && task.figmaImages.length > 0
      ? `\n2. 动手写代码前，**必须先用 \`read_file\` 查看工单附带的 Figma 原稿截图**：\n${task.figmaImages
          .map((p) => `   - \`${p}\``)
          .join('\n')}\n   凡是原稿截图中不存在的按钮、链接、分割线、底色，一律严禁保留或自行脑补！`
      : '';

  const promptText = [
    `你是执行工单 **${task.id.toUpperCase()}** 的独立开发对话（运行在独立 Git Worktree \`${wtDir}\`，分支 \`${task.branch}\`）。`,
    `1. 请先用 \`read_file\` 完整读取工单契约：\`${task.specPath}\`，严格在 \`${wtDir}\` 内仅修改允许边界内的文件（切勿触碰主目录 \`wellcome-app\`；终端搜索请直接用 \`grep -rn\`，沙盒内无 \`rg\`）。${figmaRefs}`,
    `3. 完成后在 \`${wtDir}\` 运行 \`npm run build\`（内置 \`lint:design\` + \`tsc\` + \`vite build\`）确保 0 错误，Commit 到 \`${task.branch}\` 分支（不要合并到 \`dev\` 或 \`main\`），并按 \`docs/tasks/README.md\` 标准格式输出交接单（含 Commit SHA）。`,
  ].join('\n');

  const tags = ['subtask', task.id.toLowerCase()];
  if (manifest.wave) tags.push(manifest.wave);

  const res = await fetch(`http://${lsAddress}/product.v1.ConversationService/CreateConversation`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Connect-Protocol-Version': '1',
      'x-antigravity-csrf-token': csrfToken,
    },
    body: JSON.stringify({
      projectId,
      title: task.title,
      model: task.model,
      tags,
      prompt: [{ text: promptText }],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`CreateConversation failed for ${task.id} (${res.status}): ${errText}`);
  }
  const data = await res.json();
  const convId = data.conversation?.id;
  results.push({ ...task, wtDir, conversationId: convId });
}

console.log('\n### Dispatched Conversations\n');
for (const r of results) {
  console.log(`- [${r.id.toUpperCase()}](conversation://${r.conversationId}) — \`${r.model}\` — \`${r.branch}\` (\`${r.wtDir}\`)`);
}
