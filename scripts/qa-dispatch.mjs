#!/usr/bin/env node
/**
 * Blind Adversarial QA Dispatcher (`node wellcome-app/scripts/qa-dispatch.mjs <qa-manifest.json>`)
 *
 * Spawns an independent, clean-context `[QA · <WAVE>]` top-level conversation (`gemini-4-carbon-medium`)
 * after Lead merges worker branches into `dev` and runs `npm run build && npm run build:uat`.
 *
 * ANTI-BIAS DESIGN ("Zero-Spoiler Blind QA"):
 *  - Physically REJECTS manifests containing `specPath`, `taskSummary`, or `changes` fields so Lead
 *    cannot accidentally bias QA with "here is what I changed, please check these 3 bullets".
 *  - QA receives ONLY the target page routes (`routeQuery`) and Figma ground-truth sources (`figmaUrl` / `figmaImages`).
 *  - QA writes its report to `docs/tasks/qa/<wave>-qa-report.md` and calls `send_message` back to
 *    `leadConversationId`, automatically waking Lead up for either rework or `uat` promotion.
 *
 * Manifest JSON schema:
 * {
 *   "wave": "wave-16",
 *   "leadConversationId": "<defaults to process.env.ANTIGRAVITY_CONVERSATION_ID>",
 *   "model": "gemini-4-carbon-medium",
 *   "previewPort": 4195,
 *   "targets": [
 *     {
 *       "name": "MP Cart (Empty & Populated)",
 *       "urls": [
 *         "/?brand=mp&lang=en&page=cart&seed=default&clean=1",
 *         "/?brand=mp&lang=en&page=cart&seed=demo-cart&clean=1",
 *         "/?brand=mp&lang=tc&page=cart&seed=demo-cart&clean=1"
 *       ],
 *       "figmaUrl": "https://www.figma.com/design/qyeqWHWP73QRPYG6YQrR1d/-New-Wellcome-App?node-id=3027-56073",
 *       "figmaImages": [
 *         "/Users/user/Documents/Antigravity/testDesignUpdate/docs/tasks/assets/wave16-mp-cart.png"
 *       ]
 *     }
 *   ]
 * }
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(APP_ROOT, '..');

const manifestArg = process.argv[2];
if (!manifestArg) {
  console.error('Usage: node wellcome-app/scripts/qa-dispatch.mjs <qa-manifest.json>');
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
const leadConversationId =
  manifest.leadConversationId || process.env.ANTIGRAVITY_CONVERSATION_ID;

if (!projectId || !leadConversationId) {
  console.error(
    'Missing projectId or leadConversationId (pass in manifest or run from Lead shell).'
  );
  process.exit(1);
}

// Enforce Zero-Spoiler Information Barrier
const FORBIDDEN_SPOILER_KEYS = ['specPath', 'taskSummary', 'changes', 'devNotes', 'prompt'];
for (const key of FORBIDDEN_SPOILER_KEYS) {
  if (key in manifest) {
    console.error(
      `❌ Blind-QA Barrier Violation: Top-level field "${key}" is forbidden in qa-manifest.json. Pass ONLY objective target URLs and Figma references.`
    );
    process.exit(1);
  }
}
for (const t of manifest.targets || []) {
  for (const key of FORBIDDEN_SPOILER_KEYS) {
    if (key in t) {
      console.error(
        `❌ Blind-QA Barrier Violation: Target "${t.name}" contains forbidden spoiler field "${key}".`
      );
      process.exit(1);
    }
  }
}

const model = manifest.model || 'gemini-4-carbon-medium';
if (!model.endsWith('-medium')) {
  console.error(
    `❌ Token Guardrail: QA model="${model}" must end with "-medium" (recommended: "gemini-4-carbon-medium").`
  );
  process.exit(1);
}

const wave = manifest.wave || 'adhoc';
const previewPort = manifest.previewPort || 4195;
const reportPath = path.join(WORKSPACE_ROOT, 'docs', 'tasks', 'qa', `${wave}-qa-report.md`);

const targetsMarkdown = (manifest.targets || [])
  .map((t, idx) => {
    const urls = (t.urls || []).map((u) => `     - \`${u}\``).join('\n');
    const figmaLine = t.figmaUrl ? `\n   - **Figma 节点链接**：${t.figmaUrl}` : '';
    const imgs =
      Array.isArray(t.figmaImages) && t.figmaImages.length > 0
        ? `\n   - **已导出 Figma 原稿基准图（必用 \`read_file\` 逐张查看）**：\n${t.figmaImages
            .map((p) => `     - \`${p}\``)
            .join('\n')}`
        : '';
    return `${idx + 1}. **${t.name}**${figmaLine}${imgs}\n   - **待测路由矩阵（基于本地预览服务 \`http://localhost:${previewPort}\`）**：\n${urls}`;
  })
  .join('\n\n');

const qaPrompt = [
  `你是 **${wave.toUpperCase()}** 的专职「独立冷眼盲测视觉验收官（Adversarial Blind QA）」。`,
  ``,
  `### 一、 铁律与信息隔离红线`,
  `1. **盲测隔离**：严禁读取 \`docs/tasks/TASK-*.md\` 开发工单，也**严禁修改任何业务代码**！你唯一的评判标准是「Figma 设计原稿」与「浏览器实际渲染画面」是否 1:1 完全一致。`,
  `2. **先立标准**：动手前先用 \`read_file\` 读取 \`.agents/skills/visual-qa-figma/SKILL.md\`、\`docs/we-mp-design-system-spec.md\` 与 \`docs/we-mp-icon-spec.md\`（终端搜索请用 \`grep -rn\`，沙盒内无 \`rg\`）。`,
  ``,
  `### 二、 本次盲测目标与 Figma 原稿真值`,
  targetsMarkdown,
  ``,
  `### 三、 强制四步挑刺流程（禁止仅凭 DOM 计数判 PASS）`,
  `1. **阅读原稿**：先用 \`read_file\` 查看上方全部 Figma 原稿基准图（若提供了 \`figmaUrl\` 且需精确数值，可只读查询 Figma 节点属性）。`,
  `2. **拉起预览与全滚实测**：在 \`${APP_ROOT}\` 后台启动 \`npx vite preview --port ${previewPort} --strictPort\`（\`IsDaemon: true\`），随后委派 \`browser\` 子代理（\`Model: "flash"\`）在 \`393x852\` 视口下逐条打开上方待测路由（已含有数据态 \`seed=demo-cart\` 与 \`clean=1\`），从顶到底完整滚动截屏，运行 \`.agents/skills/visual-qa-figma/references/dom-audit-snippet.js\` 并对关键模块运行 \`node wellcome-app/scripts/visual-diff.mjs\`；测完后用 \`manage_task\` 关闭本地预览进程。`,
  `3. **双向存在性清点 + 亲自看图核验**：`,
  `   - 你必须亲自用 \`read_file\` 对比 Figma 原稿图与 \`browser\` 实测截图；`,
  `   - 严查 **「无根据脑补模块（网页有、Figma 没有的按钮/链接/切换栏/分割线/底色）→ 直接判 P0」** 与 **「漏做/错位/色值圆角字重偏差（>1px 尺寸或 >0px 圆角字号偏差）→ 直接判 P1」**。`,
  `4. **落盘报告并唤醒总控 Lead**：`,
  `   - 将完整量化对账表与 \`P0 / P1 / P2\` 缺陷清单写入 \`${reportPath}\`；`,
  `   - 最后**必须调用 \`send_message\` 工具**向总控对话 \`${leadConversationId}\` 发送回执（首行标明 \`[QA_VERDICT: PASS]\` 或 \`[QA_VERDICT: REJECT]\`、报告路径 \`${reportPath}\` 及所有 P0/P1 具体修复位置）。只要 \`P0 > 0\` 或 \`P1 > 0\`，一律判 \`REJECT\`！`,
].join('\n');

const title = `[QA · ${wave.toUpperCase()}] 独立盲测视觉验收 (Carbon-Med)`;
const res = await fetch(
  `http://${lsAddress}/product.v1.ConversationService/CreateConversation`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Connect-Protocol-Version': '1',
      'x-antigravity-csrf-token': csrfToken,
    },
    body: JSON.stringify({
      projectId,
      title,
      model,
      tags: ['qa', wave.toLowerCase()],
      prompt: [{ text: qaPrompt }],
    }),
  }
);

if (!res.ok) {
  throw new Error(`CreateConversation for QA failed (${res.status}): ${await res.text()}`);
}

const data = await res.json();
const qaConvId = data.conversation?.id;

console.log('\n### Dispatched Blind QA Conversation\n');
console.log(
  `- [${title}](conversation://${qaConvId}) — \`${model}\` — Report target: \`${reportPath}\` (will wake Lead \`${leadConversationId}\` via \`send_message\`)`
);
