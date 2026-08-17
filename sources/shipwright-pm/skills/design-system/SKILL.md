---
name: design-system
description: Create, extend, or audit the project's design system. Ensures consistent UI via tokens and shared components.
disable-model-invocation: false
argument-hint: [init | audit | add-component <n> | tokens]
---

## Actions

### `init` — Create design system foundation

1. Detect the CSS/styling approach (Tailwind, CSS Modules, styled-components,
   etc.) from the project config.
2. Create a tokens file appropriate to the approach:
   - Tailwind: extend `tailwind.config.js` with custom theme values.
   - CSS Modules/vanilla: create `tokens.css` with CSS custom properties.
   - Styled-components/Emotion: create `theme.ts` with a theme object.
3. Tokens MUST include:
   - Colors: primary, secondary, accent, neutral scale, semantic
     (success, warning, error, info).
   - Typography: font families, size scale (xs through 3xl), weight scale,
     line heights.
   - Spacing: 4px base unit, steps: 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10,
     12, 16, 20, 24.
   - Border radii: none, sm, md, lg, full.
   - Shadows: sm, md, lg.
   - Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px).
   - Z-index: base, dropdown, sticky, modal, toast.
   - Transitions: fast (150ms), normal (300ms), slow (500ms).
4. Create `components/` directory with an index/barrel file.
5. Implement initial critical components for MVP: Button, Input, FormField,
   Card, and a Layout container.
6. Each component: types file + component file + basic test + export.
7. Update `.shipwright/state.md` Design System section.
8. Create tasks for remaining components needed for MVP.

### `audit` — Scan for design system violations

1. Scan all UI files (*.tsx, *.jsx, *.vue, *.svelte, *.css, *.scss).
2. Detect:
   - Hardcoded hex/rgb/hsl colors (outside token files).
   - Hardcoded px spacing values (more than 5 per file).
   - Hardcoded font-size values.
   - Inline styles that should use tokens.
   - Components that duplicate existing library components.
3. Output a violation report grouped by file.
4. Create remediation tasks in `.shipwright/state.md` for critical violations.

### `add-component <n>` — Add a component to the library

1. Create component file using established patterns and tokens.
2. Add TypeScript types/props interface (if TS project).
3. Add basic unit test.
4. Export from component index.
5. Update component counts in state.md Design System section.

### `tokens` — Print current token values

1. Read the tokens file.
2. Output a formatted summary of all token categories and values.

Action: $ARGUMENTS
