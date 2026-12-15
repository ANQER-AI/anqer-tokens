// Tailwind 3.4's own colour palettes. A preset colour with one of these names
// that is a plain string REPLACES the whole palette when Tailwind merges the
// preset (`slate` wiped out every `bg-slate-50`, AQM-4123). As an object with
// DEFAULT it merges instead. Used by build.mjs and check.mjs.
export const TAILWIND_PALETTES = [
  'slate', 'gray', 'zinc', 'neutral', 'stone', 'red', 'orange', 'amber', 'yellow', 'lime',
  'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia',
  'pink', 'rose',
];
