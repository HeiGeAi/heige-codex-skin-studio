import { lstat, realpath } from "node:fs/promises";
import {
  extname,
  isAbsolute,
  join,
  relative,
  resolve,
  sep,
  win32,
} from "node:path";

import { THEME_SCHEMA_VERSION } from "./constants.mjs";
import { validateImageMetadata } from "./image-metadata.mjs";
import {
  parseBoundedJson,
  readBoundedFile,
  RESOURCE_LIMITS,
  sumWithinLimit,
} from "./resource-limits.mjs";

const COLOR_KEYS = ["accent", "secondary", "surface", "text"];
const COPY_KEYS = ["brand", "headline", "tagline"];
const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const IMAGE_MIME = new Map([
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
]);
const APPEARANCES = new Set(["system", "light", "dark"]);
const HEX_COLOR = /^#[0-9A-F]{6}$/i;
const THEME_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DEFAULT_COLORS = {
  accent: "#4BC2E0",
  secondary: "#AD7ED5",
  surface: "#FAFAFF",
  text: "#122C60",
};

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isInside(root, candidate) {
  const relativePath = relative(root, candidate);
  return (
    relativePath !== "" &&
    relativePath !== ".." &&
    !relativePath.startsWith(`..${sep}`) &&
    !isAbsolute(relativePath)
  );
}

function normalizeAssetPath(value, field) {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    isAbsolute(value) ||
    win32.isAbsolute(value) ||
    value.split(/[\\/]+/).includes("..")
  ) {
    throw new Error(`theme ${field} must be a relative path inside the theme directory`);
  }
  if (!IMAGE_EXTENSIONS.has(extname(value).toLowerCase())) {
    throw new Error(`theme ${field} must be PNG, JPEG, or WebP`);
  }
  return value;
}

function normalizeHero(hero) {
  return normalizeAssetPath(hero, "hero");
}

function normalizeColors(colors) {
  if (colors != null && !isRecord(colors)) {
    throw new Error("theme colors must be an object");
  }
  return Object.fromEntries(
    COLOR_KEYS.map((key) => {
      const configured = colors?.[key];
      const value = configured === undefined ? DEFAULT_COLORS[key] : configured;
      if (typeof value !== "string" || !HEX_COLOR.test(value)) {
        throw new Error(`${key} must be a six-digit hex color`);
      }
      return [key, value.toUpperCase()];
    }),
  );
}

function normalizeCopy(copy) {
  if (copy == null) return null;
  if (!isRecord(copy)) {
    throw new Error("theme copy must be null or an object");
  }

  return Object.fromEntries(
    COPY_KEYS.filter((key) => copy[key] !== undefined).map((key) => {
      if (typeof copy[key] !== "string") {
        throw new Error(`copy.${key} must be a string`);
      }
      return [key, copy[key]];
    }),
  );
}

function normalizePreviewFocus(previewFocus) {
  if (previewFocus == null) return { x: 50, y: 50 };
  if (
    !isRecord(previewFocus)
    || Object.keys(previewFocus).length !== 2
    || !Object.hasOwn(previewFocus, "x")
    || !Object.hasOwn(previewFocus, "y")
    || !Number.isInteger(previewFocus.x)
    || !Number.isInteger(previewFocus.y)
    || previewFocus.x < 0
    || previewFocus.x > 100
    || previewFocus.y < 0
    || previewFocus.y > 100
  ) {
    throw new Error("theme preview focus must contain integer x and y values from 0 through 100");
  }
  return { x: previewFocus.x, y: previewFocus.y };
}

function normalizeThumbnailZoom(thumbnailZoom) {
  if (thumbnailZoom == null) return 100;
  if (
    !Number.isInteger(thumbnailZoom)
    || thumbnailZoom < 100
    || thumbnailZoom > 400
  ) {
    throw new Error("theme thumbnail zoom must be an integer from 100 through 400");
  }
  return thumbnailZoom;
}

function normalizeThumbnailFocus(thumbnailFocus) {
  if (thumbnailFocus == null) return { x: 50, y: 50 };
  if (
    !isRecord(thumbnailFocus)
    || Object.keys(thumbnailFocus).length !== 2
    || !Object.hasOwn(thumbnailFocus, "x")
    || !Object.hasOwn(thumbnailFocus, "y")
    || !Number.isInteger(thumbnailFocus.x)
    || !Number.isInteger(thumbnailFocus.y)
    || thumbnailFocus.x < 0
    || thumbnailFocus.x > 100
    || thumbnailFocus.y < 0
    || thumbnailFocus.y > 100
  ) {
    throw new Error("theme thumbnail focus must contain integer x and y values from 0 through 100");
  }
  return { x: thumbnailFocus.x, y: thumbnailFocus.y };
}

export function validateThemeManifest(input) {
  if (!isRecord(input)) {
    throw new Error("theme manifest must be an object");
  }
  if (input.schemaVersion !== THEME_SCHEMA_VERSION) {
    throw new Error(`unsupported theme schema ${input.schemaVersion}`);
  }
  if (typeof input.id !== "string" || !THEME_ID.test(input.id)) {
    throw new Error("theme id must use lowercase letters, numbers, and hyphens");
  }
  if (typeof input.name !== "string" || !input.name.trim()) {
    throw new Error("theme name must be a non-empty string");
  }
  const appearance = input.appearance ?? "system";
  if (typeof appearance !== "string" || !APPEARANCES.has(appearance)) {
    throw new Error("theme appearance must be system, light, or dark");
  }

  return {
    schemaVersion: THEME_SCHEMA_VERSION,
    id: input.id,
    name: input.name.trim(),
    hero: normalizeHero(input.hero),
    logo: input.logo === undefined || input.logo === null ? null : normalizeAssetPath(input.logo, "logo"),
    polaroid: input.polaroid === undefined || input.polaroid === null ? null : normalizeAssetPath(input.polaroid, "polaroid"),
    appearance,
    previewFocus: normalizePreviewFocus(input.previewFocus),
    thumbnailFocus: normalizeThumbnailFocus(input.thumbnailFocus),
    thumbnailZoom: normalizeThumbnailZoom(input.thumbnailZoom),
    colors: normalizeColors(input.colors),
    copy: normalizeCopy(input.copy),
  };
}

