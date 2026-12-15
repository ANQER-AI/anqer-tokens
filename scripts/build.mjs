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
import { TAILWIND_PALETTES } from './tailwind-palettes.mjs';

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

const primaryNames = {
  DEFAULT: 'primary',
  hover: 'primary-hover',
  press: 'primary-press',
  ink: 'primary-ink',
  tint: 'primary-tint',
  on: 'on-primary',
};
const primaryFlat = (set) => Object.fromEntries(Object.entries(set).map(([k, v]) => [primaryNames[k], v]));

// The colours of each scope, flat by name.
//   default      :root            0.5.0 colours unchanged + `primary` (= today's brand)
//   ds           html.anqer-ds    0.5.0 names as aliases + every new name
//   website      + data-anqer-surface="website": primary turns brand red
//   dsDark       + data-theme="dark"
//   websiteDark  both
const darkOf = (name) => dsDark[name] ?? dsLight[name];
const aliased = (pick) =>
  Object.fromEntries(Object.entries(ds.alias).map(([n, t]) => [n, t === null ? colors[n] : pick(t)]));
const colourScopes = {
  default: { ...colors, ...primaryFlat(ds.primary.default) },
  ds: { ...aliased((t) => dsLight[t]), ...dsLight, ...primaryFlat(ds.primary.platform.light) },
  website: primaryFlat(ds.primary.website.light),
  dsDark: {
    ...aliased(darkOf),
    ...Object.fromEntries(Object.keys(dsLight).map((n) => [n, darkOf(n)])),
    ...primaryFlat(ds.primary.platform.dark),
  },
  websiteDark: primaryFlat(ds.primary.website.dark),
};

// A name whose every value is opaque hex is published as `R G B` channels too
// (`--anqer-color-x-rgb`), and the preset reads the channels, so `bg-x/10` works.
const opaque = new Set(
  Object.keys(colourScopes.ds).filter((name) =>
    Object.values(colourScopes).every((scope) => !(name in scope) || isHex(scope[name])),
  ),
);
for (const name of Object.keys(colourScopes.default)) {
  if (!(name in colourScopes.ds)) throw new Error(`${name} is on :root but not in .anqer-ds`);
}

function colourDecls(scope) {
  const out = {};
  for (const [name, value] of Object.entries(scope)) {
    out[`color-${name}`] = value;
    if (opaque.has(name)) out[`color-${name}-rgb`] = hexToTriplet(value);
  }
  return out;
}

const typeDecls = {};
for (const [name, t] of Object.entries(ds.typeScale)) {
  typeDecls[`text-${name}-size`] = t.size;
  typeDecls[`text-${name}-line-height`] = t.lineHeight;
  typeDecls[`text-${name}-letter-spacing`] = t.letterSpacing;
  typeDecls[`text-${name}-weight`] = t.weight;
  typeDecls[`text-${name}-family`] = `var(--anqer-font-${t.family})`;
}
const prefixed = (prefix, obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [`${prefix}-${k}`, v]));

// 1.1.0 semantic colours: custom properties only, no channels, not in `hex`.
for (const name of Object.keys(ds.semanticColor)) {
  if (name in colourScopes.ds) throw new Error(`semantic colour ${name} is already a colour`);
}
for (const name of Object.keys(ds.semanticColorDark)) {
  if (!(name in ds.semanticColor)) throw new Error(`dark semantic colour ${name} has no light value`);
}
for (const name of Object.keys(ds.layerDark)) {
  if (!(name in ds.layer)) throw new Error(`dark ${name} has no light value`);
}
const isRef = (v) => /^var\(--anqer-[a-z0-9-]+\)$/.test(v);
for (const [name, value] of Object.entries({ ...ds.semanticColor, ...ds.semanticColorDark })) {
  if (!isColour(value) && !isRef(value)) throw new Error(`semantic colour ${name} is not hex, rgba() or a var(): ${value}`);
}

