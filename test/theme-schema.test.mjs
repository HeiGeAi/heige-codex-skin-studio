import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { loadTheme, renderNativeTheme, validateThemeManifest } from "../src/theme-schema.mjs";

const minimalManifest = {
  schemaVersion: 1,
  id: "miku-488137",
  name: "Miku 488137",
  hero: "hero.png",
};

test("native theme serialization maps manifest colors to a complete single-variant palette", () => {
  const rendered = renderNativeTheme({
    ...minimalManifest,
    appearance: "dark",
    colors: { accent: "#e0b458", surface: "#171a2e", text: "#f0e6c8" },
  });
  assert.ok(rendered.startsWith("codex-theme-v1:"));
  assert.deepEqual(JSON.parse(rendered.slice("codex-theme-v1:".length)), {
    codeThemeId: "codex",
    theme: {
      accent: "#e0b458", contrast: 60, fonts: { code: null, ui: null }, ink: "#f0e6c8",
      opaqueWindows: true, surface: "#171a2e",
      semanticColors: { diffAdded: "#72dba0", diffRemoved: "#ff8c8c", skill: "#c5a4ff" },
    },
    variant: "dark",
  });
});

test("native export infers system palettes from the surface and rejects malformed colors", () => {
  const parse = (m) => JSON.parse(renderNativeTheme(m).slice("codex-theme-v1:".length));
  const light = parse(minimalManifest);
  assert.equal(light.variant, "light");
  assert.equal(light.theme.contrast, 45);
  assert.equal(light.theme.ink, "#122c60");
  const dark = { ...minimalManifest, colors: { surface: "#1C1A21", text: "#FFFAC0" } };
  assert.equal(parse(dark).variant, "dark");
  assert.equal(parse({ ...dark, appearance: "light" }).variant, "light");
  assert.throws(() => renderNativeTheme({ ...minimalManifest, colors: { accent: "invalid" } }), /six-digit/);
});

function png(width, height, bytes = 24) {
  const result = Buffer.alloc(Math.max(bytes, 24));
  Buffer.from("89504e470d0a1a0a", "hex").copy(result, 0);
  result.writeUInt32BE(13, 8);
  result.write("IHDR", 12, "ascii");
  result.writeUInt32BE(width, 16);
  result.writeUInt32BE(height, 20);
  return result;
}

function manifestBytes(targetBytes, overrides = {}) {
  const input = { ...minimalManifest, ...overrides, padding: "" };
  const empty = Buffer.byteLength(JSON.stringify(input));
  assert.ok(empty <= targetBytes);
  input.padding = "x".repeat(targetBytes - empty);
  const encoded = Buffer.from(JSON.stringify(input));
  assert.equal(encoded.byteLength, targetBytes);
  return encoded;
}

async function withTheme(manifest, callback) {
  const root = await mkdtemp(join(tmpdir(), "heige-theme-"));
  try {
    await writeFile(join(root, "theme.json"), JSON.stringify(manifest));
    return await callback(root);
  } finally {
    await rm(root, { force: true, recursive: true });
  }
}

test("normalizes the minimal theme and supplies color defaults", () => {
  assert.deepEqual(validateThemeManifest(minimalManifest), {
    schemaVersion: 1,
    id: "miku-488137",
    name: "Miku 488137",
    hero: "hero.png",
    logo: null,
    polaroid: null,
    appearance: "system",
    previewFocus: { x: 50, y: 50 },
    thumbnailFocus: { x: 50, y: 50 },
    thumbnailZoom: 100,
    colors: {
      accent: "#4BC2E0",
      secondary: "#AD7ED5",
      surface: "#FAFAFF",
      text: "#122C60",
    },
    copy: null,
  });
});

