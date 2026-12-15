// Generates dist/ from tokens.mjs. Zero dependencies, Node >= 20.
//
//   node scripts/build.mjs           write dist/
//
// Output is deterministic: the same tokens.mjs always produces byte-identical
// files, so CI can rebuild and `git diff --exit-code dist`.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import tokens from '../tokens.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

const HEADER = `@anqer/tokens ${pkg.version} — GENERATED from tokens.mjs by scripts/build.mjs. Do not edit.`;

// ── helpers ──────────────────────────────────────────────────────────────────

/** Flattens a Tailwind-style colour tree: {a: {DEFAULT: x, b: y}} → {a: x, 'a-b': y}. */
function flattenColors(tree, prefix = '') {
  const out = {};
  for (const [key, value] of Object.entries(tree)) {
    const name = key === 'DEFAULT' ? prefix : prefix ? `${prefix}-${key}` : key;
    if (typeof value === 'string') {
      if (!name) throw new Error('top-level DEFAULT is not allowed');
      if (name in out) throw new Error(`duplicate colour name: ${name}`);
      out[name] = value;
    } else {
      for (const [k, v] of Object.entries(flattenColors(value, name))) {
        if (k in out) throw new Error(`duplicate colour name: ${k}`);
        out[k] = v;
      }
    }
  }
  return out;
}

