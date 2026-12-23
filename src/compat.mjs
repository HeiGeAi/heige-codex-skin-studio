import { CdpSession, fetchRendererTargets } from "./cdp-client.mjs";
import { COMPAT_ANCHORS } from "./compat-anchors.mjs";
import { classifyCodexTargets } from "./target-classifier.mjs";

export function buildCompatExpression() {
  const checks = COMPAT_ANCHORS.map(({ id, selectors }) => ({ id, selectors }));
  return `(() => ${JSON.stringify(checks)}.map((anchor) => {
    const nodes = new Set();
    const candidates = anchor.selectors.map((selector) => {
      const matches = document.querySelectorAll(selector);
      matches.forEach((node) => nodes.add(node));
      return { selector, count: matches.length };
    });
    return { id: anchor.id, candidates, count: nodes.size, ok: nodes.size > 0 };
  }))()`;
}

function normalizeAnchors(values) {
  if (!Array.isArray(values) || values.length !== COMPAT_ANCHORS.length) return null;
  const anchors = [];
  for (const [index, anchor] of COMPAT_ANCHORS.entries()) {
    const value = values[index];
    if (value?.id !== anchor.id || !Number.isSafeInteger(value.count) || value.count < 0
      || value.ok !== (value.count > 0) || !Array.isArray(value.candidates)
      || value.candidates.length !== anchor.selectors.length) return null;
    // Overlap is allowed, so the union lies between the largest count and their sum.
    const candidates = [];
    let sum = 0;
    for (const [i, selector] of anchor.selectors.entries()) {
      const candidate = value.candidates[i];
      if (candidate?.selector !== selector || !Number.isSafeInteger(candidate.count)
        || candidate.count < 0 || candidate.count > value.count) return null;
      sum += candidate.count;
      candidates.push({ selector, count: candidate.count });
    }
    if (!Number.isSafeInteger(sum) || value.count > sum) return null;
    anchors.push({ ...anchor, candidates, count: value.count, ok: value.ok });
  }
  return anchors;
}

export async function runCompat({ port, deps = {} }) {
  const report = {
    schemaVersion: 1,
    timestamp: (deps.now ?? (() => new Date()))().toISOString(),
    codexVersion: null,
    versionSource: "installed-app-metadata",
    port,
    ok: false,
    warnings: [],
    targets: [],
  };
  try {
    const version = await deps.readVersion?.();
    if (typeof version === "string" && /^\d+(?:\.\d+){1,4}$/.test(version) && version.length <= 64) {
      report.codexVersion = version;
    }
  } catch {}
  if (!report.codexVersion) report.warnings.push("无法读取 Codex 版本，请从关于页补充；不会使用 Chromium 版本代替。");
  try {
    const targets = classifyCodexTargets(await (deps.fetchRendererTargets ?? fetchRendererTargets)(port))
      .filter((target) => target.kind === "main");
    if (targets.length === 0) {
      report.error = "未发现 Codex 主窗口，请确认调试端口已开启且对话窗口已打开。";
      return report;
    }
    const Session = deps.Session ?? CdpSession;
    for (const target of targets) {
      const id = typeof target.id === "string" && /^[a-z0-9_-]{1,256}$/i.test(target.id) ? target.id : null;
      const result = { id, ok: false, anchors: [] };
      let session;
      try {
        session = new Session(target.webSocketDebuggerUrl);
        await session.open();
        const anchors = normalizeAnchors(await session.evaluate(buildCompatExpression()));
        if (anchors === null) {
          result.error = "巡检返回了无效的锚点计数";
        } else {
          result.anchors = anchors;
          result.ok = anchors.every((anchor) => anchor.ok);
        }
      } catch {
        // A renderer exception may include page text. Reports are shared in issues.
        result.error = "读取主窗口的锚点失败，请确认该窗口仍然打开后重试。";
      } finally {
        session?.close();
      }
      report.targets.push(result);
    }
    report.ok = report.targets.every((target) => target.ok);
  } catch {
    report.error = "无法获取主窗口列表，请用 doctor 检查应用进程与调试端口。";
  }
  return report;
}

export function formatCompatReport(report) {
  const lines = [
    `${report.ok ? "✅" : "❌"} Codex DOM 兼容巡检：${report.ok ? "通过" : "未通过"}`,
    `Codex 版本：${report.codexVersion ?? "未知"}（安装元数据）`,
    `时间：${report.timestamp}，端口：${report.port}`,
    ...report.warnings.map((warning) => `⚠️ ${warning}`),
  ];
  if (report.error) lines.push(`❌ ${report.error}`);
  if (report.error && report.targets.length === 0) {
    lines.push("下一步：先应用一次皮肤（macOS 运行 scripts/apply.command，Windows 运行 scripts\\windows\\apply.ps1），让 Codex 带本机调试端口启动，再重新巡检。");
  }
  for (const target of report.targets) {
    lines.push(`${target.ok ? "✅" : "❌"} 主窗口：${target.id ?? "未知"}`);
    if (target.error) lines.push(`❌ ${target.error}`);
    for (const anchor of target.anchors) {
      lines.push(`${anchor.ok ? "✅" : "❌"} ${anchor.id}：${anchor.count}，${anchor.description}`);
      for (const candidate of anchor.candidates) lines.push(`  ${candidate.selector}：${candidate.count}`);
      if (!anchor.ok) lines.push(`  影响：${anchor.impact}`);
    }
  }
  lines.push("⚠️ 请在侧栏展开、已有一轮完整问答的对话页检查；缺失也可能由页面状态造成。全部命中不代表视觉效果已验收。");
  return lines.join("\n");
}