test("normalizes and validates the current-theme preview focus", () => {
  assert.deepEqual(
    validateThemeManifest({
      ...minimalManifest,
      previewFocus: { x: 50, y: 24 },
    }).previewFocus,
    { x: 50, y: 24 },
  );
  for (const previewFocus of [
    { x: -1, y: 50 },
    { x: 50, y: 101 },
    { x: 50.5, y: 50 },
    { x: 50, y: 50, z: 1 },
    "50% 24%",
  ]) {
    assert.throws(
      () => validateThemeManifest({ ...minimalManifest, previewFocus }),
      /preview focus/,
    );
  }
});

test("normalizes and validates the theme thumbnail zoom", () => {
  assert.equal(
    validateThemeManifest({ ...minimalManifest, thumbnailZoom: 350 }).thumbnailZoom,
    350,
  );
  for (const thumbnailZoom of [99, 401, 150.5, "350"]) {
    assert.throws(
      () => validateThemeManifest({ ...minimalManifest, thumbnailZoom }),
      /thumbnail zoom/,
    );
  }
});

test("normalizes and validates the theme thumbnail focus", () => {
  assert.deepEqual(
    validateThemeManifest({
      ...minimalManifest,
      thumbnailFocus: { x: 66, y: 31 },
    }).thumbnailFocus,
    { x: 66, y: 31 },
  );
  for (const thumbnailFocus of [
    { x: -1, y: 50 },
    { x: 50, y: 101 },
    { x: 50.5, y: 50 },
    { x: 50, y: 50, z: 1 },
  ]) {
    assert.throws(
      () => validateThemeManifest({ ...minimalManifest, thumbnailFocus }),
      /thumbnail focus/,
    );
  }
});

test("normalizes and validates a theme appearance preference", () => {
  assert.equal(
    validateThemeManifest({ ...minimalManifest, appearance: "dark" }).appearance,
    "dark",
  );
  assert.equal(
    validateThemeManifest({ ...minimalManifest, appearance: "light" }).appearance,
    "light",
  );
  assert.throws(
    () => validateThemeManifest({ ...minimalManifest, appearance: "sepia" }),
    /appearance/,
  );
});

test("merges optional colors and preserves optional copy", () => {
  const copy = { headline: "我们今天来构什么？" };
  const result = validateThemeManifest({
    ...minimalManifest,
    colors: { accent: "#19c9e5" },
    copy,
  });

  assert.deepEqual(result.colors, {
    accent: "#19C9E5",
    secondary: "#AD7ED5",
    surface: "#FAFAFF",
    text: "#122C60",
  });
  assert.deepEqual(result.copy, copy);
  assert.throws(
    () => validateThemeManifest({ ...minimalManifest, copy: "headline" }),
    /theme copy must be null or an object/,
  );
  assert.throws(
    () =>
      validateThemeManifest({
        ...minimalManifest,
        copy: { headline: 488137 },
      }),
    /copy\.headline must be a string/,
  );
});

test("rejects malformed core fields and colors", () => {
  assert.throws(
    () => validateThemeManifest({ ...minimalManifest, schemaVersion: 2 }),
    /unsupported theme schema/,
  );
  assert.throws(
    () => validateThemeManifest({ ...minimalManifest, id: "Miku Theme" }),
    /theme id/,
  );
  assert.throws(
    () => validateThemeManifest({ ...minimalManifest, id: 488137 }),
    /theme id/,
  );
  assert.throws(
    () => validateThemeManifest({ ...minimalManifest, name: "" }),
    /theme name/,
  );
  assert.throws(
    () =>
      validateThemeManifest({
        ...minimalManifest,
        colors: { accent: "cyan" },
      }),
    /hex color/,
  );
  assert.throws(
    () =>
      validateThemeManifest({
        ...minimalManifest,
        colors: { accent: null },
      }),
    /hex color/,
  );
});

test("rejects unsafe or unsupported hero paths", () => {
  for (const hero of ["/tmp/hero.png", "../hero.png", "art/../../hero.png"])
    assert.throws(
      () => validateThemeManifest({ ...minimalManifest, hero }),
      /relative path inside the theme directory/,
    );

  assert.throws(
    () => validateThemeManifest({ ...minimalManifest, hero: "hero.gif" }),
    /PNG, JPEG, or WebP/,
  );
});

