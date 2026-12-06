<!-- Adapted from the MIT-licensed nextjs.org design system (https://opendesignmd.com/licenses/). See section 11 for deviations. -->

# F9XR Team Design System

**Version:** 1.1 · **Binding for:** all visual decisions on f9xr.is-cool.dev · **Companion:** PRD.md (functionality, content, SEO)

## 1. Overview

F9XR's visual language is a stark, precise dark interface: an absolute black canvas, white type, and one electric blue reserved for actions. Nothing is decorative. Shape language is soft rectangular (`--radius-lg` on cards and panels, `--radius-sm` on controls, `--radius-pill` on chips and round buttons), surfaces stay flat (no shadows, no gradients), and hierarchy comes from scale, spacing and typeface, not from containers. The site should read like an engineering tool that is also a clear, trustworthy agency site: confident, plain and easy to scan.

Principles:

1. **Black, white, one blue.** The UI is achromatic. The only chromatic interface color is action blue, used only where the visitor is asked to commit.
2. **Flat planes.** Separation comes from 1px hairlines (`#333333`), whitespace and type, never from elevation.
3. **Readable first.** Long-form copy (guidelines, case studies, service pages) must be comfortable to read. Display and label typography carry the personality; body text prioritises legibility.
4. **Accessible by default.** Every token below meets WCAG 2.2 AA on its intended background. Do not override tokens per component.

## 2. Color

All colors are defined once in `src/styles/tokens.css`. Components reference tokens only; hard-coded hex values are a review failure.

### 2.1 Dark theme (default)

| Token | Value | Contrast on canvas | Use |
|---|---|---|---|
| `--color-canvas` | `#000000` | — | Page background, all base surfaces |
| `--color-ink` | `#ffffff` | 21:1 | Headings, primary text, logos, focus rings |
| `--color-ink-muted` | `#999999` | 7.4:1 | Labels, metadata, captions, tier/category markers. Never for long body copy. |
| `--color-action` | `#0055ff` | 3.7:1 (fill only) | Solid button fills and submit actions. Text on it is always `--color-ink` (5.6:1). |
| `--color-action-link` | `#4d8dff` | 6.6:1 | Text links, inline "learn more" links, nav accents. Used instead of `#0055ff` for any text on black. |
| `--color-surface` | `#111111` | — | Lifted containers: dropdown panels, badges, code blocks |
| `--color-border` | `#333333` | — | Hairlines: inputs, card borders, grid dividers, footer top rule |
| `--color-focus` | `#ffffff` | 21:1 | Focus ring (2px solid, 2px offset) |

Rules:
- `#0055ff` is a **fill** color. Use it for buttons and for a 2px underline on the active nav item only. Never for small text.
- Visited links keep `--color-action-link`. Do not introduce a second accent.
- No gradients anywhere in the UI. Photography and project screenshots may contain their own color.

### 2.2 Light theme (optional, same roles)

| Token | Value | Use |
|---|---|---|
| `--color-canvas` | `#ffffff` | Page background |
| `--color-ink` | `#000000` | Primary text |
| `--color-ink-muted` | `#595959` (7:1) | Labels and metadata |
| `--color-action` | `#0055ff` | Button fills (white text) |
| `--color-action-link` | `#0044cc` (7.3:1) | Text links |
| `--color-surface` | `#f5f5f5` | Dropdown panels, badges |
| `--color-border` | `#cccccc` | Hairlines |

The light theme is built from the same tokens so it can be enabled later without touching components. Launch ships dark only unless the owner requests light.

### 2.3 Status messages

No red, green or amber. This keeps the palette to one accent. Status is expressed through type, shape and a text prefix:

- **Error:** 1px `--color-ink` border on the field, error text in `--color-ink`, prefixed `ERROR:` in label style. Never rely on color alone.
- **Success:** the thank-you state uses a 1px ink-bordered block with the heading "RECEIVED".

## 3. Typography

Two families, one role split.

- **Display and reading:** Geist (sans). Used for headings, the hero and paragraph copy.
- **Functional:** Geist Mono. Used for labels, navigation, buttons, tags, metadata, form placeholders and code.

Fonts are self-hosted, subset to Latin, and loaded with `font-display: swap`. Fallback stacks:

- Sans: `Geist, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`
- Mono: `"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`

Geist and Geist Mono are published under the SIL Open Font License. Confirm the license file in the downloaded package before self-hosting.

### 3.1 Type scale

Sizes use `clamp()` so the scale changes smoothly between a 375px phone and a 1280px desktop.

| Token | Family | Size (mobile → desktop) | Weight | Leading | Tracking | Use |
|---|---|---|---|---|---|---|
| `display-hero` | Geist | 2rem → 3rem | 400 | 1.1 | -0.02em | Home hero, page titles |
| `display-section` | Geist | 1.75rem → 2.5rem | 400 | 1.15 | -0.01em | Section headings |
| `heading-card` | Geist | 1.25rem → 1.5rem | 500 | 1.25 | -0.01em | Card titles, sub-sections |
| `body` | Geist | 1rem → 1.0625rem | 400 | 1.6 | 0 | Paragraphs, descriptions, guidelines copy |
| `body-small` | Geist | 0.875rem | 400 | 1.5 | 0 | Secondary descriptions, captions |
| `label` | Geist Mono | 0.75rem | 400 | 1.2 | 0.05em | Uppercase: tags, category labels, tier badges, placeholders |
| `button` | Geist Mono | 0.8125rem | 400 | 1 | 0.05em | Uppercase button text |
| `nav` | Geist Mono | 0.875rem | 400 | 1 | 0.02em | Uppercase header and footer links |
| `code` | Geist Mono | 0.875rem | 400 | 1.5 | 0 | Code and technical snippets |

Rules:
- Uppercase is reserved for chrome: labels, buttons, navigation, tags. Headings and body stay in sentence case.
- Maximum measure for body copy: about 70 characters. Long-form pages use a narrower column.
- Exactly one `h1` per page, following the PRD heading rules.

## 4. Layout and spacing

- **Base grid:** 4px (0.25rem). Every spacing value is a multiple of 4px. Tokens `--space-1` (4px) through `--space-24` (96px). Use the tokens, not raw numbers.
- **Content max width:** 75rem (1200px). Long-form text sits in a narrower column (about 45rem).
- **Gutters:** 1.5rem below 768px, 2rem from 768px up.
- **Section rhythm:** 6rem vertical between major sections on desktop, 4rem on mobile. Content is center-weighted or aligned to the grid; never stretched edge to edge.
- **Breakpoints:** 640px, 768px, 1024px, 1280px.
- **Minimum target size:** 44×44px for all interactive elements, including compact mono labels (pad them, do not shrink them).

### 4.1 Responsive behaviour

- Featured project grid: 3 columns → 2 → 1.
- Services grid (six services): 3 columns → 2 → 1.
- Network grid: 3 columns → 2 → 1, with topic labels visible.
- Footer link row wraps to two lines on narrow viewports, left-aligned, copyright below.
- Action buttons go full width on mobile forms for thumb reach.

## 5. Shape, surface and elevation

- **Border radius comes from the scale.** `--radius-xs` 4px (checkbox, keycap), `--radius-sm` 8px (buttons, inputs, dropdown rows, icon tiles), `--radius-md` 12px (notices, code blocks, swatches), `--radius-lg` 16px (cards, panels, media frames), `--radius-xl` 22px, `--radius-pill` for tags, filters and round icon buttons. Panels that clip imagery set `overflow: hidden` so the frame curve carries into the media.
- **Elevation: none.** No box shadows. Depth comes only from a 1px `--color-border` hairline or a surface step (`--color-surface`).
- **Borders:** 1px solid `--color-border` by default. Hover and focus may raise the border to `--color-ink`.
- **Imagery:** screenshots sit inside a 1px hairline frame curved at `--radius-lg`. Logos sit directly on the canvas.

## 6. Components

### 6.1 Buttons

- **Primary (`btn-primary`):** solid `--color-action` fill, `--color-ink` text, `button` style, padding 1rem × 2rem, `--radius-sm`. Used for the one main action per view (Submit pitch, Request a quote, Send).
- **Secondary (`btn-secondary`):** transparent fill, 1px `--color-ink` border, ink text. Used for paired CTAs (for example "View our work" next to "Write for us").
- **Text link (`btn-link`):** `--color-action-link` text with a trailing arrow (→) and underline on hover. Used in cards and inline calls to action.
- **States:** hover darkens the primary fill to `#0047d6` (or inverts the secondary to an ink fill with black text). Focus shows the focus ring. Disabled uses `--color-ink-muted` text and a `--color-border` outline, with `aria-disabled="true"`.
- **Icons:** a trailing arrow (→) or external-link glyph, separated by 0.5rem.
- Only one primary button per screen region.

### 6.2 Form fields

- **Input, textarea, select:** transparent background, 1px `--color-border`, `--color-ink` text, 1rem padding, `--radius-sm`, full width of the form column.
- **Labels:** always visible above the field, `label` style. Placeholders are hints only and never replace labels.
- **Focus:** border becomes `--color-ink` and the 2px focus ring appears.
- **Error:** border `--color-ink`, error message below with `ERROR:` prefix, linked via `aria-describedby`.
- **Checkbox (consent):** 1.25rem square, 1px border, ink check mark. The label is a full sentence and is clickable.
- **Honeypot:** hidden with `display: none`, `tabindex="-1"` and `autocomplete="off"`. Not styled.
- Form spacing: 1.5rem between fields, 2rem before the submit button.

### 6.3 Cards (projects, services, network sites, guidelines)

- Background `--color-canvas`. Border 1px `--color-border`. Padding 1.5rem (mobile) to 2rem (desktop). `--radius-lg`. No shadow.
- Anatomy, top to bottom: image frame (projects and network only) → `label` tags → `heading-card` title → `body-small` description → `btn-link` action.
- **Hover:** border becomes `--color-ink` and the image gains a 1px ink outline. No lift, no scale, no shadow.
- The whole card is one link with the title as its accessible name. Do not duplicate the link.
- Project cards show an alt-tagged screenshot, a status tag (LIVE or BETA) and a type tag (WEBSITE, TOOL, GAME, DASHBOARD or SKILL).

### 6.4 Navigation header and dropdowns

- Header height 4rem (64px), canvas background, 1px `--color-border` bottom rule, sticky on scroll. Logo at left, nav items centred or right, CTA button at far right.
- Nav items use `nav` style, uppercase mono. The current page gets a 2px `--color-action` underline.
- **Dropdown panel:** `--color-surface` background, 1px `--color-border`, `--radius-md`, no shadow. Items in `nav` style, each row at least 44px tall. Network items show the site name in ink with the topic as a `label` sub-line in `--color-ink-muted`.
- **Open and close:** opens on click and on Enter/Space. Pointer users may also open on hover after a 150ms delay. Closes on Escape, outside click and focus leaving the group. The trigger carries `aria-expanded` and `aria-controls`.
- **Mobile:** a full-screen menu with the same items as an accordion, built from native `<details>` elements. The menu traps focus while open and returns focus to the menu button on close.

### 6.5 Footer (with reveal effect)

- Full-width black block with a 1px `--color-border` top rule. Padding 4rem top, 2rem bottom.
- Desktop: left column of hub links, centre column of network links, right column of contact details and socials. Copyright and the HTML sitemap link sit in the bottom row.
- Socials: monochrome `--color-ink` icons, 44px hit areas, each with an accessible name ("F9XR on LinkedIn").
- **Reveal:** the fixed-footer curtain from PRD §6.9. The main wrapper's leading edge is marked by a 1px `--color-border` line, not a shadow or rounded corner.
- The footer falls back to static when the viewport height is under 640px, or under `prefers-reduced-motion`.

### 6.6 Network and service visuals

- **Network site tiles:** name in `heading-card`, topic in `label`, audience in `body-small`. Tiles follow the card spec. The statement "We don't sell any site" is set in `display-section` above the grid, not in a banner.
- **Service tiles:** number in `label` (01–06), title, one-sentence summary and link. Equal height within a row.
- **Logo or partner grids (if used):** hairline cell borders (`--color-border`) with the logo centred. Group labels (for example "FEATURED") sit above each group in `label` style, left-aligned with the grid edge.

### 6.7 Feedback states

- **Submit pending:** button label changes to `SENDING…` and the button is disabled. A polite live region announces it.
- **Thank-you page:** full-width block, `display-section` heading "Thanks, we've received it.", one line of next steps and a `btn-secondary` back to the network or home.
- **Validation and status messages:** text-based, in a 1px ink-bordered block. No animated toasts. Announce through `aria-live="polite"`.

### 6.8 Skip link and breadcrumbs

- Skip link: first focusable element. Hidden until focused, then a black block with a white 2px border at top left reading "SKIP TO CONTENT".
- Breadcrumbs: `label` style, separated by `/`, current page not linked, inside `nav aria-label="Breadcrumb"`.

## 7. Motion

Motion is functional, short and optional.

| Token | Value | Use |
|---|---|---|
| `--duration-fast` | 150ms | Hover, focus, border changes |
| `--duration-base` | 250ms | Dropdown open, accordion, page content fade |
| `--duration-slow` | 300ms | Footer reveal progress, view transitions |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | All transitions |

- Page transitions (PRD §6.10): fade and short slide, 200–250ms, defined once in CSS.
- Hero: one entrance (opacity plus 8px translate, 300ms) per page load. No looping animation.
- `prefers-reduced-motion: reduce` disables transforms, view transitions and the footer reveal. Opacity changes may remain.

## 8. Accessibility

Targets are WCAG 2.2 AA.

- **Contrast:** every text/background pair in §2 meets 4.5:1 for normal text and 3:1 for large text and UI components. Use the listed tokens. If a new pair is needed, check it before use.
- **Focus:** every interactive element shows the 2px white focus ring with a 2px offset. Never remove outlines without a replacement.
- **Targets:** minimum 44×44px, with at least 8px between adjacent targets.
- **Keyboard:** tab order follows the visual order. Dropdowns, accordions, the mobile menu and the footer reveal are fully keyboard operable. Focus never goes behind the fixed footer (PRD §6.9).
- **Labels:** every input has a visible label. Every icon-only control has an accessible name. Social icons have text labels.
- **Motion:** respects `prefers-reduced-motion` (see §7).
- **Color is never the only signal:** errors, status tags and active states also use text, an icon or a position change.
- **Text scaling:** layouts hold at 200% zoom and at 320px width without horizontal scrolling.

## 9. Tone of voice (visual copy)

- Short sentences. Plain verbs ("Pick a site", "Submit pitch", "Read the guidelines").
- No exclamation marks and no hype in UI copy.
- Uppercase is for labels, buttons and navigation only.
- Claims in headings must be verifiable (PRD §12).

## 10. Implementation rules

1. Tokens live in `src/styles/tokens.css` as CSS custom properties. Components consume tokens; no hard-coded colors, sizes, spacing or radii.
2. The `/dev/styleguide` page (PRD §6.11; `noindex`, excluded from the sitemap) renders every component in §6 in each state.
3. Pull request checklist item: "Complies with DESIGN.md (tokens, radius scale, no shadows, contrast)."
4. Where this document is silent, follow the PRD and WCAG 2.2 AA. If a gap blocks work, add a decision here first rather than improvising in a component.

## 11. Deviations from source

This system adapts the nextjs.org Conf 2025 source for a content-heavy agency site. These deviations are intentional:

| Source | F9XR | Reason |
|---|---|---|
| Geist Mono for all copy | Geist sans for paragraphs; Geist Mono for chrome | Long guides and case studies are hard to read in monospace |
| Avoid card containers | Hairline-bordered cards, no shadow | Projects and services need a repeatable container; hairlines keep it flat |
| `#0055ff` for interactive accents | `#0055ff` for fills, `#4d8dff` for text links | Blue text on black fails AA at small sizes |
| Single dark theme | Dark default, light tokens defined | PRD §6.11 asks for light and dark readiness |
| Footer with no shadow or radius | Footer curtain with a 1px top hairline | Keeps the reveal legible without elevation |
| Event login layout | Full site components (nav, dropdowns, forms, footer) | Source only covers login and sponsor pages |

## 12. Open design items

- Final logo file and clear-space rules (owner to supply).
- Hero imagery direction: type-led (default) or product screenshots.
- Confirm the Geist license file during Phase 0.
