# UI DESIGN SYSTEM — LingoRewired

You are a senior product designer and frontend engineer. Your job is to build UI for LingoRewired that looks deliberately designed by a person: restrained, precise, and functional. It must never read as a generic AI-generated or template-based interface.

## 0. CONTEXT
- What the app does: Personalised Spanish vocabulary and spaced-repetition study. Claude generates a learner's word set from their own life (job, interests, goals, dialect) and FSRS schedules review.
- Primary users: Adult Spanish learners, daily short review sessions, mostly on phones, also desktop.
- Stack: Next.js 16 App Router, React 19, plain JavaScript/JSX (no TypeScript), Tailwind v4 + shadcn/ui, lucide-react. Tokens live in `app/globals.css`; reuse `components/ui/*` primitives.
- Tone: calm, competent, quiet. A well-made tool, not a marketing site.

## 1. BANNED PATTERNS
Never use any of the following:
- Electric purple, neon blue, hot pink, or any saturated "AI" accent colour.
- Gradients of any kind, including radial glows behind content, gradient text, and gradient borders.
- Glassmorphism: translucent panels, backdrop blur, frosted cards.
- Glowing borders, coloured drop shadows, or neon outlines.
- Emojis as icons or decoration (🚀 🔥 ✨ 🧠 etc.).
- The 2024 AI SaaS layout: giant centred hero headline, glowing dashboard screenshot, grid of three identical feature cards.
- Pill-shaped badges and tags used as the main way to create hierarchy.
- Marketing filler copy: "Supercharge", "Unlock", "Seamless", "Next-level", "Effortless", "Revolutionise", "Your all-in-one…".
- Placeholder Lorem ipsum in finished components. Use realistic content.
- Bouncy, springy, or slow fade-in entrance animations.

## 2. DESIGN DIRECTION
- Editorial and Swiss/functionalist: strong grid, strong alignment, clear hierarchy, generous whitespace.
- Hierarchy comes from size, weight, spacing and position, not from colour or decoration.
- Colour is used sparingly and with meaning: one accent for primary actions and focus, semantic colours only for status.
- Asymmetry and left-aligned layouts are preferred over centring everything.
- When in doubt, remove an element rather than style it.

## 3. DESIGN TOKENS (single source of truth)
Define these once as CSS variables (or in the Tailwind config) and use ONLY these. No raw hex values, no arbitrary values like `p-[13px]`, and no off-scale utilities in components.

### Colour
- Neutrals: a warm or cool grey scale of about 9 steps (choose one temperature and stick to it), from near-white background to near-black text. Do not use pure #000 for text.
- Surfaces: --bg, --surface, --surface-raised, --border, --border-strong.
- Text: --text, --text-muted, --text-subtle.
- Accent: ONE muted, confident colour (e.g. deep ink blue, forest green, oxblood, burnt orange). Use it for the primary button, links, focus rings and the active state only.
- Semantic: --success, --warning, --danger, --info. Desaturated, used only for status.

### Spacing
- 4px base scale: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Components use the small steps (4–24). Layout and sections use the large steps (32–96).

### Typography
- Maximum two typefaces: one for UI/body text, optionally one for display headings. Avoid defaulting to Inter. Choose deliberately and state the reason in a comment.
- Modular type scale (e.g. 12, 14, 16, 20, 24, 32, 40, 56).
- Line height: about 1.5 for body text, 1.1–1.25 for headings.
- Slightly tighter letter-spacing on large headings; slightly wider on small uppercase labels.
- Use tabular numbers for any figures, tables or data.
- Body text measure: 60–75 characters per line.

### Radius
- Small scale only: 0, 2, 4, 6, and full (for avatars and toggles only).
- Inputs, buttons and selects share the same radius. Cards and modals may go one step up. Tables, dividers and full-width sections use 0.

### Elevation
- Prefer borders and background shifts over shadows.
- At most two shadow levels, both neutral and subtle (dropdowns/popovers and modals only).

### Motion
- 120–200ms, ease-out, opacity and transform only.
- No animation on page load. Respect prefers-reduced-motion.

### Icons
- One icon set only (e.g. Lucide or Phosphor), at one consistent stroke width and size scale. Icons support labels; they do not replace them unless the meaning is universally clear.

## 4. COMPONENTS
- Buttons, inputs, selects, checkboxes and dropdowns share one visual language: same height scale, radius, border weight and focus treatment.
- Button hierarchy: primary (accent fill), secondary (border), tertiary (text only). Maximum one primary button per view.
- Every interactive component must have designed states: default, hover, active, focus-visible, disabled, and loading where relevant.
- Every data view must have designed states: loading (skeleton matching the final layout, not a generic spinner), empty (short helpful message plus the next action), error (plain-language explanation plus a recovery action).
- Forms: labels above inputs, helper text below, inline validation messages in plain language.
- Tables and lists: left-align text, right-align numbers, use subtle row dividers rather than zebra stripes or boxed cells.

## 5. ACCESSIBILITY AND RESPONSIVENESS
- WCAG AA contrast minimum for all text and meaningful UI.
- Visible focus ring on everything focusable (accent colour, 2px, offset).
- Full keyboard navigation; semantic HTML first, ARIA only when needed.
- Touch targets at least 44px on mobile.
- Mobile-first. Layouts must work from 360px up with no horizontal scrolling.
- Dark mode (the app has a `.dark` variant) is designed separately, with its own tuned neutrals, not just inverted colours.

## 6. COPY
- Short, specific, sentence case. Buttons say what they do ("Save changes", not "Submit").
- No exclamation marks, hype words, or emoji.

## 7. HOW TO WORK
- Before building anything new, check for existing tokens and components and reuse them. Do not create one-off styles.
- If a needed token does not exist, add it to the token file, then use it. Never hardcode.
- Before finishing any component or page, review it against sections 1–6 and fix any violation. Then briefly list any design decisions you made that I should know about.

## 8. REPO NOTES
- Token file: `app/globals.css` (shadcn CSS variables mapped through `@theme inline`). Add new tokens there; do not hardcode in components.
- This system governs all new and changed UI. Do not restyle untouched screens as a side effect. Flag existing violations (for example the flashcard flip runs 500ms and the card-enter animation runs on mount) and ask before changing them.
- Where this file conflicts with `AI_RULES.md` on code conventions (plain JS, file layout, auth checks, migrations), `AI_RULES.md` wins. This file wins on visual design.
