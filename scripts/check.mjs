// Checks the generated dist/ as consumers read it. Zero dependencies.
//
//   node scripts/check.mjs
//
// 1. No visible change by bumping: every 0.5.0 value (test/baseline-0.5.0.*)
//    is still there, with the same value, in tokens.css (:root), tokens.json
//    and the Tailwind preset (as the var() fallback).
// 2. One value everywhere: each scope of tokens.css equals its JSON copy, and
//    every custom property the preset names exists on :root with the value
//    the preset falls back to.

import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deepStrictEqual } from 'node:assert';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const require = createRequire(import.meta.url);

const failures = [];
const fail = (msg) => failures.push(msg);

// ── parse tokens.css into { selector: { name: value } } ──────────────────────
function parseCss(text) {
  const out = {};
  const body = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /([^{}]+)\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(body))) {
    const selector = m[1].trim();
    const decls = {};
    for (const line of m[2].split('\n')) {
      const d = /^\s*--anqer-([a-z0-9-]+):\s*(.*);\s*$/.exec(line);
      if (d) decls[d[1]] = d[2];
    }
    out[selector] = decls;
  }
  return out;
}

const css = parseCss(read('dist/tokens.css'));
const json = JSON.parse(read('dist/tokens.json'));
const preset = require(join(root, 'dist/tailwind.cjs'));
const baseCss = parseCss(read('test/baseline-0.5.0.css'))[':root'];
const baseJson = JSON.parse(read('test/baseline-0.5.0.json'));
const basePreset = require(join(root, 'test/baseline-0.5.0.tailwind.cjs'));
const rootCss = css[':root'];

// ── 1. the 0.5.0 values are unchanged ────────────────────────────────────────

for (const [name, value] of Object.entries(baseCss)) {
  if (rootCss[name] !== value) fail(`tokens.css :root --anqer-${name}: ${rootCss[name]} ≠ 0.5.0 ${value}`);
}
for (const [name, value] of Object.entries(baseJson.flat)) {
  if (json.flat[name] !== value) fail(`tokens.json flat.${name}: ${json.flat[name]} ≠ 0.5.0 ${value}`);
}
try {
  deepStrictEqual(json.nested, baseJson.nested);
} catch {
  fail('tokens.json nested differs from 0.5.0');
}

