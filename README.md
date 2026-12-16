# @anqer/tokens

anqer's design tokens — colours, fonts and sizes — in one place, published
three ways from a single source file:

| File | For |
| --- | --- |
| `dist/tailwind.cjs` / `dist/tailwind.mjs` | a Tailwind CSS 3.4 preset |
| `dist/tokens.css` | CSS custom properties on `:root`, prefixed `--anqer-` |
| `dist/tokens.json` | everything else (`flat`, `nested`, `hex` and `ds` values) |
| `dist/hex.mjs` / `dist/hex.cjs` | colour values per scope, for code that reads a colour |

The source of truth is [`tokens.mjs`](tokens.mjs). `dist/` is generated from
it and committed, so the package installs without a build step.

## Install

Install a tagged version straight from GitHub:

```json
{
  "dependencies": {
    "@anqer/tokens": "github:ANQER-AI/anqer-tokens#v1.2.0"
  }
}
```

## Use

### Tailwind CSS 3.4 preset

ESM config (`tailwind.config.js` with `export default`, or `.mjs` / `.ts`):

```js
import anqer from '@anqer/tokens/tailwind';

export default {
  presets: [anqer],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
};
```

CommonJS config:

```js
module.exports = {
  presets: [require('@anqer/tokens/tailwind')],
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
};
```

