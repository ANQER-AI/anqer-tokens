// @anqer/tokens — the ONE source of truth for anqer's colours, fonts and sizes.
//
// Edit values here, then run `npm run build` and commit the regenerated dist/.
// Never edit dist/ by hand: CI rebuilds it and fails when it differs.
//
// Shape rules
//   - Every key below `color` becomes a Tailwind colour (`bg-brand`,
//     `text-accent-ink`) and a CSS custom property (`--anqer-color-brand`,
//     `--anqer-color-accent-ink`). A nested `DEFAULT` drops its own name:
//     `accent.DEFAULT` is `accent`, exactly as Tailwind treats it.
//   - A value that is the same colour as another token is written as a
//     reference to it, never as a second hex: a value written twice is a value
//     that will drift.

// ── Base palette ─────────────────────────────────────────────────────────────

const NAVY = '#09101b';
const NAVY_INK = '#1e2a3a';
const BRAND = '#e41e06';
const BRAND_HOVER = '#c91a05';
const ACCENT = { DEFAULT: '#3d8eb9', ink: '#2f6f92' };
const LINE = '#ebedf0';
const MUTED = '#8b93a1';
const OK = { DEFAULT: '#22c55e', ink: '#166534' };
const WARN = { DEFAULT: '#eab308', ink: '#854d0e' };
const DANGER = { DEFAULT: '#ef4444', ink: '#991b1b' };
const OK_STRONG = '#16a34a';
const FIT_YES_INK_STRONG = '#14532d';

export const color = {
  // Two navies — do not conflate.
  //   navy      dark chrome only: sidebars, login background, admin chrome
  //   navy-ink  content: body text, primary buttons, tabs, avatars
  navy: NAVY,
  'navy-ink': NAVY_INK,
  'navy-hover': '#2a3a4d',

  // The brand red, and the darker red its hover uses.
  brand: BRAND,
  'brand-hover': BRAND_HOVER,

  // DEPRECATED NAME — this is a BLUE in the app (links, focus rings, selected
  // and informational states). Use `action` below for new code. Kept so every
  // existing `*-accent` class keeps working unchanged.
  accent: ACCENT,

  // The AI mark on dark surfaces; amber reads as a spark, not a warning.
  spark: '#f59e0b',

  // Page and table surfaces.
  canvas: '#f9fafb',
  'th-bg': '#f6f7f9',
  line: LINE,
  'row-hover': '#fbfcfd',
  muted: MUTED,
  'surface-2': '#f2f3f0',

  // Solid-blue informational action (secondary button).
  info: '#2563EB',
  'info-hover': '#1d4ed8',

  // Status tones: DEFAULT tints a chip's background and border, `ink` is the
  // readable (WCAG AA) text colour on that tint.
  ok: OK,
  warn: WARN,
  danger: DANGER,

  // Affinity — how well something fits the reader. Same hues as ok/danger,
  // plus an intensity axis:
  //   ink         readable text on a light tint of the direction
  //   ink-strong  one step darker, for the outer band of a five-step scale
  //   on-navy     a light tint of the hue for use on the dark chrome
  fit: {
    yes: {
      DEFAULT: OK.DEFAULT,
      ink: OK.ink,
      'ink-strong': FIT_YES_INK_STRONG,
      'on-navy': '#bbf7d0',
    },
    no: {
      DEFAULT: DANGER.DEFAULT,
      ink: DANGER.ink,
      'ink-strong': '#7f1d1d',
      'on-navy': '#fecaca',
    },
  },

  // Checklist states. Deliberately no red: "short" is amber, it asks for more
  // rather than reporting a fault.
  setup: {
    done: '#16a34a',
    'done-ink': '#15803d',
    next: '#1f6f9c',
    'next-line': '#6cb6e4',
    'next-bg': '#f2f8fd',
    'next-ink': '#55748a',
    open: '#c3c8d0',
    short: '#b4761a',
    'short-line': '#e0a92b',
    'short-ink': '#8a5a08',
    'short-bg': '#fffbeb',
  },

  // ── Semantic names (added in @anqer/tokens) ────────────────────────────────

  // The orange of the logo. For the logo only — never for UI.
  'brand-mark': '#ed3500',

  // Cherry: the deep red that accompanies `brand` — a complementary accent,
  // not a second brand red and not an error colour.
  cherry: '#9b1b3b',

  // The clear name for `accent`: the interactive blue of links, focus rings
  // and selected states.
  action: { DEFAULT: ACCENT.DEFAULT, ink: ACCENT.ink },

  // Surfaces: the card, the wash it sits on, and the well a bar or track cuts
  // into it.
  surface: {
    chrome: '#ffffff',
    wash: '#f4f6f9',
    well: '#f1f3f7',
  },

  // Rules (borders and dividers), heaviest first.
  rule: {
    strong: '#c9d0d9',
    hairline: '#e4e7ec',
    soft: '#e2e6eb',
    'hairline-soft': LINE,
  },

  // Ink (text), heaviest to faintest. `ink` is for headings and figures that
  // sit forward of the body copy; `ink-chrome` is the everyday text colour and
  // the navy that dresses controls.
  ink: {
    DEFAULT: NAVY,
    chrome: NAVY_INK,
    body: '#39424f',
    muted: '#5b6673',
    // Secondary text: the step between `muted` and `faint` (captions, meta lines).
    secondary: '#6e6e73',
    faint: MUTED,
    dim: '#8a939f',
    fainter: '#9aa3ae',
    dimmer: '#b3b8c0',
  },

  // The solid status green used for glyphs and icons (a step darker than the
  // `ok` chip tint).
  'ok-strong': OK_STRONG,

  // Quantity: a sequential scale for data, "how much" from little (0) to much
  // (3), light to dark. For choropleth maps, legends and any other display
  // where more reads as darker (AQM-3652; the Sources maps of AQM-3628).
  // Single-hue, so it is read by lightness alone and stays legible for
  // colour-blind readers. A display interpolates between the stops; it is
  // never a status colour, and a status green is never borrowed for data.
  // Stops 2 and 3 share their values with `ok-strong` and
  // `fit-yes-ink-strong`, which are status colours and keep their meaning.
  quantity: {
    0: '#f0fdf4',
    1: '#86efac',
    2: OK_STRONG,
    3: FIT_YES_INK_STRONG,
  },
};

