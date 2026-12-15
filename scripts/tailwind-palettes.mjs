// Tailwind 3.4's own colour palettes. A preset colour with one of these names
// that is a plain string REPLACES the whole palette when Tailwind merges the
// preset (`slate` wiped out every `bg-slate-50`, AQM-4123). As an object with
// DEFAULT it merges instead. Used by build.mjs and check.mjs.
export const TAILWIND_PALETTES = [
  'slate', 'gray', 'zinc', 'neutral', 'stone', 'red', 'orange', 'amber', 'yellow', 'lime',
  'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia',
  'pink', 'rose',
];

// Tailwind 3.4's own keys for every theme section the preset extends. A preset
// key with one of these names replaces or changes a core utility (`z-50`,
// `rounded-lg`, `ease-out`), so check.mjs fails on it. A section the preset
// starts to extend must be listed here first. Colours: the palettes above plus
// these.
export const TAILWIND_CORE = {
  colors: [...TAILWIND_PALETTES, 'inherit', 'current', 'transparent', 'black', 'white'],
  fontFamily: ['sans', 'serif', 'mono'],
  fontSize: ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', '8xl', '9xl'],
  borderRadius: ['none', 'sm', 'DEFAULT', 'md', 'lg', 'xl', '2xl', '3xl', 'full'],
  boxShadow: ['sm', 'DEFAULT', 'md', 'lg', 'xl', '2xl', 'inner', 'none'],
  backdropBlur: ['0', 'none', 'sm', 'DEFAULT', 'md', 'lg', 'xl', '2xl', '3xl'],
  backgroundImage: [
    'none', 'gradient-to-t', 'gradient-to-tr', 'gradient-to-r', 'gradient-to-br',
    'gradient-to-b', 'gradient-to-bl', 'gradient-to-l', 'gradient-to-tl',
  ],
  transitionDuration: ['0', '75', '100', '150', '200', '300', '500', '700', '1000', 'DEFAULT'],
  keyframes: ['spin', 'ping', 'pulse', 'bounce'],
  animation: ['none', 'spin', 'ping', 'pulse', 'bounce'],
  spacing: [
    'px', '0', '0.5', '1', '1.5', '2', '2.5', '3', '3.5', '4', '5', '6', '7', '8', '9', '10', '11', '12',
    '14', '16', '20', '24', '28', '32', '36', '40', '44', '48', '52', '56', '60', '64', '72', '80', '96',
  ],
  zIndex: ['0', '10', '20', '30', '40', '50', 'auto'],
};

// Core keys the preset deliberately redefines, with the reason. Nothing else.
export const CORE_OVERRIDES = {
  // 0.5.0: `font-sans` is anqer's Helvetica stack.
  'fontFamily.sans': 'the 0.5.0 sans stack',
  // 1.0.0: Tailwind's own mono stack outside the scope, JetBrains Mono inside.
  'fontFamily.mono': 'mono stays mono; the scope picks the face',
};