export function renderNativeTheme(input) {
  return nativePalette(validateThemeManifest(input)).code;
}

// Also serialized into the offline preview. Keep this function self-contained.
export function nativePalette({ appearance, colors }) {
  if (![colors.accent, colors.surface, colors.text].every((value) =>
    typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value))) throw new Error("缺少有效的六位主题色");
  // For system themes use the same brightness threshold as the image picker.
  const [r, g, b] = colors.surface.slice(1).match(/../g).map((pair) => Number.parseInt(pair, 16));
  const dark = appearance === "system"
    ? 0.2126 * r + 0.7152 * g + 0.0722 * b <= 128
    : appearance === "dark";
  // Explicit fields only. Names, image data, paths and copy stay local.
  const variant = dark ? "dark" : "light";
  const code = "codex-theme-v1:" + JSON.stringify({
    codeThemeId: "codex",
    theme: {
      accent: colors.accent.toLowerCase(),
      contrast: dark ? 60 : 45,
      fonts: { code: null, ui: null },
      ink: colors.text.toLowerCase(),
      opaqueWindows: true,
      semanticColors: dark
        ? { diffAdded: "#72dba0", diffRemoved: "#ff8c8c", skill: "#c5a4ff" }
        : { diffAdded: "#146a41", diffRemoved: "#b12837", skill: "#6845ab" },
      surface: colors.surface.toLowerCase(),
    },
    variant,
  });
  return { code, variant };
}

async function resolveAsset(root, realRoot, relative, field) {
  const assetPath = resolve(root, relative);
  if (!isInside(root, assetPath)) {
    throw new Error(`theme ${field} escapes the theme directory`);
  }
  const realAssetPath = await realpath(assetPath);
  if (!isInside(realRoot, realAssetPath)) {
    throw new Error(`theme ${field} escapes the theme directory`);
  }
  const { bytes, stat: openedInfo } = await readBoundedFile(assetPath, {
    maxBytes: RESOURCE_LIMITS.assetBytes,
    label: "theme " + field,
  });
  const info = await lstat(assetPath);
  if (!info.isFile() || info.size < 1) {
    throw new Error(`theme ${field} must be a non-empty file`);
  }
  const finalRealAssetPath = await realpath(assetPath);
  if (
    info.dev !== openedInfo.dev
    || info.ino !== openedInfo.ino
    || !isInside(realRoot, finalRealAssetPath)
  ) {
    throw new Error("theme asset changed or escapes the theme directory");
  }
  const expectedMime = IMAGE_MIME.get(extname(relative).toLowerCase());
  const metadata = validateImageMetadata(bytes, { expectedMime });
  return { path: assetPath, bytes: bytes.byteLength, buffer: bytes, metadata };
}

export async function loadTheme(themeDir) {
  const root = resolve(themeDir);
  const realRoot = await realpath(root);
  const manifestPath = join(root, "theme.json");
  const realManifestPath = await realpath(manifestPath);
  if (!isInside(realRoot, realManifestPath)) {
    throw new Error("theme.json escapes the theme directory");
  }
  const { bytes: manifestBytes, stat: openedManifestInfo } = await readBoundedFile(manifestPath, {
    maxBytes: RESOURCE_LIMITS.manifestBytes,
    label: "theme.json",
  });
  const manifestInfo = await lstat(manifestPath);
  if (
    !manifestInfo.isFile()
    || manifestInfo.dev !== openedManifestInfo.dev
    || manifestInfo.ino !== openedManifestInfo.ino
  ) {
    throw new Error("theme.json changed while loading");
  }
  const raw = parseBoundedJson(manifestBytes);
  const manifest = validateThemeManifest(raw);
  const hero = await resolveAsset(root, realRoot, manifest.hero, "hero");
  const logo = manifest.logo ? await resolveAsset(root, realRoot, manifest.logo, "logo") : null;
  const polaroid = manifest.polaroid ? await resolveAsset(root, realRoot, manifest.polaroid, "polaroid") : null;
  const resourceBytes = sumWithinLimit(
    [manifestBytes.byteLength, hero.bytes, logo?.bytes ?? 0, polaroid?.bytes ?? 0],
    RESOURCE_LIMITS.themeBytes,
    "theme",
  );

  return {
    manifest,
    heroPath: hero.path,
    logoPath: logo?.path ?? null,
    polaroidPath: polaroid?.path ?? null,
    manifestBytes: manifestBytes.byteLength,
    resourceBytes,
    assetMetadata: {
      hero: hero.metadata,
      logo: logo?.metadata ?? null,
      polaroid: polaroid?.metadata ?? null,
    },
    assetBuffers: {
      hero: hero.buffer,
      logo: logo?.buffer ?? null,
      polaroid: polaroid?.buffer ?? null,
    },
    root,
  };
}