test("loads one existing non-empty hero", async () => {
  await withTheme(
    { ...minimalManifest, hero: "images/hero.webp" },
    async (root) => {
      await mkdir(join(root, "images"));
      const image = Buffer.alloc(30);
      image.write("RIFF", 0, "ascii");
      image.writeUInt32LE(22, 4);
      image.write("WEBPVP8X", 8, "ascii");
      image.writeUInt32LE(10, 16);
      image.writeUIntLE(487, 24, 3);
      image.writeUIntLE(136, 27, 3);
      await writeFile(join(root, "images/hero.webp"), image);

      const theme = await loadTheme(root);

      assert.equal(theme.root, root);
      assert.equal(theme.heroPath, join(root, "images/hero.webp"));
      assert.equal(theme.manifest.hero, "images/hero.webp");
      assert.equal(theme.assetBuffers.hero.byteLength, image.byteLength);
      assert.deepEqual(theme.assetMetadata.hero, {
        mime: "image/webp",
        width: 488,
        height: 137,
      });
    },
  );
});

test("enforces manifest bytes and nesting before resolving assets", async () => {
  const root = await mkdtemp(join(tmpdir(), "heige-theme-budget-"));
  try {
    await writeFile(join(root, "hero.png"), png(100, 100));
    await writeFile(join(root, "theme.json"), manifestBytes(64 * 1024));
    assert.equal((await loadTheme(root)).manifest.id, minimalManifest.id);

    await writeFile(join(root, "theme.json"), manifestBytes((64 * 1024) + 1));
    await assert.rejects(loadTheme(root), /65536|64 KiB/);

    let nested = 1;
    for (let index = 0; index < 12; index += 1) nested = { next: nested };
    await writeFile(join(root, "theme.json"), JSON.stringify({ ...minimalManifest, nested }));
    await assert.rejects(loadTheme(root), /depth|12/i);
  } finally {
    await rm(root, { force: true, recursive: true });
  }
});

test("rejects MIME mismatch, image bombs, and aggregate theme bytes", async () => {
  await withTheme(minimalManifest, async (root) => {
    await writeFile(join(root, "hero.png"), png(8193, 100));
    await assert.rejects(loadTheme(root), /宽度|width/i);
    await writeFile(join(root, "hero.png"), Buffer.from("not-a-png"));
    await assert.rejects(loadTheme(root), /PNG|图片|header/i);
  });

  await withTheme({
    ...minimalManifest,
    logo: "logo.png",
    polaroid: "polaroid.png",
  }, async (root) => {
    for (const file of ["hero.png", "logo.png", "polaroid.png"]) {
      await writeFile(join(root, file), png(100, 100, 6 * 1024 * 1024));
    }
    await assert.rejects(loadTheme(root), /theme.*16777216|16 MiB/i);
  });
});

test("rejects a missing or empty hero file", async () => {
  await withTheme(minimalManifest, async (root) => {
    await assert.rejects(loadTheme(root), /hero\.png|ENOENT/);
    await writeFile(join(root, "hero.png"), "");
    await assert.rejects(loadTheme(root), /hero must be a non-empty file|hero不能为空/);
  });
});

test("rejects a hero reached through a symlink outside the theme", async () => {
  const outside = await mkdtemp(join(tmpdir(), "outside-theme-"));
  try {
    await writeFile(join(outside, "hero.png"), Buffer.from([1]));
    await withTheme(
      { ...minimalManifest, hero: "images/hero.png" },
      async (root) => {
        await symlink(outside, join(root, "images"));
        await assert.rejects(loadTheme(root), /escapes the theme directory/);
      },
    );
  } finally {
    await rm(outside, { force: true, recursive: true });
  }
});