const cssScopes = {
  // 0.5.0's `flat` first, in its order and with its values.
  default: {
    ...flat,
    ...colourDecls(colourScopes.default),
    'font-mono': cssFontStack(ds.monoDefault),
  },
  ds: {
    ...colourDecls(colourScopes.ds),
    'font-display': cssFontStack(ds.fontFamily.display),
    'font-body': cssFontStack(ds.fontFamily.body),
    'font-mono': cssFontStack(ds.fontFamily.mono),
    ...Object.fromEntries(Object.entries(ds.radiusAlias).map(([k, t]) => [`radius-${k}`, ds.radius[t]])),
    ...typeDecls,
    ...prefixed('space', ds.space),
    ...prefixed('radius', ds.radius),
    ...prefixed('shadow', ds.shadow.light),
    ...prefixed('blur', ds.blur),
    ...prefixed('duration', ds.duration),
    ...prefixed('color', ds.semanticColor),
    ...ds.layer,
  },
  website: colourDecls(colourScopes.website),
  dsDark: {
    ...colourDecls(colourScopes.dsDark),
    ...prefixed('shadow', ds.shadow.dark),
    ...prefixed('color', ds.semanticColorDark),
    ...ds.layerDark,
  },
  websiteDark: colourDecls(colourScopes.websiteDark),
};

// Every var(--anqer-x) a scope writes names a property html.anqer-ds defines,
// and no name is set twice with different meanings.
for (const [scope, decls] of Object.entries(cssScopes)) {
  if (scope === 'default') continue;
  for (const [name, value] of Object.entries(decls)) {
    for (const m of String(value).matchAll(/var\(--anqer-([a-z0-9-]+)\)/g)) {
      if (!(m[1] in cssScopes.ds)) throw new Error(`${scope} --anqer-${name}: --anqer-${m[1]} is not defined`);
    }
  }
}

const SELECTORS = {
  default: ':root',
  ds: 'html.anqer-ds',
  website: 'html.anqer-ds[data-anqer-surface="website"]',
  dsDark: 'html.anqer-ds[data-theme="dark"]',
  websiteDark: 'html.anqer-ds[data-anqer-surface="website"][data-theme="dark"]',
};

// { selector: { '--anqer-name': value } } — tokens.css and the preset's addBase.
const base = Object.fromEntries(
  Object.entries(SELECTORS).map(([scope, selector]) => [
    selector,
    Object.fromEntries(Object.entries(cssScopes[scope]).map(([k, v]) => [`--anqer-${k}`, v])),
  ]),
);

// ── Tailwind 3.4 preset ──────────────────────────────────────────────────────
// Colours read the custom properties, so one utility renders the 0.5.0 value by
// default and the design-system value under html.anqer-ds. A name that exists
// on :root carries its :root value as the var() fallback, so an app whose
// config drops the preset's plugin still renders 0.5.0. A NEW name has no
// fallback: outside the scope its utility renders nothing, as before.

function presetColour(name) {
  const fallback = colourScopes.default[name];
  if (opaque.has(name)) {
    const fb = fallback === undefined ? '' : `, ${hexToTriplet(fallback)}`;
    return `rgb(var(--anqer-color-${name}-rgb${fb}) / <alpha-value>)`;
  }
  const fb = fallback === undefined ? '' : `, ${fallback}`;
  return `color-mix(in srgb, var(--anqer-color-${name}${fb}) calc(<alpha-value> * 100%), transparent)`;
}

function treeOf(tree, leaf, prefix = '') {
  const out = {};
  for (const [key, value] of Object.entries(tree)) {
    const name = key === 'DEFAULT' ? prefix : prefix ? `${prefix}-${key}` : key;
    if (typeof value === 'string') {
      const v = leaf(name);
      if (v !== undefined) out[key] = v;
    } else {
      const sub = treeOf(value, leaf, name);
      if (Object.keys(sub).length) out[key] = sub;
    }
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
      for (const [sub, leaf] of Object.entries(flattenColors(v, k))) if (sub !== k) out[sub] = leaf;
    } else out[k] = v;
  }
  return out;
}

const colourTree = deepMerge(deepMerge(tokens.color, ds.color), {
  primary: { DEFAULT: '-', hover: '-', press: '-', ink: '-', tint: '-' },
  'on-primary': '-',
});

function keepPalettes(colours) {
  const out = { ...colours };
  for (const name of TAILWIND_PALETTES) if (typeof out[name] === 'string') out[name] = { DEFAULT: out[name] };
  return out;
}

const varStack = (name, stack) => [`var(--anqer-font-${name}, ${cssFontStack(stack)})`];