function hexToTriplet(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** The custom property a preset value reads, and its fallback. */
function presetVar(value) {
  const m = /var\(--anqer-([a-z0-9-]+)(?:, (.+?))?\)(?: \/ <alpha-value>\)| calc\(|$)/.exec(value);
  return m ? { name: m[1], fallback: m[2] } : null;
}

const basePresetExt = basePreset.theme.extend;
const presetExt = preset.theme.extend;

function walkColours(base, now, path) {
  for (const [k, v] of Object.entries(base)) {
    const p = [...path, k];
    if (typeof v === 'string') {
      const got = now?.[k];
      if (typeof got !== 'string') {
        fail(`preset colors.${p.join('.')} is no longer a string`);
        continue;
      }
      const ref = presetVar(got);
      const want = /-rgb$/.test(ref?.name ?? '') ? hexToTriplet(v) : v;
      if (!ref || ref.fallback !== want) fail(`preset colors.${p.join('.')}: fallback ${ref?.fallback} ≠ 0.5.0 ${v}`);
    } else {
      walkColours(v, now?.[k], p);
    }
  }
}
walkColours(basePresetExt.colors, presetExt.colors, []);

for (const [name, stack] of Object.entries(basePresetExt.fontFamily)) {
  const got = presetExt.fontFamily[name];
  const asCss = stack.map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ');
  const ref = got.length === 1 ? presetVar(got[0]) : null;
  const same = ref ? ref.fallback === asCss : JSON.stringify(got) === JSON.stringify(stack);
  if (!same) fail(`preset fontFamily.${name} no longer falls back to the 0.5.0 stack`);
}
for (const [name, value] of Object.entries(basePresetExt.borderRadius)) {
  const ref = presetVar(presetExt.borderRadius[name]);
  if (!ref || ref.fallback !== value) fail(`preset borderRadius.${name}: fallback ≠ 0.5.0 ${value}`);
}
for (const key of ['fontSize', 'keyframes', 'animation', 'spacing', 'zIndex']) {
  for (const [name, value] of Object.entries(basePresetExt[key])) {
    try {
      deepStrictEqual(presetExt[key][name], value);
    } catch {
      fail(`preset ${key}.${name} differs from 0.5.0`);
    }
  }
}

// ── 2. every output carries the same value ───────────────────────────────────

try {
  deepStrictEqual(rootCss, json.flat);
} catch {
  fail('tokens.css :root and tokens.json flat differ');
}
for (const [scope, selector] of Object.entries(json.ds.selectors)) {
  if (scope === 'default') continue;
  try {
    deepStrictEqual(css[selector], json.ds.scopes[scope]);
  } catch {
    fail(`tokens.css ${selector} and tokens.json ds.scopes.${scope} differ`);
  }
}
// The preset's var() names exist on :root or in html.anqer-ds; a name on :root
// always carries a fallback equal to its :root value (so the bump is invisible
// even if a consumer drops the preset's plugin).
const dsCss = css['html.anqer-ds'];
function walkPreset(node, path) {
  if (typeof node === 'string') {
    for (const m of node.matchAll(/var\(--anqer-([a-z0-9-]+)(, |\))/g)) {
      const name = m[1];
      const ref = presetVar(node.slice(m.index));
      if (!(name in rootCss) && !(name in dsCss)) fail(`preset ${path}: --anqer-${name} is defined nowhere`);
      if (name in rootCss && (!ref || ref.fallback !== rootCss[name])) {
        fail(`preset ${path}: --anqer-${name} needs the fallback ${rootCss[name]}, has ${ref?.fallback}`);
      }
    }
    return;
  }
  if (Array.isArray(node)) return node.forEach((n, i) => walkPreset(n, `${path}[${i}]`));
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) walkPreset(v, path ? `${path}.${k}` : k);
  }
}
walkPreset(presetExt, '');
// The narrower scopes only override names html.anqer-ds defines; :root names
// are all redefined in html.anqer-ds.
for (const [selector, decls] of Object.entries(css)) {
  if (selector === ':root' || selector === 'html.anqer-ds') continue;
  for (const name of Object.keys(decls)) {
    if (!(name in dsCss)) fail(`${selector} sets --anqer-${name}, which html.anqer-ds does not`);
  }
}
for (const name of Object.keys(rootCss)) {
  if (name.startsWith('color-') && !(name in dsCss)) fail(`:root colour --anqer-${name} is missing in html.anqer-ds`);
}
// The preset's plugin emits exactly tokens.css.
let emitted;
for (const plugin of preset.plugins ?? []) plugin({ addBase: (b) => (emitted = b) });
const cssAsBase = Object.fromEntries(
  Object.entries(css).map(([sel, d]) => [sel, Object.fromEntries(Object.entries(d).map(([k, v]) => [`--anqer-${k}`, v]))]),
);
try {
  deepStrictEqual(emitted, cssAsBase);
} catch {
  fail("the preset's addBase blocks differ from tokens.css");
}
if (!preset.safelist?.includes('anqer-ds')) fail('preset safelist lacks anqer-ds: Tailwind would drop the scope blocks');
// ESM and CommonJS presets are the same object.
const esm = (await import(join(root, 'dist/tailwind.mjs'))).default;
let esmBase;
for (const plugin of esm.plugins ?? []) plugin({ addBase: (b) => (esmBase = b) });
try {
  deepStrictEqual(JSON.parse(JSON.stringify(esm)), JSON.parse(JSON.stringify(preset)));
  deepStrictEqual(esmBase, emitted);
} catch {
  fail('dist/tailwind.mjs and dist/tailwind.cjs differ');
}
// The hex export equals the colour values of each scope.
const hexCjs = require(join(root, 'dist/hex.cjs'));
const hexEsm = (await import(join(root, 'dist/hex.mjs'))).default;
function flattenTree(tree, prefix = '') {
  const out = {};
  for (const [k, v] of Object.entries(tree)) {
    const n = k === 'DEFAULT' ? prefix : prefix ? `${prefix}-${k}` : k;
    Object.assign(out, typeof v === 'string' ? { [n]: v } : flattenTree(v, n));
  }
  return out;
}
// The 1.1.0 semantic colours (`--anqer-color-text`, …) are custom properties
// only: not preset colours, so not in `hex`.
const semantic = new Set(Object.keys(json.ds.nested.semanticColor).map((n) => `color-${n}`));
const colourOnly = (decls) =>
  Object.fromEntries(
    Object.entries(decls ?? {})
      .filter(([k]) => k.startsWith('color-') && !k.endsWith('-rgb') && !semantic.has(k))
      .map(([k, v]) => [k.slice(6), v]),
  );
