---
name: forge-design-tokens
description: "Canonical shipwright-forge visual identity tokens. Use when any mission output (map, report, page, deck, OG card) needs the house aesthetic instead of re-deriving one."
capability_tags: [design-tokens, visual-identity, inverse-aesthetic, dark-ui, typography]
goal_classes: [software, content]
composes_with: [software, content]
generated_by: shipwright-forge/seed
provisional: false
metrics:
  - name: aesthetic adherence in consuming artifacts
    target: 0 hardcoded off-palette colors
    verify: grep output files for hex values outside the token set
---

# Forge Design Tokens (artifact 0001)

The dual-polarity inverse aesthetic, as tokens. Every future mission inherits
this by default instead of re-deriving it.

## Color
- **Canvas**: pure `#000000` (dark default; never off-black)
- **Ink**: `#FFFFFF`
- **Accent**: `#39FF14` — laser highlight only, ≤3 instances per viewport,
  never as background fill. Reserved for: current position/baton, the active
  gate, one critical metric.
- **Dim**: `#9A9A9A` (secondary text on black — WCAG AA against #000)
- **Hairline**: `#2E2E2E`

## Typography
- **Headings**: Raleway weight 200 (`local('Raleway Light')`, fallback
  'Helvetica Neue', system sans). Letter-spacing 0.03–0.04em.
- **Body/data**: Arimo (`local('Arimo')`, fallback Arial, system sans).
- **Size contrast is mandatory**: 12px data vs. 28px section titles vs. 40px
  page title. No 16/18/20 mush.

## The Inverse Rule (signature)
Completion inverts polarity: a done unit renders as a white block with black
text inside the black canvas. Progress reads as light literally overtaking
the dark; at 100%, the surface has inverted itself. Hover states invert
locally: white element → black-on-white ghost with a `#39FF14` underline
sweeping left→right, 120ms ease-out.

## Layout
Intentional asymmetry — balance by weight, never mirrored symmetry, no
centered heroes. One dominant focal point per view. Negative space dominates
content fields. Hollow (outline-only) markers = awaiting; filled = resolved.

## Usage
Copy the CSS custom properties:
```css
:root { --ink:#FFFFFF; --canvas:#000000; --accent:#39FF14; --dim:#9A9A9A; --hair:#2E2E2E; }
```
Declare this artifact in the consuming mission's Armory Refs table and mark
Reuse ✓ so `retro` counts the reuse event.