function hexToTriplet(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`not a 6-digit hex colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** CSS font-family list: quote names that contain a space. */
function cssFontStack(stack) {
  return stack.map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ');
}

// ── validate ─────────────────────────────────────────────────────────────────

const colors = flattenColors(tokens.color);
for (const [name, value] of Object.entries(colors)) {
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) {
    throw new Error(`colour ${name} is not a hex value: ${value}`);
  }
}
for (const name of tokens.rgbTriplets) {
  if (!(name in colors)) throw new Error(`rgbTriplets: unknown colour ${name}`);
}

// ── flat map (shared by tokens.css and tokens.json) ──────────────────────────

const flat = {};
for (const [name, value] of Object.entries(colors)) flat[`color-${name}`] = value;
for (const name of tokens.rgbTriplets) flat[`color-${name}-rgb`] = hexToTriplet(colors[name]);
for (const [name, stack] of Object.entries(tokens.fontFamily)) flat[`font-${name}`] = cssFontStack(stack);
for (const [name, { size, lineHeight }] of Object.entries(tokens.fontSize)) {
  flat[`font-size-${name}`] = size;
  flat[`line-height-${name}`] = lineHeight;
}
for (const [name, value] of Object.entries(tokens.borderRadius)) flat[`radius-${name}`] = value;
for (const [name, value] of Object.entries(tokens.zIndex)) flat[`z-${name}`] = value;
for (const [name, value] of Object.entries(tokens.spacing)) flat[`spacing-${name}`] = value;
// keyframes/animation are Tailwind-only: a custom property cannot carry @keyframes.

// ── design-system flat sets ──────────────────────────────────────────────────

const ds = tokens.ds;
const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v);
const isColour = (v) => isHex(v) || /^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[\d.]+\s*\)$/.test(v);

const dsLight = flattenColors(ds.color);
const dsDark = flattenColors(ds.colorDark);
for (const [name, value] of Object.entries({ ...dsLight, ...dsDark })) {
  if (!isColour(value)) throw new Error(`ds colour ${name} is not hex or rgba(): ${value}`);
}
for (const name of Object.keys(dsDark)) {
  if (!(name in dsLight)) throw new Error(`dark colour ${name} has no light value`);
}
// Every 0.5.0 colour has an alias entry, and every alias names a ds colour.
for (const name of Object.keys(colors)) {
  if (!(name in ds.alias)) throw new Error(`dsAlias: 0.5.0 colour ${name} has no entry`);
}
for (const [name, target] of Object.entries(ds.alias)) {
  if (!(name in colors)) throw new Error(`dsAlias: ${name} is not a 0.5.0 colour`);
  if (target !== null && !(target in dsLight)) throw new Error(`dsAlias: ${name} → unknown ds colour ${target}`);
}

const primaryNames = { DEFAULT: 'primary', hover: 'primary-hover', ink: 'primary-ink', tint: 'primary-tint', on: 'on-primary' };
const primaryFlat = (set) =>
  Object.fromEntries(Object.entries(set).map(([k, v]) => [primaryNames[k], v]));
const primary = {
  platform: primaryFlat(ds.primary.platform.light),
  platformDark: primaryFlat(ds.primary.platform.dark),
  website: primaryFlat(ds.primary.website.light),
  websiteDark: primaryFlat(ds.primary.website.dark),
};

/** The colour sets, flat by colour name, as tokens.css writes them per scope. */
const colourScopes = {
  // :root — the 0.5.0 colours unchanged, plus every NEW design-system name.
  default: { ...colors },
  ds: {},
  dsDark: {},
  website: primary.website,
  websiteDark: primary.websiteDark,
};
for (const [name, value] of Object.entries(dsLight)) if (!(name in colors)) colourScopes.default[name] = value;
for (const [name, value] of Object.entries(primary.platform)) colourScopes.default[name] = value;
// .anqer-ds — old names take their alias; new names repeat their light value
// (so a nested .anqer-ds under a dark ancestor is complete on its own).
for (const [name, target] of Object.entries(ds.alias)) colourScopes.ds[name] = target === null ? colors[name] : dsLight[target];
Object.assign(colourScopes.ds, dsLight, primary.platform);
// dark — every ds name, the aliases resolved against the dark set.
const darkOf = (name) => dsDark[name] ?? dsLight[name];
for (const [name, target] of Object.entries(ds.alias)) colourScopes.dsDark[name] = target === null ? colors[name] : darkOf(target);
for (const name of Object.keys(dsLight)) colourScopes.dsDark[name] = darkOf(name);
Object.assign(colourScopes.dsDark, primary.platformDark);

/** Can every value this name ever takes be written as an `R G B` triplet? */
const allNames = Object.keys(colourScopes.default);
const opaque = new Set(
  allNames.filter((name) =>
    Object.values(colourScopes).every((scope) => !(name in scope) || isHex(scope[name])),
  ),
);

function hexOrRgbaToTriplet(v) {
  if (isHex(v)) return hexToTriplet(v);
  throw new Error(`no triplet for ${v}`);
}

/** CSS declarations of one colour scope. */
function colourDecls(scope) {
  const out = [];
  for (const [name, value] of Object.entries(scope)) {
    out.push([`color-${name}`, value]);
    if (opaque.has(name)) out.push([`color-${name}-rgb`, hexOrRgbaToTriplet(value)]);
  }
  return Object.fromEntries(out);
}

const fontStack = (stack) => cssFontStack(stack);
const typeDecls = {};
for (const [name, t] of Object.entries(ds.typeScale)) {
  typeDecls[`text-${name}-size`] = t.size;
  typeDecls[`text-${name}-line-height`] = t.lineHeight;
  typeDecls[`text-${name}-letter-spacing`] = t.letterSpacing;
  typeDecls[`text-${name}-weight`] = t.weight;
  typeDecls[`text-${name}-family`] = `var(--anqer-font-${t.family})`;
}

// Non-colour design-system values: new names, so on :root.
const dsRootOther = {
  'font-mono': fontStack(ds.fontFamily.mono),
  ...typeDecls,
  ...Object.fromEntries(Object.entries(ds.space).map(([k, v]) => [`space-${k}`, v])),
  ...Object.fromEntries(Object.entries(ds.radius).map(([k, v]) => [`radius-${k}`, v])),
  ...Object.fromEntries(Object.entries(ds.shadow.light).map(([k, v]) => [`shadow-${k}`, v])),
  ...Object.fromEntries(Object.entries(ds.blur).map(([k, v]) => [`blur-${k}`, v])),
  ...Object.fromEntries(Object.entries(ds.duration).map(([k, v]) => [`duration-${k}`, v])),
};
// Old non-colour names that change inside .anqer-ds.
const dsOther = {
  'font-display': fontStack(ds.fontFamily.display),
  'font-body': fontStack(ds.fontFamily.body),
  ...Object.fromEntries(
    Object.entries(ds.radiusAlias).map(([k, target]) => [`radius-${k}`, ds.radius[target]]),
  ),
};
const dsDarkOther = Object.fromEntries(Object.entries(ds.shadow.dark).map(([k, v]) => [`shadow-${k}`, v]));

// The full declaration set of each scope (what tokens.css writes and JSON shows).
const cssScopes = {
  default: { ...colourDecls(colourScopes.default), ...flatOther(), ...dsRootOther },
  ds: { ...colourDecls(colourScopes.ds), ...dsOther },
  website: colourDecls(colourScopes.website),
  dsDark: { ...colourDecls(colourScopes.dsDark), ...dsDarkOther },
  websiteDark: colourDecls(colourScopes.websiteDark),
};
function flatOther() {
  const out = {};
  for (const [k, v] of Object.entries(flat)) if (!k.startsWith('color-')) out[k] = v;
  return out;
}
// The 0.5.0 `flat` keys keep their order and values at the head of :root.
cssScopes.default = { ...flat, ...cssScopes.default };

export const SELECTORS = {
  default: ':root',
  ds: '.anqer-ds',
  website: '.anqer-ds[data-surface="website"]',
  dsDark: '.anqer-ds:is([data-theme="dark"], .dark)',
  websiteDark: '.anqer-ds[data-surface="website"]:is([data-theme="dark"], .dark)',
};

// ── Tailwind 3.4 preset ──────────────────────────────────────────────────────
// Colours reference the custom properties, so one utility class renders the
// 0.5.0 value by default and the design-system value under .anqer-ds. Each
// var() carries the default value as its fallback: an app that does not load
// tokens.css still renders the default values.

function presetColour(name) {
  const fallback = colourScopes.default[name];
  if (opaque.has(name)) {
    return `rgb(var(--anqer-color-${name}-rgb, ${hexToTriplet(fallback)}) / <alpha-value>)`;
  }
  return `color-mix(in srgb, var(--anqer-color-${name}, ${fallback}) calc(<alpha-value> * 100%), transparent)`;
}

/** Rebuilds a nested colour tree with the preset value at each leaf. */
function presetTree(tree, prefix = '') {
  const out = {};
  for (const [key, value] of Object.entries(tree)) {
    const name = key === 'DEFAULT' ? prefix : prefix ? `${prefix}-${key}` : key;
    out[key] = typeof value === 'string' ? presetColour(name) : presetTree(value, name);
  }
  return out;
}

// Merges the design-system tree into the 0.5.0 tree WITHOUT turning a 0.5.0
// string leaf into an object: `theme(colors.brand)` must keep resolving, so
// `brand.dark` of the design system becomes a sibling key `brand-dark`.
function deepMerge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (typeof v === 'object' && typeof out[k] === 'object') out[k] = deepMerge(out[k], v);
    else if (typeof v === 'object' && typeof out[k] === 'string') {
      for (const [sub, leaf] of Object.entries(flattenColors(v, k))) {
        if (sub !== k) out[sub] = leaf;
      }
    } else out[k] = v;
  }
  return out;
}

const colourTree = deepMerge(
  deepMerge(tokens.color, ds.color),
  { primary: { DEFAULT: '-', hover: '-', ink: '-', tint: '-' }, 'on-primary': '-' },
);

const varStack = (name, stack) => [`var(--anqer-font-${name}, ${cssFontStack(stack)})`];

const preset = {
  theme: {
    extend: {
      colors: presetTree(colourTree),
      fontFamily: {
        ...tokens.fontFamily,
        body: varStack('body', tokens.fontFamily.body),
        display: varStack('display', tokens.fontFamily.display),
        mono: varStack('mono', ds.fontFamily.mono),
      },
      fontSize: {
        ...Object.fromEntries(
          Object.entries(tokens.fontSize).map(([name, { size, lineHeight }]) => [
            name,
            [size, { lineHeight }],
          ]),
        ),
        ...Object.fromEntries(
          Object.entries(ds.typeScale).map(([name, t]) => [
            name,
            [t.size, { lineHeight: t.lineHeight, letterSpacing: t.letterSpacing, fontWeight: t.weight }],
          ]),
        ),
      },
      borderRadius: Object.fromEntries(
        Object.entries(tokens.borderRadius).map(([name, value]) => [
          name,
          `var(--anqer-radius-${name}, ${value})`,
        ]),
      ),
      boxShadow: Object.fromEntries(
        Object.keys(ds.shadow.light)
          .filter((k) => !['xs', 'sm'].includes(k)) // Tailwind's own shadow-sm stays
          .map((k) => [k, `var(--anqer-shadow-${k}, ${ds.shadow.light[k]})`]),
      ),
      backdropBlur: Object.fromEntries(Object.entries(ds.blur).map(([k, v]) => [k, v])),
      transitionDuration: Object.fromEntries(Object.entries(ds.duration).map(([k, v]) => [k, v])),
      keyframes: tokens.keyframes,
      animation: tokens.animation,
      spacing: tokens.spacing,
      zIndex: tokens.zIndex,
    },
  },
};
const presetJson = JSON.stringify(preset, null, 2);

// ── write ────────────────────────────────────────────────────────────────────

mkdirSync(dist, { recursive: true });

const css = [`/* ${HEADER} */`];
for (const [scope, selector] of Object.entries(SELECTORS)) {
  css.push(`${selector} {`);
  for (const [name, value] of Object.entries(cssScopes[scope])) css.push(`  --anqer-${name}: ${value};`);
  css.push('}');
}
css.push('');
writeFileSync(join(dist, 'tokens.css'), css.join('\n'));

writeFileSync(
  join(dist, 'tailwind.cjs'),
  `// ${HEADER}\n// Tailwind CSS 3.4 preset: presets: [require('@anqer/tokens/tailwind')]\n'use strict';\n\nmodule.exports = ${presetJson};\n`,
);
writeFileSync(
  join(dist, 'tailwind.mjs'),
  `// ${HEADER}\n// Tailwind CSS 3.4 preset: import anqer from '@anqer/tokens/tailwind'; presets: [anqer]\n\nexport default ${presetJson};\n`,
);

const json = {
  version: pkg.version,
  // The default set (:root), as in 0.5.0 plus the new design-system names.
  flat: cssScopes.default,
  // The 0.5.0 trees, unchanged: hex values a consumer can compute with.
  nested: {
    color: tokens.color,
    fontFamily: tokens.fontFamily,
    fontSize: tokens.fontSize,
    borderRadius: tokens.borderRadius,
    zIndex: tokens.zIndex,
    spacing: tokens.spacing,
    keyframes: tokens.keyframes,
    animation: tokens.animation,
  },
  // The design system: every scope tokens.css writes, by selector, plus the
  // source trees, for the design-system site's token tables.
  ds: {
    selectors: SELECTORS,
    scopes: {
      ds: cssScopes.ds,
      website: cssScopes.website,
      dsDark: cssScopes.dsDark,
      websiteDark: cssScopes.websiteDark,
    },
    nested: ds,
  },
};
writeFileSync(join(dist, 'tokens.json'), `${JSON.stringify(json, null, 2)}\n`);

console.log(`dist/ written: ${Object.keys(cssScopes.default).length} tokens on :root, ${Object.keys(cssScopes.dsDark).length} in dark`);