for (const [scope, selector] of Object.entries(json.ds.selectors)) {
  try {
    deepStrictEqual(flattenTree(json.hex[scope]), colourOnly(css[selector]));
    deepStrictEqual(hexCjs[scope], json.hex[scope]);
    deepStrictEqual(hexEsm[scope], json.hex[scope]);
  } catch {
    fail(`hex.${scope} differs from tokens.css ${selector}`);
  }
}
// The 0.5.0 colour values are what `hex.default` reports.
for (const [name, value] of Object.entries(flattenTree(baseJson.nested.color))) {
  if (flattenTree(json.hex.default)[name] !== value) fail(`hex.default.${name} ≠ 0.5.0 ${value}`);
}

// ── 3. no preset colour replaces one of Tailwind's own palettes ──────────────
// A string under a palette name (`slate`) replaces the whole scale on merge, so
// `bg-slate-50` stops existing (AQM-4123). Such a name must be an object.
const { TAILWIND_PALETTES } = await import(join(root, 'scripts/tailwind-palettes.mjs'));
for (const name of TAILWIND_PALETTES) {
  for (const [label, p] of [['cjs', presetExt], ['esm', esm.theme.extend]]) {
    if (typeof p.colors[name] === 'string') fail(`preset (${label}) colour ${name} is a string and would replace Tailwind's ${name} palette`);
  }
}

// Every theme section: no preset key replaces or changes a Tailwind core key
// (AQM-4127), apart from the listed, deliberate font overrides. A palette
// name as an object merges (checked above) and is not an override.
const { TAILWIND_CORE, CORE_OVERRIDES } = await import(join(root, 'scripts/tailwind-palettes.mjs'));
for (const [label, ext] of [['cjs', presetExt], ['esm', esm.theme.extend]]) {
  for (const [section, keys] of Object.entries(ext)) {
    const core = TAILWIND_CORE[section];
    if (!core) {
      fail(`preset (${label}) extends ${section}, which TAILWIND_CORE does not list: add its core keys first`);
      continue;
    }
    for (const key of Object.keys(keys)) {
      if (!core.includes(key) || `${section}.${key}` in CORE_OVERRIDES) continue;
      if (section === 'colors' && TAILWIND_PALETTES.includes(key) && typeof keys[key] === 'object') continue;
      fail(`preset (${label}) ${section}.${key} replaces Tailwind's own ${section}.${key}`);
    }
  }
}

// ── 4. every custom property of Nick's artifact has a token ──────────────────
// test/artifact-anqer.css is a verbatim copy of the artifact's :root and
// [data-theme=dark] blocks. Each `--x` there must exist inside html.anqer-ds
// (light) or its dark scope, under the name the README's mapping table gives,
// with the same value once every var() on both sides is resolved.

// Nick's name → ours, where the rule (`--x` → `--anqer-color-x` for a colour,
// `--anqer-x` otherwise) does not apply.
const RENAMED = {
  'primary-hover': 'color-primary-fill-hover',
  'primary-press': 'color-primary-fill-press',
};

