import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { Window } from "happy-dom";
import { renderPreview, writePreview } from "../scripts/preview.mjs";
import { loadTheme, renderNativeTheme } from "../src/theme-schema.mjs";
import { listThemes } from "../src/theme-store.mjs";

const themesRoot = fileURLToPath(new URL("../themes", import.meta.url));
const sample = () => loadTheme(join(themesRoot, "genshin-night"));

test("offline preview renders the real menu without a controller, browser storage or host messages", async (t) => {
  const html = await renderPreview();
  assert.equal(html.includes(themesRoot), false);
  assert.ok(html.includes("connect-src 'none'"));
  assert.ok(html.includes('"control":null'));
  assert.equal(/<script[^>]+src=|<img[^>]+src=["']https?:/i.test(html), false);
  const window = new Window({ url: "https://preview.example/" });
  t.after(() => window.happyDOM.close());
  const sent = [];
  window.electronBridge = { sendMessageFromView: (value) => sent.push(value) };
  window.fetch = () => assert.fail("offline preview cannot connect to anything");
  window.localStorage.setItem("heigeCodexSkinMenuHidden", "1");
  const [before, script] = html.split("<script>");
  window.document.documentElement.dataset.codexWindowType = "electron";
  window.document.body.innerHTML = before.split("<body>")[1];
  window.eval(script.split("</script>")[0]);
  const cards = window.document.querySelectorAll('[data-heige-role="theme-option"]');
  assert.equal(cards.length, (await listThemes({ roots: [themesRoot] })).length);
  assert.equal(window.document.querySelector('[data-heige-role="theme-center-backdrop"]').hidden, false);
  assert.equal(window.document.querySelector('[data-heige-role="persistence-switch"]'), null);
  assert.equal(window.document.querySelector('[data-heige-role="save-state"]').textContent, "离线预览");
  window.document.querySelector('[data-heige-theme-id="genshin-night"]').click();
  window.document.querySelector('[data-heige-role="theme-center-close"]').click();
  assert.equal(window.document.documentElement.dataset.heigeCodexSkin, "genshin-night");
  window.document.querySelector("#palette-open").click();
  assert.equal(window.document.querySelector("#palette-code").value, renderNativeTheme((await sample()).manifest));
  window.document.querySelector("#palette-close").click();
  const sidebar = [...window.document.querySelectorAll("#preview-themes button")];
  assert.equal(sidebar.length, cards.length);
  sidebar.find((button) => button.textContent === "Miku 488137").click();
  assert.equal(window.document.documentElement.dataset.heigeCodexSkin, "miku-488137");
  assert.equal(window.document.querySelector("#theme-name").textContent, "Miku 488137");
  assert.equal(window.document.querySelector('#preview-themes [aria-pressed="true"]').textContent, "Miku 488137");
  assert.equal(window.localStorage.length, 1);
  assert.equal(window.sessionStorage.length, 0);
  assert.deepEqual(sent, []);
});

test("theme names and decorative copy cannot terminate the preview script", async () => {
  const loaded = await sample();
  loaded.manifest.name = "</script><script>bad()</script>";
  loaded.manifest.copy = { headline: "<!--<script></script>" };
  const html = await renderPreview({ themes: [loaded] });
  assert.equal((html.match(/<script>/gi) ?? []).length, 1);
  assert.equal((html.match(/<\/script>/gi) ?? []).length, 1);
  assert.ok(!html.includes(loaded.manifest.name));
});

test("the preview can be regenerated without replacing unrelated files or following symlinks", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "heige-preview-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, "preview.html");
  const html = await renderPreview({ themes: [await sample()] });
  await writePreview(dir, html);
  await writePreview(dir, html);
  assert.equal(await readFile(file, "utf8"), html);
  await writeFile(file, "user content");
  await assert.rejects(writePreview(dir, html), /预览/);
  assert.equal(await readFile(file, "utf8"), "user content");
  const dirLink = join(dir, "alias");
  await symlink(dir, dirLink, process.platform === "win32" ? "junction" : "dir");
  await assert.rejects(writePreview(dirLink, html), /目录/);
});