const preset = {
  theme: {
    extend: {
      colors: keepPalettes(treeOf(colourTree, presetColour)),
      fontFamily: {
        ...tokens.fontFamily,
        body: varStack('body', tokens.fontFamily.body),
        display: varStack('display', tokens.fontFamily.display),
        mono: varStack('mono', ds.monoDefault),
      },
      fontSize: {
        ...Object.fromEntries(
          Object.entries(tokens.fontSize).map(([name, { size, lineHeight }]) => [name, [size, { lineHeight }]]),
        ),
        ...Object.fromEntries(
          Object.entries(ds.typeScale).map(([name, t]) => [
            name,
            [t.size, { lineHeight: t.lineHeight, letterSpacing: t.letterSpacing, fontWeight: t.weight }],
          ]),
        ),
      },
      borderRadius: Object.fromEntries(
        Object.entries(tokens.borderRadius).map(([name, value]) => [name, `var(--anqer-radius-${name}, ${value})`]),
      ),
      // New names, no fallback (Tailwind's own shadow-xs/-sm stay untouched).
      boxShadow: Object.fromEntries(
        Object.keys(ds.shadow.light)
          .filter((k) => !['xs', 'sm'].includes(k))
          .map((k) => [k, `var(--anqer-shadow-${k})`])
          .concat([
            ['focus-ring', 'var(--anqer-focus-ring)'],
            ['focus-ring-danger', 'var(--anqer-focus-ring-danger)'],
          ]),
      ),
      backdropBlur: { ...ds.blur },
      backgroundImage: {
        'ai-grad': 'var(--anqer-ai-grad)',
        'ai-grad-tint': 'var(--anqer-ai-grad-tint)',
      },
      transitionDuration: { ...ds.duration },
      keyframes: tokens.keyframes,
      animation: tokens.animation,
      spacing: tokens.spacing,
      zIndex: tokens.zIndex,
    },
  },
};
const presetJson = JSON.stringify(preset, null, 2);
const baseJson = JSON.stringify(base, null, 2);

// Hex (and rgba) values, nested like the preset, per scope: for code that
// READS a colour value instead of writing a class.
const hex = Object.fromEntries(
  Object.keys(SELECTORS).map((scope) => [scope, treeOf(colourTree, (n) => colourScopes[scope][n])]),
);
const hexJson = JSON.stringify(hex, null, 2);

// ── write ────────────────────────────────────────────────────────────────────

mkdirSync(dist, { recursive: true });

const css = [`/* ${HEADER} */`];
for (const [selector, decls] of Object.entries(base)) {
  css.push(`${selector} {`);
  for (const [name, value] of Object.entries(decls)) css.push(`  ${name}: ${value};`);
  css.push('}');
}
css.push('');
writeFileSync(join(dist, 'tokens.css'), css.join('\n'));

const PLUGIN = `// Emits the custom properties (the same blocks as tokens.css), so an app that
// uses the preset needs no tokens.css import. Tailwind drops a base rule whose
// class it never saw in the content, hence the safelist for \`anqer-ds\`.
function anqerTokens({ addBase }) {
  addBase(base);
}`;
writeFileSync(
  join(dist, 'tailwind.cjs'),
  `// ${HEADER}\n// Tailwind CSS 3.4 preset: presets: [require('@anqer/tokens/tailwind')]\n'use strict';\n\nconst base = ${baseJson};\n\n${PLUGIN}\n\nmodule.exports = { ...${presetJson}, plugins: [anqerTokens], safelist: ['anqer-ds'] };\n`,
);
writeFileSync(
  join(dist, 'tailwind.mjs'),
  `// ${HEADER}\n// Tailwind CSS 3.4 preset: import anqer from '@anqer/tokens/tailwind'; presets: [anqer]\n\nconst base = ${baseJson};\n\n${PLUGIN}\n\nexport default { ...${presetJson}, plugins: [anqerTokens], safelist: ['anqer-ds'] };\n`,
);
writeFileSync(
  join(dist, 'hex.cjs'),
  `// ${HEADER}\n// Colour values per scope: require('@anqer/tokens/hex').default.brand\n'use strict';\n\nmodule.exports = ${hexJson};\n`,
);
writeFileSync(
  join(dist, 'hex.mjs'),
  `// ${HEADER}\n// Colour values per scope: import hex from '@anqer/tokens/hex'; hex.default.brand\n\nexport default ${hexJson};\n`,
);

const json = {
  version: pkg.version,
  // The :root set: 0.5.0 unchanged, plus `primary`, `font-mono` and channels.
  flat: cssScopes.default,
  // The 0.5.0 trees, unchanged.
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
  // Colour values per scope, nested like the preset (same as dist/hex.*).
  hex,
  // The design system: every scope tokens.css writes, plus the source trees.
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

console.log(
  `dist/ written: ${Object.keys(cssScopes.default).length} on :root, ${Object.keys(cssScopes.ds).length} in html.anqer-ds, ${Object.keys(cssScopes.dsDark).length} in dark`,
);