/** Splits `a, var(--b, c), d` at its top-level commas. */
function topLevelSplit(s, sep = ',') {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') depth--;
    else if (s[i] === sep && depth === 0) {
      parts.push(s.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(s.slice(start));
  return parts;
}

/** Replaces every var(--<prefix>name[, fallback]) with its value in `scope`. */
function resolveVars(value, scope, prefix, seen = new Set()) {
  let out = '';
  let i = 0;
  while (i < value.length) {
    const at = value.indexOf('var(', i);
    if (at < 0) {
      out += value.slice(i);
      break;
    }
    out += value.slice(i, at);
    let depth = 0;
    let end = at + 3;
    for (; end < value.length; end++) {
      if (value[end] === '(') depth++;
      else if (value[end] === ')' && --depth === 0) break;
    }
    const [ref, ...fb] = topLevelSplit(value.slice(at + 4, end));
    const name = ref.trim().replace(/^--/, '').replace(prefix, '');
    if (seen.has(name)) throw new Error(`var() cycle at --${name}`);
    if (scope[name] !== undefined) out += resolveVars(scope[name], scope, prefix, new Set([...seen, name]));
    else if (fb.length) out += resolveVars(fb.join(',').trim(), scope, prefix, seen);
    else out += `<undefined --${name}>`;
    i = end + 1;
  }
  return out;
}

const normalise = (v) =>
  v
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/(^|[^0-9.])0\.(\d)/g, '$1.$2');

let artifactCount = 0;
{
  const artifact = read('test/artifact-anqer.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const nickLight = {};
  const nickDarkOnly = {};
  for (const m of artifact.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const dark = m[1].includes('data-theme=dark');
    for (const d of m[2].matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) (dark ? nickDarkOnly : nickLight)[d[1]] = d[2].trim();
  }
  const nickDark = { ...nickLight, ...nickDarkOnly };
  const oursLight = dsCss;
  const oursDark = { ...dsCss, ...css['html.anqer-ds[data-theme="dark"]'] };
  const oursName = (n) => RENAMED[n] ?? (`color-${n}` in oursLight ? `color-${n}` : n);
  const compare = (label, nick, ours, names) => {
    for (const n of names) {
      const ourName = oursName(n);
      if (!(ourName in ours)) {
        fail(`artifact ${label} --${n} has no token (expected --anqer-${ourName})`);
        continue;
      }
      const want = normalise(resolveVars(nick[n], nick, ''));
      const got = normalise(resolveVars(ours[ourName], ours, 'anqer-'));
      if (want !== got) fail(`artifact ${label} --${n}: --anqer-${ourName} is ${got}, the artifact has ${want}`);
    }
  };
  artifactCount = Object.keys(nickLight).length + Object.keys(nickDarkOnly).length;
  compare('light', nickLight, oursLight, Object.keys(nickLight));
  compare('dark', nickDark, oursDark, Object.keys(nickDarkOnly));
}

// ── 5. white text stays readable on the red call to action (1.2.0) ───────────
{
  const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const scopes = { light: dsCss, dark: { ...dsCss, ...css['html.anqer-ds[data-theme="dark"]'] } };
  for (const [label, scope] of Object.entries(scopes)) {
    for (const [name, want] of [['cta-fill', '#e11d3c'], ['cta-fill-hover', '#cf1a42'], ['cta-fill-press', '#b3123a']]) {
      const value = resolveVars(scope[`color-${name}`] ?? '', scope, 'anqer-');
      if (value !== want) fail(`${label} --anqer-color-${name} is ${value || 'missing'}, expected ${want}`);
      else if (1.05 / (luminance(value) + 0.05) < 4.5) fail(`${label} --anqer-color-${name}: white text has a contrast below 4.5`);
    }
  }
}

if (failures.length) {
  console.error(failures.map((f) => `✗ ${f}`).join('\n'));
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log(
  `checks passed: 0.5.0 values unchanged (${Object.keys(baseCss).length} :root, preset colours, fonts, radius), ` +
    `${Object.keys(css).length} CSS scopes equal tokens.json, preset var() names and fallbacks match :root, ` +
    `no preset key replaces a Tailwind core key, ${artifactCount} artifact properties have a token with the artifact's value`,
);