// Colours additionally published as bare `R G B` triplets in tokens.css
// (`--anqer-color-brand-rgb: 228 30 6`), for `rgb(var(--…-rgb) / 0.08)`.
export const rgbTriplets = ['brand', 'ink'];

// ── Typography ───────────────────────────────────────────────────────────────

export const fontFamily = {
  sans: ['Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
  // AQM-2979 (decided 2026-10-15): text in Fira Sans, headlines on the website
  // in Inter. Names only: each surface loads the font files itself (the app via
  // next/font, the website self-hosted), and the fallbacks are what `sans` was.
  body: ['Fira Sans', 'Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
  display: ['Inter', 'Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
};

// Tailwind's default type scale (sm 14, base 16, xl 20, 2xl 24, …) plus ONE
// step below `xs`. The line-height travels with the size.
export const fontSize = {
  '2xs': { size: '0.6875rem', lineHeight: '1.45' },
};

// ── Shape ────────────────────────────────────────────────────────────────────

// Corner radius of a button, the same on the website and in the app (AQM-2979,
// 3a: 8px, already the shared header's "Demo buchen" and @anqer/ui's
// `rounded-lg`). Heights and padding are NOT shared: in the app a button matches
// the input fields beside it.
export const borderRadius = {
  button: '0.5rem',
};

// ── Layout ───────────────────────────────────────────────────────────────────

// Stacking order of the app's layers, lowest first.
export const zIndex = {
  bar: '60',
  rail: '70',
  drawer: '80',
  modal: '90',
  viewer: '100',
};

// iOS safe-area insets (with `viewport-fit=cover`). Zero on desktop.
export const spacing = {
  'safe-t': 'env(safe-area-inset-top)',
  'safe-b': 'env(safe-area-inset-bottom)',
  'safe-l': 'env(safe-area-inset-left)',
  'safe-r': 'env(safe-area-inset-right)',
};

// ── Motion ───────────────────────────────────────────────────────────────────
// Tailwind-only (keyframes cannot be expressed as custom properties).

export const keyframes = {
  // A short hop on progress — 350 ms, then quiet again.
  'setup-pop': {
    '0%': { transform: 'scale(0.6) rotate(-12deg)' },
    '60%': { transform: 'scale(1.18) rotate(6deg)' },
    '100%': { transform: 'scale(1) rotate(0)' },
  },
  // Wobble and brand-red glow in ONE keyframe set, because one `animate-*`
  // utility carries one animation.
  'notice-me': {
    '0%, 100%': {
      transform: 'rotate(0deg)',
      boxShadow: '0 0 0 0 rgba(228, 30, 6, 0)',
    },
    '15%': {
      transform: 'rotate(-2.5deg)',
      boxShadow: '0 0 0 4px rgba(228, 30, 6, 0.25)',
    },
    '40%': {
      transform: 'rotate(2.5deg)',
      boxShadow: '0 0 16px 5px rgba(228, 30, 6, 0.35)',
    },
    '65%': {
      transform: 'rotate(-1.5deg)',
      boxShadow: '0 0 0 4px rgba(228, 30, 6, 0.25)',
    },
    '85%': { transform: 'rotate(1deg)' },
  },
};

export const animation = {
  'setup-pop': 'setup-pop 0.35s ease',
  'notice-me': 'notice-me 0.9s ease-in-out 2',
};

// ══ The anqer Design System (1.0.0, AQM-4120, epic AQM-4112) ═════════════════
//
// Everything above is the DEFAULT set: the 0.5.0 values, unchanged, on `:root`.
// A consumer that moves to 1.0.0 and does nothing else renders as before
// (scripts/check.mjs proves it against test/baseline-0.5.0.*).
//
// Everything below is the DESIGN SYSTEM set: Nick's "anqer Design System"
// artifact (claude.ai artifact Exzyb84CrMK3VqW84pmmt2, version 1797337858-76ad,
// css/anqer.css and the "Backgrounds and whites" table in index.html). It
// switches on with the class `anqer-ds` on <html>:
//   - every NEW name below exists only inside `.anqer-ds` (outside it a new
//     utility such as `bg-surface` renders nothing, as before); the one
//     exception is `primary`, which is today's brand outside the scope;
//   - every OLD name above takes the design-system value named in `dsAlias`,
//     but only inside `.anqer-ds` (deprecated aliases);
//   - `[data-theme="dark"]` on the same <html> switches to dark (tokens
//     only: no app has a dark theme yet);
//   - `primary` is teal on the platform and tools, brand red when
//     `data-anqer-surface="website"` is on <html>.

// ── Design system: colours, light ────────────────────────────────────────────

const DS_BRAND = '#e11d3c';
const DS_NEUTRAL = '#0b2545';
const DS_WHITE = '#ffffff';
const DS_PAPER = '#f8fafc';
const AI_GRAD_END = '#9b1458';

export const dsColor = {
  // Brand red and its family. On the website it is the action colour; in the
  // platform and tools red belongs to `danger`, and the action colour is teal.
  brand: {
    DEFAULT: DS_BRAND,
    dark: '#b3123a',
    light: '#ff5a7d',
    hover: '#cf1a42',
  },
  // Teal: the platform's action colour.
  accent: {
    DEFAULT: '#15aabf',
    strong: '#1192a5',
    tint: '#e0f5f8',
    ink: '#0b6f7d',
    hover: '#0f8597',
  },
  cherry: {
    DEFAULT: '#c2185b',
    light: '#f0679a',
    tint: '#fbe9f1',
    ink: '#8e1450',
  },
  // Navy as text and as a fill. `neutral` is the navy of headings and dark
  // buttons; `neutral-fill` is the navy a button or band is filled with (it
  // stays navy in dark, where `neutral` turns light).
  neutral: { DEFAULT: DS_NEUTRAL, fill: DS_NEUTRAL },
  ink: {
    DEFAULT: DS_NEUTRAL,
    soft: '#3a4d66',
    hover: '#173a63',
    press: '#071a33',
  },
  // Grounds, from the page up. `paper-content` is the page of a document, a
  // slide or a file preview: it stays white in dark.
  paper: { DEFAULT: DS_PAPER, content: DS_WHITE },
  // `surface-inset` is the artifact's `--inset`: renamed, because a colour
  // named `inset` would turn Tailwind's own `ring-inset` into a ring colour.
  surface: { DEFAULT: DS_WHITE, inset: DS_PAPER },
  raised: DS_WHITE,
  mist: '#e7ecf2',
  slate: '#637587',
  border: { DEFAULT: '#d9e0e8', strong: '#c9d1db' },
  grey: {
    50: DS_PAPER,
    100: '#eef2f6',
    200: '#e2e8ef',
    300: '#c9d1db',
    400: '#94a3b4',
    500: '#637587',
    600: '#3a4d66',
    700: '#24384f',
    900: DS_NEUTRAL,
  },
  // Functional colours: DEFAULT the signal, `tint` its background, `ink` the
  // readable text on the tint.
  // `fill` (1.1.0) is the solid danger button: the signal in light, deeper in dark.
  danger: { DEFAULT: '#c60a36', tint: '#fdf0f3', ink: '#a8082d', hover: '#ab082e', fill: '#c60a36' },
  success: { DEFAULT: '#10b981', tint: '#ecfdf5', ink: '#065f46' },
  warning: { DEFAULT: '#f59e0b', tint: '#fffbeb', ink: '#92400e' },
  orange: { DEFAULT: '#ea580c', tint: '#fff7ed', ink: '#9a3412' },
  blue: { DEFAULT: '#1d63ed', tint: '#eff6ff', ink: '#1e40af' },
  purple: { DEFAULT: '#6d28d9', tint: '#f5f3ff', ink: '#4c1d95' },
  'ai-ink': '#a3134b',
  // 1.1.0: the end stop of the AI gradient (`--ai-grad`, brand → cherry → this).
  'ai-grad-end': AI_GRAD_END,
  // 1.1.0: the ranking score's five fixed bands, 5 the best match. Never
  // themed, never brand-tinted: the same values in dark.
  fit: { 5: '#15803d', 4: '#22c55e', 3: '#8a939f', 2: '#854d0e', 1: DS_BRAND },
  // 1.1.0: the artifact's dark theme names these; light values are the
  // fallbacks its components write (`var(--link-teal, #0e7f90)`).
  'icon-teal': '#1192a5',
  deco: DS_NEUTRAL,
  'nudge-navy': DS_NEUTRAL,
  'dept-navy': '#46648c',
  'link-teal': '#0e7f90',
  'link-line': '#b5e4ec',
  notify: { tint: '#fef3c7', ink: '#d97706' },
  // Button fills: tertiary (grey) and petrol (the quiet teal of `accent` buttons).
  tertiary: { fill: '#eef2f6', hover: '#e2e8ef', press: '#d5dde6', ink: DS_NEUTRAL },
  petrol: { fill: '#e0f5f8', hover: '#cdeef3', press: '#b5e4ec', ink: '#0b6f7d' },
  // The night-sea background (`.anq-sea`), darkest first.
  sea: { 0: '#07111b', 1: '#082034', 2: '#074b6b', 3: '#06172c' },
  // Glass and veils: translucent, so not hex.
  glass: { frosted: 'rgba(255,255,255,0.55)', edge: 'rgba(255,255,255,0.7)' },
  veil: { navy: 'rgba(11,37,69,0.92)', paper: 'rgba(249,250,252,0.85)' },
};

// ── Design system: colours, dark ─────────────────────────────────────────────
// Only what changes in dark. A name not listed keeps its light value; the ones
// that do so for want of a source are listed in README § "Dark".

export const dsColorDark = {
  brand: { DEFAULT: '#ef3a54', dark: '#c41a43', light: '#ff6b8b', hover: '#f2546a' },
  accent: {
    DEFAULT: '#22b8cd',
    strong: '#1192a5',
    tint: 'rgba(34,184,205,0.14)',
    ink: '#5fd0e0',
    hover: '#14a3b8',
  },
  cherry: { DEFAULT: '#d42a6e', light: '#f37fae', tint: 'rgba(212,42,110,0.16)', ink: '#f37fae' },
  neutral: { DEFAULT: '#e6edf6', fill: '#1b3358' },
  ink: { DEFAULT: '#e6edf6', soft: '#b0bac7', hover: '#233f69', press: '#152a47' },
  paper: { DEFAULT: '#0a111a', content: DS_WHITE },
  surface: { DEFAULT: '#131b27', inset: '#17212f' },
  raised: '#192434',
  mist: '#1d2735',
  slate: '#9098a4',
  border: { DEFAULT: '#283342', strong: '#3b4656' },
  grey: {
    50: '#17212f',
    100: '#1d2735',
    200: '#283342',
    300: '#3b4656',
    400: '#646f7e',
    500: '#9098a4',
    600: '#b0bac7',
    700: '#c9d1dc',
    900: '#e6edf6',
  },
  danger: { DEFAULT: '#e0335a', tint: 'rgba(255,92,92,0.15)', ink: '#f59aaf', hover: '#e84d71', fill: '#9e1436' },
  success: { DEFAULT: '#22c58b', tint: 'rgba(34,197,139,0.15)', ink: '#5ee0a8' },
  warning: { DEFAULT: '#f5a524', tint: 'rgba(245,165,36,0.15)', ink: '#f7c86b' },
  orange: { DEFAULT: '#f26b1d', tint: 'rgba(242,107,29,0.15)', ink: '#fb9e66' },
  blue: { DEFAULT: '#3b7bf5', tint: 'rgba(59,123,245,0.16)', ink: '#8fb3ff' },
  purple: { DEFAULT: '#8b5cf6', tint: 'rgba(139,92,246,0.16)', ink: '#c0a8fa' },
  'ai-ink': '#ff7aa8',
  'icon-teal': '#3fc1d3',
  deco: '#a9bcd6',
  'nudge-navy': '#6f93c9',
  'dept-navy': '#3d5a82',
  'link-teal': '#3fc1d3',
  'link-line': '#1d4b55',
  notify: { tint: 'rgba(245,165,36,0.15)', ink: '#f5b83d' },
  tertiary: { fill: '#222d3c', hover: '#2a3647', press: '#323f52', ink: '#e6edf6' },
  petrol: { fill: '#123a42', hover: '#164550', press: '#1a505c', ink: '#6fd8e6' },
  glass: { frosted: 'rgba(19,27,39,0.6)', edge: 'rgba(255,255,255,0.08)' },
  veil: { paper: 'rgba(10,17,26,0.85)' },
};

// ── Design system: the surface rule (R11) ────────────────────────────────────
// `primary` is the action colour. Teal on the platform and tools; brand red on
// the website (`data-anqer-surface="website"` on <html>). Inside the platform
// red is danger's.
//
// `default` is `primary` OUTSIDE .anqer-ds: today's brand red, so an app can
// rename its action classes from `brand` to `primary` first, with no visible
// change. 0.5.0 has no ink or tint for brand: `ink` repeats brand, and `tint`
// is brand at 8 %, the alpha the 0.5.0 README shows for a brand wash.

export const dsPrimary = {
  default: { DEFAULT: BRAND, hover: BRAND_HOVER, ink: BRAND, tint: 'rgba(228,30,6,0.08)', on: '#ffffff' },
  platform: {
    light: { DEFAULT: '#1192a5', hover: '#0f8597', press: '#0b6f7d', ink: '#0b6f7d', tint: '#e0f5f8', on: DS_WHITE },
    // Dark fills from the artifact's `--primary-fill` / `--primary-hover` /
    // `--primary-press`.
    dark: { DEFAULT: '#128a9c', hover: '#1597aa', press: '#0f7686', ink: '#5fd0e0', tint: 'rgba(34,184,205,0.14)', on: DS_WHITE },
  },
  website: {
    // `tint` is the pressed-chip / selected-row pink the artifact's components
    // use (#fde8ed); the artifact has no token name for it.
    // `press` (1.1.0) is NOT in the artifact: brand-dark, as the platform's
    // press equals its ink in light. Open question in README § "1.1.0".
    light: { DEFAULT: DS_BRAND, hover: '#cf1a42', press: '#b3123a', ink: '#b3123a', tint: '#fde8ed', on: DS_WHITE },
    // `tint` in dark is NOT in the artifact: derived as brand-dark-red at 15 %
    // like the other dark tints. Open question in README § "Dark".
    dark: { DEFAULT: '#ef3a54', hover: '#f2546a', press: '#c41a43', ink: '#ff6b8b', tint: 'rgba(239,58,84,0.15)', on: DS_WHITE },
  },
};

// ── Deprecated aliases (R4): what each 0.5.0 colour becomes inside .anqer-ds ─
// Key: the 0.5.0 colour name (flattened, as in `--anqer-color-<name>`).
// Value: the design-system colour (flattened) it takes, light and dark alike.
// `null` keeps the 0.5.0 value (no counterpart in the design system).

export const dsAlias = {
  navy: 'neutral-fill',
  'navy-ink': 'ink',
  'navy-hover': 'ink-hover',
  brand: 'brand',
  'brand-hover': 'brand-hover',
  accent: 'accent',
  'accent-ink': 'accent-ink',
  spark: 'warning',
  canvas: 'paper',
  'th-bg': 'grey-50',
  line: 'border',
  'row-hover': 'grey-100',
  muted: 'slate',
  'surface-2': 'mist',
  info: 'blue',
  'info-hover': 'blue-ink',
  ok: 'success',
  'ok-ink': 'success-ink',
  warn: 'warning',
  'warn-ink': 'warning-ink',
  danger: 'danger',
  'danger-ink': 'danger-ink',
  'fit-yes': 'success',
  'fit-yes-ink': 'success-ink',
  'fit-yes-ink-strong': 'success-ink',
  'fit-yes-on-navy': 'success-tint',
  'fit-no': 'danger',
  'fit-no-ink': 'danger-ink',
  'fit-no-ink-strong': 'danger-ink',
  'fit-no-on-navy': 'danger-tint',
  'setup-done': 'success',
  'setup-done-ink': 'success-ink',
  'setup-next': 'accent-strong',
  'setup-next-line': 'accent',
  'setup-next-bg': 'accent-tint',
  'setup-next-ink': 'accent-ink',
  'setup-open': 'grey-300',
  'setup-short': 'warning',
  'setup-short-line': 'warning',
  'setup-short-ink': 'warning-ink',
  'setup-short-bg': 'warning-tint',
  'brand-mark': 'brand',
  cherry: 'cherry',
  action: 'accent',
  'action-ink': 'accent-ink',
  'surface-chrome': 'surface',
  'surface-wash': 'paper',
  'surface-well': 'surface-inset',
  'rule-strong': 'border-strong',
  'rule-hairline': 'border',
  'rule-soft': 'border',
  'rule-hairline-soft': 'grey-200',
  ink: 'ink',
  'ink-chrome': 'ink',
  'ink-body': 'ink-soft',
  'ink-muted': 'slate',
  'ink-secondary': 'slate',
  'ink-faint': 'grey-400',
  'ink-dim': 'grey-400',
  'ink-fainter': 'grey-400',
  'ink-dimmer': 'grey-300',
  'ok-strong': 'success',
  // The data scale has no design-system counterpart: it keeps its values.
  'quantity-0': null,
  'quantity-1': null,
  'quantity-2': null,
  'quantity-3': null,
};

// ── Design system: type ──────────────────────────────────────────────────────

// Outside .anqer-ds `font-mono` keeps Tailwind's own mono stack, so the
// `font-mono` class renders as before.
export const monoDefault = ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'];

export const dsFontFamily = {
  display: ['Manrope', 'system-ui', 'sans-serif'],
  body: ['Fira Sans', 'system-ui', 'sans-serif'],
  mono: ['JetBrains Mono', 'ui-monospace', 'Menlo', 'monospace'],
};

// The type scale (artifact c/TypeScale.html): size, line height, letter
// spacing, weight and family. Pixel sizes as the artifact writes them.
export const dsTypeScale = {
  'number-xl': { size: '56px', lineHeight: '1', letterSpacing: '-0.03em', weight: '800', family: 'display' },
  'display-xl': { size: '52px', lineHeight: '1.08', letterSpacing: '-0.02em', weight: '800', family: 'display' },
  'display-l': { size: '40px', lineHeight: '1.12', letterSpacing: '-0.015em', weight: '800', family: 'display' },
  'display-m': { size: '28px', lineHeight: '1.2', letterSpacing: '-0.01em', weight: '800', family: 'display' },
  title: { size: '20px', lineHeight: '1.3', letterSpacing: '-0.01em', weight: '700', family: 'display' },
  lead: { size: '20px', lineHeight: '1.5', letterSpacing: '-0.01em', weight: '400', family: 'body' },
  body: { size: '17px', lineHeight: '1.6', letterSpacing: '-0.01em', weight: '400', family: 'body' },
  small: { size: '14px', lineHeight: '1.5', letterSpacing: '-0.01em', weight: '400', family: 'body' },
  eyebrow: { size: '14px', lineHeight: '1.4', letterSpacing: '0.18em', weight: '700', family: 'body' },
  label: { size: '14px', lineHeight: '1.3', letterSpacing: '-0.005em', weight: '600', family: 'body' },
  button: { size: '15px', lineHeight: '1', letterSpacing: '-0.01em', weight: '600', family: 'body' },
  'table-head': { size: '12px', lineHeight: '1.2', letterSpacing: '0.04em', weight: '600', family: 'body' },
  caption: { size: '12px', lineHeight: '1.4', letterSpacing: '0', weight: '500', family: 'body' },
  code: { size: '14px', lineHeight: '1.6', letterSpacing: '0', weight: '400', family: 'mono' },
  'code-inline': { size: '0.9em', lineHeight: '1.4', letterSpacing: '0', weight: '500', family: 'mono' },
  kbd: { size: '12px', lineHeight: '1', letterSpacing: '0', weight: '500', family: 'mono' },
};

// ── Design system: space, shape, depth, motion ───────────────────────────────

export const dsSpace = {
  '0-5': '2px', 1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '20px', 6: '24px', 8: '32px',
  10: '40px', 12: '48px', 16: '64px', 20: '80px', 24: '96px',
};

export const dsRadius = {
  '2xs': '4px', xs: '6px', sm: '10px', md: '14px', lg: '20px', xl: '24px', pill: '999px',
};

// The 0.5.0 `radius-button` (8px) takes the design system's button radius
// (`.anq-btn` uses radius-md) inside .anqer-ds.
export const dsRadiusAlias = { button: 'md' };

export const dsShadow = {
  light: {
    xs: '0 1px 2px rgba(11,37,69,0.12)',
    card: '0 8px 24px rgba(11,37,69,0.08)',
    sm: '0 4px 12px rgba(11,37,69,0.10)',
    lift: '0 18px 40px rgba(11,37,69,0.16)',
    pop: '0 16px 48px rgba(11,37,69,0.18)',
    glass: '0 24px 60px rgba(11,37,69,0.18), inset 0 1px 0 rgba(255,255,255,0.7)',
    brand: '0 8px 24px rgba(225,29,60,0.35)',
    btn: '0 1px 2px rgba(11,37,69,.06)',
    'btn-brand': '0 6px 16px -8px rgba(225,29,60,.5)',
    'btn-ink': '0 6px 16px -8px rgba(11,37,69,.45)',
    'btn-accent': '0 6px 16px -8px rgba(17,146,165,.45)',
    press: '0 1px 3px rgba(11,37,69,.25)',
  },
  // Only what changes in dark; `brand`, `btn-brand` and `btn-accent` keep their
  // light value (the artifact gives none).
  dark: {
    xs: '0 1px 2px rgba(1,4,9,0.5)',
    card: '0 8px 24px rgba(1,4,9,0.45)',
    sm: '0 4px 12px rgba(1,4,9,0.45)',
    lift: '0 18px 40px rgba(1,4,9,0.6), 0 0 0 1px rgba(240,246,252,0.03)',
    pop: '0 16px 48px rgba(1,4,9,0.65), 0 0 0 1px rgba(240,246,252,0.035)',
    glass: '0 24px 60px rgba(1,4,9,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
    btn: '0 1px 2px rgba(1,4,9,.4)',
    'btn-ink': '0 6px 16px -8px rgba(1,4,9,.7)',
    press: '0 1px 3px rgba(1,4,9,.6)',
  },
};

export const dsBlur = { clear: '10px', frosted: '16px', panel: '18px' };

export const dsDuration = {
  fast: '120ms', ui: '200ms', slow: '400ms', enter: '600ms', scroll: '500ms', ambient: '14s',
};

// ══ 1.1.0: the semantic and component layer (AQM-4127) ═══════════════════════
//
// The rest of the artifact's custom properties. Inside html.anqer-ds only, and
// as custom properties only (no Tailwind utility) unless README § "1.1.0" says
// otherwise. Naming: the artifact's `--x` is `--anqer-color-x` when x is a
// colour, `--anqer-x` otherwise; README § "1.1.0" has the full table.
//
// A value that is another token is written as a reference to it (`ref`), so
// it follows the scope: `--anqer-color-text` is the dark ink in dark.

const ref = (name) => `var(--anqer-${name})`;
const c = (name) => ref(`color-${name}`);

// Semantic colours: `--anqer-color-<name>`, custom properties only. Names such
// as `text` or `bg-page` would read `text-text` and `bg-bg-page` as utilities.
export const dsSemanticColor = {
  // The "on" colour: selected, checked, progress. Teal.
  on: c('accent-strong'),
  'on-tint': c('accent-tint'),
  'on-ink': c('accent-ink'),
  // The artifact's CSS `--inset` (a well, a hovered row). It differs from
  // `surface-inset`, which follows the artifact's "Backgrounds and whites"
  // table; see README § "Dark".
  inset: '#eef2f6',
  text: c('ink'),
  'text-muted': c('slate'),
  'text-subtle': c('grey-400'),
  'text-on-fill': '#ffffff',
  'text-link': c('accent-ink'),
  'bg-page': c('paper'),
  'bg-surface': c('surface'),
  'bg-inset': c('grey-50'),
  'bg-hover': c('grey-100'),
  'bg-raised': c('raised'),
  'bg-selected': c('accent-tint'),
  'bg-navy': c('neutral-fill'),
  'line-strong': c('border-strong'),
  'line-focus': c('accent-strong'),
  // The artifact's teal button fill (`--primary-fill|hover|press`, set in its
  // dark theme; light is the fallback its components write). Teal on EVERY
  // surface, the website included: it is NOT our `primary` family, which turns
  // brand red there (R11). Renamed because `primary-hover` and `primary-press`
  // are already ours; README § "1.1.0".
  'primary-fill': c('accent-strong'),
  'primary-fill-hover': c('accent-hover'),
  'primary-fill-press': c('accent-ink'),
  // Teal on every surface, as in the artifact; the website's red CTA is `action-cta`.
  'action-primary': c('primary-fill'),
  'action-primary-hover': c('primary-fill-hover'),
  'action-secondary': c('neutral-fill'),
  'action-secondary-hover': c('ink-hover'),
  'action-accent-bg': c('petrol-fill'),
  'action-accent-fg': c('petrol-ink'),
  'action-tertiary-bg': c('tertiary-fill'),
  'action-tertiary-fg': c('tertiary-ink'),
  'action-cta': c('brand'),
  // A red area that carries white text, such as the website's main button. The
  // same in light and dark, so no references: the dark `brand` (#ef3a54) gives
  // white text a contrast of 3.9 only. Ours, not a property of the artifact's
  // token blocks; README § "1.2.0".
  'cta-fill': DS_BRAND,
  'cta-fill-hover': dsColor.brand.hover,
  'cta-fill-press': dsColor.brand.dark,
  'action-danger': c('danger-fill'),
  'state-current': c('accent-strong'),
  'state-done': c('accent-strong'),
  'state-deco': c('deco'),
  'state-error': c('danger'),
  'state-warning': c('warning'),
  'state-success': c('success'),
  'state-info': c('blue'),
  'state-ai': c('ai-ink'),
};

export const dsSemanticColorDark = {
  inset: '#080e17',
  'primary-fill': '#128a9c',
  'primary-fill-hover': '#1597aa',
  'primary-fill-press': '#0f7686',
};

// Everything else: `--anqer-<name>`, custom properties only.
export const dsLayer = {
  // KI is always a gradient: brand red into cherry. Never themed except its tint.
  'ai-grad': `linear-gradient(120deg, ${DS_BRAND} 0%, #c2185b 55%, ${AI_GRAD_END} 100%)`,
  'ai-grad-tint': 'linear-gradient(120deg, #fdecef, #f8e6ef)',
  'stroke-hairline': '1px',
  'stroke-strong': '1.5px',
  'stroke-icon': '2px',
  'stroke-marker': '3px',
  'icon-xs': '14px',
  'icon-sm': '16px',
  'icon-md': '18px',
  'icon-lg': '20px',
  'icon-xl': '24px',
  'avatar-sm': '24px',
  'avatar-md': '32px',
  'avatar-lg': '40px',
  'hit-min': '38px',
  'weight-regular': '400',
  'weight-medium': '500',
  'weight-semibold': '600',
  'weight-bold': '700',
  'weight-display': '800',
  'leading-tight': '1.08',
  'leading-snug': '1.3',
  'leading-body': '1.55',
  'tracking-display': '-0.02em',
  'tracking-eyebrow': '0.16em',
  'ease-out': 'cubic-bezier(.2,.7,.2,1)',
  'ease-pop': 'cubic-bezier(.2,.9,.3,1.1)',
  'ease-emphasis': 'cubic-bezier(.22,1,.36,1)',
  'ease-ambient': 'linear',
  // Layers. `z-modal` equals the 0.5.0 `--anqer-z-modal` (90).
  'z-base': '0',
  'z-raised': '2',
  'z-sticky': '20',
  'z-dropdown': '60',
  'z-overlay': '80',
  'z-modal': '90',
  'z-toast': '100',
  'z-tooltip': '110',
  'opacity-disabled': '0.4',
  'opacity-muted': '0.7',
  'opacity-scrim': '0.45',
  'opacity-veil': '0.92',
  'focus-ring': '0 0 0 3px rgba(21,170,191,.25)',
  'focus-ring-danger': '0 0 0 3px rgba(198,10,54,.18)',
  // Breakpoints, for reading in script: a custom property cannot sit in @media.
  'bp-sm': '640px',
  'bp-md': '900px',
  'bp-lg': '1200px',
  'bp-xl': '1440px',
  // Components.
  'btn-pad-y': '12px',
  'btn-pad-x': '22px',
  'btn-pad-y-sm': '8px',
  'btn-pad-x-sm': '14px',
  'btn-font': '16px',
  'btn-font-sm': '14px',
  'btn-gap': '8px',
  'btn-radius': ref('radius-md'),
  'btn-radius-sm': ref('radius-sm'),
  'btn-group-gap': '10px',
  'field-height': '40px',
  'field-height-web': '52px',
  'field-height-tool': '30px',
  'field-pad-x': '12px',
  'field-radius': '8px',
  'field-label-gap': '6px',
  'field-gap': '16px',
  'chip-height': '32px',
  'chip-pad-x': '12px',
  'chip-radius': ref('radius-sm'),
  'tag-height': '24px',
  'tag-pad-x': '10px',
  'tag-font': '12px',
  'card-pad': ref('space-6'),
  'card-pad-sm': ref('space-4'),
  'card-radius': ref('radius-lg'),
  'card-gap': '16px',
  'modal-width': '480px',
  'modal-width-lg': '720px',
  'modal-radius': '16px',
  'sheet-width': '420px',
  'menu-min-width': '248px',
  'menu-pad': '6px',
  'menu-item-height': '36px',
  'tooltip-pad': '6px 10px',
  'tooltip-radius': '8px',
  'toast-width': '380px',
  'cell-pad-y': '12px',
  'cell-pad-x': '16px',
  'row-height': '48px',
  'row-height-dense': '36px',
  'th-font': '11px',
  'sidebar-width': '272px',
  'rail-width': '72px',
  'topbar-height': '64px',
  'nav-item-height': '36px',
  'tab-pad': '12px 14px',
  'icon-button': '40px',
  'switch-width': '44px',
  'switch-height': '26px',
  'check-size': '20px',
  'check-radius': '6px',
  'slider-track': '4px',
  'slider-thumb': '18px',
  avatar: '34px',
};

export const dsLayerDark = {
  'ai-grad-tint': 'linear-gradient(120deg, rgba(239,58,84,0.18), rgba(212,42,110,0.18))',
  'focus-ring': '0 0 0 3px rgba(34,184,205,.28)',
};

export const ds = {
  color: dsColor,
  colorDark: dsColorDark,
  primary: dsPrimary,
  monoDefault,
  alias: dsAlias,
  fontFamily: dsFontFamily,
  typeScale: dsTypeScale,
  space: dsSpace,
  radius: dsRadius,
  radiusAlias: dsRadiusAlias,
  shadow: dsShadow,
  blur: dsBlur,
  duration: dsDuration,
  semanticColor: dsSemanticColor,
  semanticColorDark: dsSemanticColorDark,
  layer: dsLayer,
  layerDark: dsLayerDark,
};

export default {
  color,
  rgbTriplets,
  fontFamily,
  fontSize,
  borderRadius,
  zIndex,
  spacing,
  keyframes,
  animation,
  ds,
};