The preset uses `theme.extend`, so Tailwind's default palette and type scale
stay available. It carries no `content`. Since 1.0.0 it carries one plugin,
which writes the custom properties of `tokens.css` into Tailwind's base layer,
and it safelists the class `anqer-ds` (see [Design system](#design-system-100)).
An app that uses the preset needs no `tokens.css` import.

```html
<button class="bg-brand hover:bg-brand-hover text-white">Start</button>
<p class="text-2xs text-ink-muted">Label</p>
```

### CSS custom properties

```css
@import '@anqer/tokens/tokens.css';

.badge {
  color: var(--anqer-color-brand);
  background: rgb(var(--anqer-color-brand-rgb) / 0.08);
  font-family: var(--anqer-font-sans);
}
```

### JSON

```js
import tokens from '@anqer/tokens/tokens.json' with { type: 'json' };

tokens.flat['color-brand']; // '#e41e06'
tokens.nested.color.accent.ink; // '#2f6f92'
```

## Design system (1.0.0)

> **1.0.1:** a new colour whose name is one of Tailwind's own palettes (`slate`) is
> an object with `DEFAULT`, so Tailwind's `slate-50…950` stay available. 1.0.0
> replaced the whole palette; use 1.0.1.

1.0.0 carries every value of the anqer Design System (Nick's artifact, AQM-4112),
light and dark. It is opt-in. **Bumping to 1.0.0 changes nothing you can see**:
`:root` keeps every 0.5.0 name with its 0.5.0 value, and `npm run check` proves
it against the 0.5.0 output kept in `test/`.

### Switching it on

| On `<html>` | Effect |
| --- | --- |
| `class="anqer-ds"` | every 0.5.0 name takes its design-system value; all new names exist |
| `data-anqer-surface="website"` | `primary` turns brand red (default inside the scope: teal) |
| `data-theme="dark"` | the dark values (tokens only: no app has a dark theme yet) |

Each app puts the class behind its own feature flag. The selectors are
`html.anqer-ds`, `html.anqer-ds[data-anqer-surface="website"]`,
`html.anqer-ds[data-theme="dark"]` and both attributes together.
`data-anqer-surface` is not `data-surface`, which `@anqer/ui`'s `<Card>`
already uses.

### How one class follows the scope

Preset colours read the custom properties:
`rgb(var(--anqer-color-brand-rgb, 228 30 6) / <alpha-value>)`. Every opaque
colour is published as channels (`--anqer-color-brand-rgb: 228 30 6`) as well as
hex, so opacity modifiers like `bg-brand/10` keep working. A colour that is
`rgba()` in some scope (the dark tints, glass, veils, `primary-tint`, and the
0.5.0 names that alias a tint) is written with `color-mix()` instead, which
also takes a modifier.

A name that exists in 0.5.0 carries its 0.5.0 value as the `var()` fallback, so
it renders as before even where the preset's plugin is dropped. A **new** name
(`bg-surface`, `text-slate`, `bg-danger-tint`, …) has no fallback and exists
only inside `html.anqer-ds`. Outside it the class renders nothing, exactly as an
unknown class did in 0.5.0. That matters: the CRM already writes `bg-surface`
and `bg-danger-tint`, which do nothing today.

### `brand` and `primary` (R11)

`brand` stays brand red (`#e11d3c` inside the scope). The action colour is the
semantic `primary` family: `primary`, `primary-hover`, `primary-ink`,
`primary-tint`, `on-primary`.

| Where | `primary` |
| --- | --- |
| outside the scope | today's brand, `#e41e06` (hover `#c91a05`) |
| `html.anqer-ds` (platform, tools) | teal `#1192a5` |
| `html.anqer-ds[data-anqer-surface="website"]` | brand red `#e11d3c` |

Because `primary` equals today's brand outside the scope, an app can rename its
action classes from `brand` to `primary` first, with no visible change, and then
switch the scope on. Inside the platform, red belongs to `danger`.

### New names

Colours: `brand-dark`, `brand-light`, `accent-strong`, `accent-tint`,
`accent-hover`, `cherry-light`, `cherry-tint`, `cherry-ink`, `neutral`,
`neutral-fill`, `ink-soft`, `ink-hover`, `ink-press`, `paper`, `paper-content`,
`surface`, `surface-inset`, `raised`, `mist`, `slate`, `border`,
`border-strong`, `grey-50` to `grey-900`, `danger-tint`, `danger-hover`,
`success`, `warning`, `orange`, `blue`, `purple` (each with `-tint` and `-ink`),
`ai-ink`, `sea-0` to `sea-3`, `glass-frosted`, `glass-edge`, `veil-navy`,
`veil-paper`, and the `primary` family.

`surface-inset` is the artifact's `--inset`. It is renamed because a colour
named `inset` would turn Tailwind's own `ring-inset` into a ring colour.
`paper-content` is the page of a document, a slide or a file preview; it stays
white in dark.

Other values, as custom properties inside the scope: `--anqer-space-1` to
`--anqer-space-24`, `--anqer-radius-sm|md|lg|xl|pill`, `--anqer-shadow-*`,
`--anqer-blur-clear|frosted|panel`, `--anqer-duration-ui|enter|scroll|ambient`,
`--anqer-font-mono`, and for each type style `--anqer-text-<style>-size`,
`-line-height`, `-letter-spacing`, `-weight` and `-family`. In Tailwind:
`text-number-xl`, `text-display-xl|l|m`, `text-title`, `text-lead`,
`text-body`, `text-small`, `text-eyebrow`, `text-label`, `text-button`,
`text-table-head`, `text-caption`, `text-code`, `text-code-inline`, `text-kbd`
(size, line height, tracking and weight); `shadow-card|lift|pop|glass|brand|btn|btn-brand|btn-ink|btn-accent|press`;
`backdrop-blur-clear|frosted|panel`; `duration-ui|enter|scroll|ambient`.
Tailwind's own `rounded-*`, `shadow-xs`, `shadow-sm` and spacing scale are not
touched.

Fonts inside the scope: `font-display` Manrope, `font-body` Fira Sans,
`font-mono` JetBrains Mono. Outside it `font-mono` is Tailwind's own mono stack,
as before. `rounded-button` becomes `radius-md` (14 px).

### Deprecated names (R4)

Inside the scope each 0.5.0 colour takes the value of a design-system colour,
in light and dark. The names keep working; new code uses the right-hand name.

| 0.5.0 name | Takes the value of |
| --- | --- |
| `navy` | `neutral-fill` |
| `navy-ink` | `ink` |
| `navy-hover` | `ink-hover` |
| `brand` | `brand` |
| `brand-hover` | `brand-hover` |
| `accent` | `accent` |
| `accent-ink` | `accent-ink` |
| `spark` | `warning` |
| `canvas` | `paper` |
| `th-bg` | `grey-50` |
| `line` | `border` |
| `row-hover` | `grey-100` |
| `muted` | `slate` |
| `surface-2` | `mist` |
| `info` | `blue` |
| `info-hover` | `blue-ink` |
| `ok` | `success` |
| `ok-ink` | `success-ink` |
| `warn` | `warning` |
| `warn-ink` | `warning-ink` |
| `danger` | `danger` |
| `danger-ink` | `danger-ink` |
| `fit-yes` | `success` |
| `fit-yes-ink` | `success-ink` |
| `fit-yes-ink-strong` | `success-ink` |
| `fit-yes-on-navy` | `success-tint` |
| `fit-no` | `danger` |
| `fit-no-ink` | `danger-ink` |
| `fit-no-ink-strong` | `danger-ink` |
| `fit-no-on-navy` | `danger-tint` |
| `setup-done` | `success` |
| `setup-done-ink` | `success-ink` |
| `setup-next` | `accent-strong` |
| `setup-next-line` | `accent` |
| `setup-next-bg` | `accent-tint` |
| `setup-next-ink` | `accent-ink` |
| `setup-open` | `grey-300` |
| `setup-short` | `warning` |
| `setup-short-line` | `warning` |
| `setup-short-ink` | `warning-ink` |
| `setup-short-bg` | `warning-tint` |
| `brand-mark` | `brand` |
| `cherry` | `cherry` |
| `action` | `accent` |
| `action-ink` | `accent-ink` |
| `surface-chrome` | `surface` |
| `surface-wash` | `paper` |
| `surface-well` | `surface-inset` |
| `rule-strong` | `border-strong` |
| `rule-hairline` | `border` |
| `rule-soft` | `border` |
| `rule-hairline-soft` | `grey-200` |
| `ink` | `ink` |
| `ink-chrome` | `ink` |
| `ink-body` | `ink-soft` |
| `ink-muted` | `slate` |
| `ink-secondary` | `slate` |
| `ink-faint` | `grey-400` |
| `ink-dim` | `grey-400` |
| `ink-fainter` | `grey-400` |
| `ink-dimmer` | `grey-300` |
| `ok-strong` | `success` |
| `quantity-0` | its 0.5.0 value (no counterpart) |
| `quantity-1` | its 0.5.0 value (no counterpart) |
| `quantity-2` | its 0.5.0 value (no counterpart) |
| `quantity-3` | its 0.5.0 value (no counterpart) |

### Dark (R12)

Values from the artifact's dark theme and its "Backgrounds and whites" table:
page `#0a111a`, surface `#131b27`, inset `#17212f`, hover `#1d2735`, raised
`#192434`, line `#283342`, navy fill `#1b3358`, ink `#e6edf6`. Functional tints
turn deep (`rgba()` at 15 to 16 %), their inks light.

The artifact gives no dark value for these, so they keep their light value:
`sea-0` to `sea-3` and `veil-navy` (dark by nature), `shadow-brand`,
`shadow-btn-brand`, `shadow-btn-accent`. The website `primary-tint` in dark is
derived (`rgba(239,58,84,0.15)`, the pattern of the other dark tints) and is an
open question for Nick. The artifact's CSS also has `--inset: #080e17` in dark
and `#eef2f6` in light; `surface-inset` follows the table (`#17212f`,
`#f8fafc`), and 1.1.0 adds the CSS values as `--anqer-color-inset`.

### Reading a colour value

Since 1.0.0 the preset's colours are `rgb(var(...) / <alpha-value>)` strings,
not hex. Code that reads them as values switches to the hex export:

```js
import hex from '@anqer/tokens/hex';
hex.default.muted;      // '#8b93a1', the :root (0.5.0) value
hex.ds.accent.ink;      // '#0b6f7d', inside html.anqer-ds
hex.dsDark.surface.DEFAULT; // '#131b27'
```

`tokens.json` carries the same under `hex`, and `nested` stays the 0.5.0 tree.

### Upgrade notes per consumer

| Consumer | How it reads the package | What to do on the bump |
| --- | --- | --- |
| `@anqer/ui` | re-exports the preset as `{ theme: { extend: { ...tokens.theme.extend } } }`; `src/tokens.ts` reads `tokens.json` `nested.color` | Pass the preset on whole (`presets: [tokens]`) or copy `plugins` and `safelist` too, or the scope blocks never reach the apps (the 0.5.0 values still render through the fallbacks). Its tests that read preset colours as hex (`fit`, `tone`, `action-alias`, `List`) move to `@anqer/tokens/hex`. `nested.color` is unchanged. |
| anqer-frontend | preset through `@anqer/ui`; `tailwind.config.ts` reads `muted`, `accent.ink` and `danger` from the preset; `palette-contrast.test.ts` reads `tokens.json` `nested.color` | The config readers get `rgb(var(...))` strings. They still work as Tailwind colours, including inside `var(--c-text-muted, ...)`, but any use as a plain CSS value or in a contrast computation must read `@anqer/tokens/hex` `default`. The contrast test needs no change. |
| anqer-crm | preset through `@anqer/ui`; defines its own `accent-tint` | Its own `accent-tint` overrides the preset's, also inside the scope. `bg-surface` and `bg-danger-tint` start to render only inside the scope. |
| anqer-slides | preset through `@anqer/ui`; `globals.css` uses `theme(colors.brand)` and the like | `theme()` still resolves (to `rgb(var(...) / 1)`). No dark theme on main yet. |
| website | imports `tokens.css` and uses the preset | No change needed; both carry the same blocks. Turn on `data-anqer-surface="website"` with the scope. |

## 1.1.0: the semantic and component layer

1.1.0 adds every custom property of the artifact's stylesheet that 1.0.1 lacked:
the semantic colours (`text`, `bg-*`, `action-*`, `state-*`), the ranking
score's five bands, the AI gradient, strokes, icon and avatar sizes, weights,
leading, tracking, easing, layers, opacities, focus rings, breakpoints and the
component sizes (`btn-*`, `field-*`, `card-*`, …). Like 1.0.0 it lives **inside
`html.anqer-ds` only**: `:root` is unchanged and bumping changes nothing you can
see.

`npm run check` proves it against `test/artifact-anqer.css`, a verbatim copy of
the artifact's `:root` and `[data-theme=dark]` blocks (artifact version
1797337858-76ad, `css/anqer.css`, sha256 `e52bab837639…`). Every property there
must have a token under the name below, in light and in dark, with the same
value once every `var()` on both sides is resolved.

### Naming

The artifact's `--x` is `--anqer-color-x` when it is a colour and `--anqer-x`
otherwise. Where the artifact's value is another variable, ours is a `var()` of
our token, so it follows the scope (`--anqer-color-text` is
`var(--anqer-color-ink)`, the light ink or the dark one).

| The artifact | Ours | Tailwind utility |
| --- | --- | --- |
| `--on`, `--on-tint`, `--on-ink` | `--anqer-color-on`, `-on-tint`, `-on-ink` | none |
| `--fit-1` … `--fit-5` | `--anqer-color-fit-1` … `-fit-5` | `text-fit-5`, `bg-fit-1`, … |
| `--ai-grad`, `--ai-grad-tint` | `--anqer-ai-grad`, `--anqer-ai-grad-tint` | `bg-ai-grad`, `bg-ai-grad-tint` |
| the end stop of `--ai-grad`, `#9b1458` | `--anqer-color-ai-grad-end` | `text-ai-grad-end`, … |
| `--inset` | `--anqer-color-inset` | none (see below) |
| `--text`, `--text-muted`, `--text-subtle`, `--text-on-fill`, `--text-link` | `--anqer-color-text`, `-text-muted`, … | none |
| `--bg-page`, `--bg-surface`, `--bg-inset`, `--bg-hover`, `--bg-raised`, `--bg-selected`, `--bg-navy` | `--anqer-color-bg-page`, … | none |
| `--line` | `--anqer-color-line` (the 0.5.0 name, already `border` in the scope) | `border-line` |
| `--line-strong`, `--line-focus` | `--anqer-color-line-strong`, `-line-focus` | none |
| `--action-*` (10 names) | `--anqer-color-action-*` | none |
| `--state-*` (8 names) | `--anqer-color-state-*` | none |
| `--primary-fill`, `--primary-hover`, `--primary-press` (dark) | `--anqer-color-primary-fill`, `-primary-fill-hover`, `-primary-fill-press` | none |
| `--danger-fill` (dark) | `--anqer-color-danger-fill` | `bg-danger-fill` |
| `--tertiary-*`, `--petrol-*` (fill, hover, press, ink; dark) | `--anqer-color-tertiary-*`, `--anqer-color-petrol-*` | `bg-tertiary-fill`, `text-petrol-ink`, … |
| `--icon-teal`, `--deco`, `--nudge-navy`, `--dept-navy`, `--link-teal`, `--link-line`, `--notify-tint`, `--notify-ink` (dark) | `--anqer-color-<same>` | `text-icon-teal`, `bg-notify-tint`, … |
| `--space-0-5`, `-5`, `-10`, `-16`, `-20` | `--anqer-space-0-5`, … | none |
| `--radius-xs`, `--radius-2xs` | `--anqer-radius-xs`, `-2xs` | none |
| `--duration-fast`, `--duration-slow` | `--anqer-duration-fast`, `-slow` | `duration-fast`, `duration-slow` |
| `--focus-ring`, `--focus-ring-danger` | `--anqer-focus-ring`, `-focus-ring-danger` | `shadow-focus-ring`, `shadow-focus-ring-danger` |
| `--stroke-*`, `--icon-xs` … `-xl`, `--avatar`, `--avatar-*`, `--hit-min` | `--anqer-<same>` | none |
| `--weight-*`, `--leading-*`, `--tracking-*`, `--ease-*` | `--anqer-<same>` | none |
| `--z-*`, `--opacity-*`, `--bp-*` | `--anqer-<same>` | none |
| `--btn-*`, `--field-*`, `--chip-*`, `--tag-*`, `--card-*`, `--modal-*`, `--sheet-width`, `--menu-*`, `--tooltip-*`, `--toast-width`, `--cell-pad-*`, `--row-height*`, `--th-font`, `--sidebar-width`, `--rail-width`, `--topbar-height`, `--nav-item-height`, `--tab-pad`, `--icon-button`, `--switch-*`, `--check-*`, `--slider-*` | `--anqer-<same>` | none |

Renamed against the rule: only the artifact's `--primary-hover` and
`--primary-press`, which are `--anqer-color-primary-fill-hover` and
`-primary-fill-press`, because our `primary-hover` and `primary-press` already
exist. The artifact's teal button fill and our `primary` family are different
things:

- `--anqer-color-primary-fill*` and `--anqer-color-action-primary*` are the
  artifact's values, teal on every surface, the website included. The
  website's red call to action is `--anqer-color-action-cta`.
- Our `primary` family (`bg-primary`, `primary-hover`, `primary-press`, …)
  follows R11: teal in the platform, brand red inside
  `data-anqer-surface="website"`. `@anqer/ui`'s brand primary reads it.
  1.1.0 adds `primary-press` to it (platform `#0b6f7d`, dark `#0f7686`, the
  artifact's press values). The artifact has no website press colour:
  `primary-press` there is `brand-dark` (`#b3123a`, dark `#c41a43`), an open
  question for Nick.

Light values for the names the artifact sets only in dark (`tertiary-*`,
`petrol-*`, `icon-teal`, `deco`, …) are the fallbacks its components write,
for example `var(--link-teal, #0e7f90)`.

`--anqer-color-inset` is the artifact's CSS value (`#eef2f6`, dark `#080e17`).
`surface-inset` keeps following the "Backgrounds and whites" table
(`#f8fafc`, dark `#17212f`), as in 1.0.0.

The z-index layers are custom properties only. `--anqer-z-modal` is 90, the
same as the 0.5.0 `z-modal` utility; the other 0.5.0 layers (`z-bar`,
`z-rail`, `z-drawer`, `z-viewer`) are unchanged.

### 1.2.0: `cta-fill`, a red that carries white text

Our addition, not a property of the artifact's token blocks, so the parity check
does not cover it. `npm run check` proves its values and its contrast instead.

| Token | Light and dark | White text on it |
| --- | --- | --- |
| `--anqer-color-cta-fill` | `#e11d3c` | 4.7 : 1 |
| `--anqer-color-cta-fill-hover` | `#cf1a42` | 5.4 : 1 |
| `--anqer-color-cta-fill-press` | `#b3123a` | 6.9 : 1 |

`brand`, and with it `action-cta` and the website's `primary`, turn lighter in dark
(`#ef3a54`): right for red words on a dark ground, too light under white text
(3.9 : 1). The artifact's website stylesheet (`css/site.css`) therefore writes
`#e11d3c` by hand for dark buttons. Use `cta-fill` for an area with white text
and `brand` for red text.

The artifact's dark button does not react to hover or press, because that rule
wins over the others; ours takes the light values there. The tokens exist inside
`html.anqer-ds` on every surface, as custom properties only.

### Why so few utilities

A preset key may not replace or change the meaning of a Tailwind core key
(`z-50`, `opacity-40`, `rounded-lg`, `ease-out`, `leading-tight`,
`font-bold`, the spacing numbers, the breakpoints). `npm run check` fails on
any such key in any theme section the preset extends, against the list in
`scripts/tailwind-palettes.mjs`. `font-sans` (0.5.0) and `font-mono` (1.0.0)
are the two listed, deliberate exceptions. Names that would read badly as
utilities (`text-text`, `bg-bg-page`) stay custom properties:
`bg-[var(--anqer-color-bg-page)]` reaches them.

## Tokens (0.5.0 names, the default set)

Every colour is a Tailwind colour (`bg-<name>`, `text-<name>`, `border-<name>`,
…) and a custom property `--anqer-color-<name>`. A nested `DEFAULT` drops its
own name, as in Tailwind: `ok.DEFAULT` is `ok`, `ok.ink` is `ok-ink`.

### Colour — core

| Name | Value | Use |
| --- | --- | --- |
| `navy` | `#09101b` | dark chrome only (sidebars, login background) |
| `navy-ink` | `#1e2a3a` | content navy: body text, primary buttons, tabs |
| `navy-hover` | `#2a3a4d` | hover on `navy-ink` |
| `brand` | `#e41e06` | brand red |
| `brand-hover` | `#c91a05` | hover on `brand` |
| `brand-mark` | `#ed3500` | logo orange — the logo only, never UI |
| `cherry` | `#9b1b3b` | deep red that accompanies `brand`; a complementary accent, not an error colour |
| `accent` | `#3d8eb9` | **deprecated name**, see below |
| `accent-ink` | `#2f6f92` | **deprecated name**, see below |
| `action` | `#3d8eb9` | links, focus rings, selected and informational states |
| `action-ink` | `#2f6f92` | readable text on an `action` tint |
| `info` | `#2563EB` | solid-blue secondary button |
| `info-hover` | `#1d4ed8` | hover on `info` |
| `spark` | `#f59e0b` | AI mark on dark surfaces |

> **`accent` is the app's BLUE.** In the app `accent` has always been the
> interactive blue; on the website the same word has meant the brand red. To
> end the ambiguity, `action` is the clear name for this blue and `accent` is
> **deprecated**. It stays in the preset, with an unchanged value, so every
> existing `*-accent` class keeps working; it will be removed in a future major
> version. Use `action` in new code.

### Colour — surfaces, rules and ink

| Name | Value | Use |
| --- | --- | --- |
| `canvas` | `#f9fafb` | page background |
| `surface-chrome` | `#ffffff` | cards |
| `surface-wash` | `#f4f6f9` | the wash a card sits on |
| `surface-well` | `#f1f3f7` | wells, tracks, flat hover |
| `surface-2` | `#f2f3f0` | outline-button hover |
| `th-bg` | `#f6f7f9` | table header |
| `row-hover` | `#fbfcfd` | table row hover |
| `line` | `#ebedf0` | table hairline |
| `rule-strong` | `#c9d0d9` | strong border |
| `rule-hairline` | `#e4e7ec` | card border |
| `rule-soft` | `#e2e6eb` | soft border |
| `rule-hairline-soft` | `#ebedf0` | divider inside a card (same as `line`) |
| `ink` | `#09101b` | headings and figures (same as `navy`) |
| `ink-chrome` | `#1e2a3a` | everyday text, control navy (same as `navy-ink`) |
| `ink-body` | `#39424f` | body copy |
| `ink-muted` | `#5b6673` | muted text |
| `ink-secondary` | `#6e6e73` | secondary text: captions, meta lines |
| `ink-faint` | `#8b93a1` | faint text (same as `muted`) |
| `ink-dim` | `#8a939f` | dim text |
| `ink-fainter` | `#9aa3ae` | fainter text |
| `ink-dimmer` | `#b3b8c0` | faintest text |
| `muted` | `#8b93a1` | table headers, secondary labels |

### Colour — status

`DEFAULT` tints a chip's background and border; `-ink` is the readable (WCAG
AA) text colour on that tint.

| Name | Value |
| --- | --- |
| `ok` / `ok-ink` | `#22c55e` / `#166534` |
| `ok-strong` | `#16a34a` (solid status green for glyphs and icons) |
| `warn` / `warn-ink` | `#eab308` / `#854d0e` |
| `danger` / `danger-ink` | `#ef4444` / `#991b1b` |
| `fit-yes` / `fit-yes-ink` | `#22c55e` / `#166534` |
| `fit-yes-ink-strong` / `fit-yes-on-navy` | `#14532d` / `#bbf7d0` |
| `fit-no` / `fit-no-ink` | `#ef4444` / `#991b1b` |
| `fit-no-ink-strong` / `fit-no-on-navy` | `#7f1d1d` / `#fecaca` |
| `setup-done` / `setup-done-ink` | `#16a34a` / `#15803d` |
| `setup-next` / `setup-next-ink` | `#1f6f9c` / `#55748a` |
| `setup-next-line` / `setup-next-bg` | `#6cb6e4` / `#f2f8fd` |
| `setup-open` | `#c3c8d0` |
| `setup-short` / `setup-short-ink` | `#b4761a` / `#8a5a08` |
| `setup-short-line` / `setup-short-bg` | `#e0a92b` / `#fffbeb` |

### Colour — data

`quantity` is a sequential scale for data: how much, from little (`0`) to
much (`3`), light to dark. Use it for choropleth maps, their legends and any
other display where more reads as darker; interpolate between the stops for
values in between. It is one hue, so it reads by lightness alone and stays
legible for colour-blind readers. It is not a status colour, and a status
green is not borrowed for data.

| Name | Value |
| --- | --- |
| `quantity-0` | `#f0fdf4` |
| `quantity-1` | `#86efac` |
| `quantity-2` | `#16a34a` (same value as `ok-strong`) |
| `quantity-3` | `#14532d` (same value as `fit-yes-ink-strong`) |

In code, read the values from `tokens.json`:
`tokens.nested.color.quantity['0']`.

### RGB triplets (CSS only)

For alpha: `rgb(var(--anqer-color-brand-rgb) / 0.08)`. Since 1.0.0 every
opaque colour has its `-rgb` triplet; the two below were the only ones before.

| Property | Value |
| --- | --- |
| `--anqer-color-brand-rgb` | `228 30 6` |
| `--anqer-color-ink-rgb` | `9 16 27` |

### Typography

| Tailwind | CSS | Value |
| --- | --- | --- |
| `font-sans` | `--anqer-font-sans` | Helvetica Neue, Helvetica, Arial |
| `font-body` | `--anqer-font-body` | Fira Sans, then the `sans` stack |
| `font-display` | `--anqer-font-display` | Inter, then the `sans` stack |
| `text-2xs` | `--anqer-font-size-2xs` | `0.6875rem` (11 px) |
| `text-2xs` | `--anqer-line-height-2xs` | `1.45` |

The full `font-sans` stack is
`"Helvetica Neue", Helvetica, Arial, sans-serif`.

`body` (text) and `display` (headlines) are the fonts decided on AQM-2979. The
package carries the names only; each surface loads the font files itself.

The rest of the type scale is Tailwind's default (`text-xs` 12 px, `text-sm`
14 px, `text-base` 16 px, …).

### Shape

| Tailwind | CSS | Value |
| --- | --- | --- |
| `rounded-button` | `--anqer-radius-button` | `0.5rem` (8 px) |

A button's corner radius, the same on the website and in the app (AQM-2979).
Heights and padding stay each surface's own.

### Layout

| Tailwind | CSS | Value |
| --- | --- | --- |
| `z-bar` | `--anqer-z-bar` | `60` |
| `z-rail` | `--anqer-z-rail` | `70` |
| `z-drawer` | `--anqer-z-drawer` | `80` |
| `z-modal` | `--anqer-z-modal` | `90` |
| `z-viewer` | `--anqer-z-viewer` | `100` |
| `pt-safe-t` | `--anqer-spacing-safe-t` | `env(safe-area-inset-top)` |

`safe-b`, `safe-l` and `safe-r` follow the same pattern for bottom, left and
right.

### Motion (Tailwind only)

| Tailwind | Value |
| --- | --- |
| `animate-setup-pop` | `setup-pop 0.35s ease` |
| `animate-notice-me` | `notice-me 0.9s ease-in-out 2` |

The keyframes are in the preset and in `tokens.json`; a custom property cannot
carry `@keyframes`, so they are not in `tokens.css`.

## How to change a value

1. Edit [`tokens.mjs`](tokens.mjs). If the new value equals another token,
   reference that token's constant instead of writing the hex twice.
2. `npm run build` — regenerates `dist/`.
3. Commit `tokens.mjs` and `dist/` together. CI rebuilds `dist/` and fails when
   it differs from what is committed (`npm run check` runs the same locally).
4. Bump `version` in `package.json`, rebuild, commit, then tag:
   `git tag v0.2.0 && git push --tags`.
5. Consumers move to the new tag in their `package.json`.

## Testing

`npm run check` and the CI job `dist-is-current` run two steps:

1. Rebuild `dist/` from `tokens.mjs` and fail when the committed `dist/`
   differs.
2. `node scripts/check.mjs` reads the generated files as consumers do and fails
   when a 0.5.0 value changed (against `test/baseline-0.5.0.*`, in `tokens.css`,
   `tokens.json` and the preset's fallbacks), when `tokens.css`, `tokens.json`,
   `hex` and the preset's plugin disagree on any value, or when the preset
   names a custom property that is defined nowhere. Since 1.1.0 it also fails
   when a preset key replaces a Tailwind core key, and when a property of the
   artifact (`test/artifact-anqer.css`) has no token or a different value.

The baseline files are the 0.5.0 `dist/` output. They never change: a 1.x
release that changes a default value is a breaking change.

Which tests run where (AQM-4074):

- **Check locally first.** Run `npm run check` before every push. CI confirms,
  it is not the test environment. One push per CI result: never push into a run
  that is still in progress.
- **Every pull request runs everything.** In the larger anqer repos a pull
  request runs only the affected tests, chosen by a tool and never by an agent's
  judgement, and the full suite runs once before the merge and every night.
  Here there is nothing to select from, so selection would cost more than it
  saves. Revisit if the checks ever grow past about 20 job-hours a week.
- **When tests are added**, for example that each token reaches all three
  outputs with the same value, they test the generated files as consumers read
  them, not a mock of the build. Add the step to `check.yml` and to
  `npm run check`.
- Human developers already work this way, carefully and fast. This section
  makes it explicit for agents.

## Versioning

[Semantic versioning](https://semver.org/), applied to tokens:

| Change | Version |
| --- | --- |
| a token's **value** changes | minor (`0.1.0` → `0.2.0`) |
| a token is **added** | minor |
| a token is **renamed or removed** | major (`0.x` → `1.0.0`) |
| docs, build, CI only — `dist/` unchanged | patch |

A value change is visible on every consumer that moves to the new tag, so read
the release notes before bumping.

1.0.0 is major because the preset's colour values changed form (hex to
`rgb(var(...))`), which breaks code that reads them as hex. What renders does
not change.

## Licence

Proprietary — see [LICENSE](LICENSE). This repository is public to read; no
licence to reuse it is granted.
