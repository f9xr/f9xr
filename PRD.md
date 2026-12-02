# F9XR Team Agency Portfolio Site — Product Requirements Document

**Owner:** AKM, F9XR Team\
**Repository:** https://github.com/f9xr/f9xr\
**Live URL:** http://f9xr.is-cool.dev\
**Stack:** Astro (`npm create astro@latest`), static output, GitHub Pages\
**Status:** Draft v1.1 (reconciled with DESIGN.md v1.1 and owner answers)\
**Date:** 26 November 2026

> Source of truth: **DESIGN.md** (v1.1) is binding for all visual decisions. **PRD.md** (this file) is binding for functionality, content, SEO and delivery. README.md supplies the brand facts and service list. Where the two overlap, DESIGN.md controls appearance and this PRD controls behaviour.

---

## 1. Executive Summary

F9XR Team ("We Build, We Invest, We Publish, We Market Digital Services and Businesses that elevate your productivity") operates a growing network of owned web properties: articles, developer tutorials, AI prompt catalogs, browser games, online tools and crypto dashboards. Today these live across several URLs with no single place that explains who is behind them, what has been built, and how outsiders can work with the team.

This project creates a **portfolio and agency landing site** that serves three jobs at once:

1. **Showcase** F9XR's developments, builds and public projects with real screenshots and links.
2. **Invite quality guest contributions** (guest posts, paid and unpaid) to the network's niche-matched sites, positioned around relevance and editorial standards, not volume.
3. **Promote F9XR Team Digital Agency Services** to businesses that need web, content and SEO work.

A fourth, softer goal runs through everything: the team wants visitors to **contribute ideas and feedback that improve the services**, not only to buy placements.

The site is fully static, built with Astro, deployed through GitHub Actions to GitHub Pages, and designed so that it is fast, crawlable, internally well-linked and verifiably consistent in its SEO data.

---

## 2. Background and Positioning

### 2.1 Positioning statement

*Not every backlink is right for your brand.* The right placement connects your product with relevant content, the right industry and an audience that matters. F9XR positions itself against random link marketplaces: choose websites that match your business, understand your niche and complement your brand's online presence. A backlink is only as valuable as the strategy behind it.

### 2.2 What makes this different

- **Niche-matched network.** Eight-plus owned properties with distinct topics (see section 5).
- **Editorial gate.** Every article is quality-checked; plagiarized or poorly written submissions are rejected.
- **Guest posts only.** F9XR does **not** accept link insertions into existing articles and does **not** sell any site.
- **Transparency.** Posts are labeled sponsored or guest unless explicitly agreed otherwise.
- **Two-way mission.** The team wants contributor input to improve its own services.

### 2.3 Audience

Global, English-language. Secondary note: the founder's professional roots are in Indian finance education, and F9XR also serves CA/CS/CMA professionals through other channels, so the portfolio should leave room for that vertical without making it the headline.

---

## 3. Goals, Non-Goals and Success Metrics

### 3.1 Goals

| # | Goal | Measure |
| --- | --- | --- |
| G1 | Become the canonical hub for all F9XR properties | Every owned site linked from hub; hub linked from every site |
| G2 | Generate qualified guest-post enquiries | 20+ qualified submissions in first 90 days |
| G3 | Generate agency service leads | 10+ service enquiries in first 90 days |
| G4 | Technically excellent site | Lighthouse 95+ on Performance, Accessibility, Best Practices and SEO (mobile) |
| G5 | Full indexation | 100% of sitemap URLs indexed in Google Search Console within 30 days of launch |
| G6 | Zero broken links and zero SEO inconsistencies at all times | CI audits pass on every merge |
| G7 | Collect improvement ideas | 15+ contributor feedback submissions in first 90 days |

### 3.2 Non-goals (v1)

- No site sales, no link insertion service, no PBN-style activity.
- No user accounts, payments or dashboards on this site. Payment is handled off-site after an editor accepts a pitch.
- No CMS backend. Content lives in the repo.
- No server-side code. GitHub Pages is static only.

### 3.3 Key performance indicators

- Submission form completion rate (starts vs. submits)
- Click-through from hub to each network site
- Outbound clicks on screenshots/project cards
- Core Web Vitals: LCP under 2.0 s, CLS under 0.05, INP under 150 ms (field data via Search Console)
- Pages crawled vs. pages indexed

---

## 4. Users and Use Cases

### 4.1 Personas

**P1 — Marketer / SEO manager (primary).** Wants relevant, high-quality placements for a client or product. Needs to compare network sites by niche, see guidelines and submit a pitch fast.

**P2 — Business owner or founder.** Wants a digital agency to build or market something. Needs proof of work, clear services and a contact path.

**P3 — Freelance writer / developer.** Wants to contribute a tutorial or article, possibly unpaid or for exposure. Needs clear quality rules and topics.

**P4 — Fellow developer / curious visitor.** Arrives from a public project or tool. Wants to see what else F9XR has built.

**P5 — Journalist / partner.** Needs a credible About page and contact details.

### 4.2 Core user stories

- As a marketer, I can see which F9XR site matches my niche and read its guidelines before pitching.
- As a marketer, I can submit a guest-post pitch with my target URL and topic without emailing back and forth.
- As a business owner, I can see real screenshots of work F9XR has built and request a quote.
- As a developer, I can browse public projects and jump to the live site or repo.
- As any visitor, I can suggest an improvement to F9XR's services.
- As the site owner, I can add a new project or network site by adding one content file, and the screenshot, sitemap entry, schema and links update automatically.

---

## 5. Information Architecture and Interlinking

### 5.1 Site map

```
/ (Home)
├── /services/                  Agency services hub
│   ├── /services/web-development/
│   ├── /services/seo-ai-visibility/
│   ├── /services/google-business-profile/
│   ├── /services/email-setup/
│   ├── /services/bot-development/
│   └── /services/data-and-rentals/
├── /projects/                  Portfolio hub (screenshots)
│   └── /projects/[slug]/       One page per build
├── /network/                   The F9XR publishing network hub
│   └── /network/[site]/        One page per owned site
├── /write-for-us/              Guest post hub
│   ├── /write-for-us/guidelines/
│   ├── /write-for-us/pricing/ (optional, see 8.4)
│   ├── /write-for-us/submit/
│   └── /write-for-us/[site]/   Niche-specific guest-post page per network site
├── /contribute/                Ideas and feedback to improve services
├── /about/
├── /contact/
├── /404
└── sitemap, robots, RSS
```

### 5.2 Network sites to be listed

| Site | URL | Topic |
| --- | --- | --- |
| F9XR Articles | f9xr.org/articles | SEO and marketing for business owners |
| Dev9b | f9xr.org/dev9b | Blog and tutorials for developers |
| YoPrompts | f9xr.org/yoprompts | Large catalog of AI prompts, SKILLs, MCP servers |
| BoredPuP | f9xr.org/boredpup | Browser games, no download |
| Troolify | f9xr.org/troolify | Online tools for everyone |
| TTEarnCrypto | ttearncrypto.f9xr.org | Crypto earning |
| The Desi Sikka | ttearncrypto.f9xr.org/thedesisikka | Crypto news |
| iCryptos | ttearncrypto.f9xr.org/dashboards | Crypto earning dashboards |
| Free Backlink Generator | backlink.is-an.ai | Tool |
| Live Word Counter Tool | livewordcountertool.blogspot.com | Tool |
| SEO CodeBase Auditor SKILL | f9xr.org/seo-audit-report-skill | SEO skill for AI agents |

"More coming soon" is handled by the content model (section 9), not hard-coded copy.

### 5.3 The hierarchical interlinking rule

The requirement: **each preceding stage in the hierarchy links to the next stage and vice versa**, so authority flows through every page and every page is discoverable and indexable.

Implementation rules:

1. **Downward links.** Every hub page lists and links all of its children (Home → Services/Projects/Network/Write-for-us → child pages).
2. **Upward links.** Every child page links back to its parent through (a) a visible breadcrumb and (b) an in-content "Back to \[parent\]" link.
3. **Sibling links.** Each child page shows "Previous / Next" or "Related" siblings so there are no dead-ends.
4. **Cross-hub links.** A project page links to the service it demonstrates. A service page links to relevant projects. A network site page links to its matching guest-post page and vice versa.
5. **Depth limit.** No page is more than three clicks from Home.
6. **No orphans.** Enforced by an automated check (section 8.6): a page that has zero inbound internal links fails the build.
7. **Structured breadcrumbs.** BreadcrumbList JSON-LD mirrors the visible breadcrumbs.
8. **HTML sitemap.** A footer-linked `/sitemap/` page lists every URL as a human-readable backstop in addition to `sitemap-index.xml`.

---

## 6. Functional Requirements

Priority key: **P0** launch blocker, **P1** should have at launch, **P2** post-launch.

### 6.1 Home page (P0)

Sections in order:

1. **Hero:** headline built on the brand line, a one-sentence value proposition, two CTAs ("View our work" and "Write for us"), animated but light.
2. **Proof strip:** count of live properties, years active, tools built (numbers pulled from content collections, not typed by hand).
3. **Featured projects:** 3 to 6 screenshot cards.
4. **Services overview:** six service cards (see §6.2) linking to service pages.
5. **Network preview:** logos/names of owned sites with topic labels, linking to `/network/`.
6. **Guest-post invitation:** the "right placement, relevant niche" message, trust checklist, CTA to `/write-for-us/`.
7. **Contribute block:** invitation to help improve services.
8. **Final CTA and footer (with reveal effect).**

### 6.2 Services (P0)

A hub plus one page per service. Each page contains: problem statement, what is included, process, related projects, FAQ (with FAQPage schema), CTA to contact. Service list for v1 (from README.md):

1. Web Development (high-performance static sites, landing pages, responsive UI)
2. SEO & AI Visibility (on-page, technical, local SEO, AI search optimisation, llms.txt)
3. Google Business Profile (setup, optimisation and management)
4. Email Setup (professional business email configuration)
5. Bot Development (custom Discord and Telegram bots)
6. Data & Rentals (data management and website rentals)

Each service page uses the same template. Pricing is quote-only (section 15, Q3), so every service page ends with a "Request a quote" CTA and shows no prices.

### 6.3 Projects portfolio with screenshots (P0)

- Grid view with filters by type (website, tool, game, dashboard, skill/AI) and by status (live, beta).
- Each card: screenshot, title, one-line description, tags, link.
- Each detail page: hero screenshot (desktop), secondary screenshot (mobile), problem, what was built, tech stack, outcome, live link, repository link if public, related service.
- Screenshots are **generated automatically** (see 8.5), not manually exported.
- Alt text on every image describes the screen, not the file name.

### 6.4 Network hub (P0)

- Overview of the publishing network with niche categories.
- Per-site page with: topic, audience, sample articles or sections, what kinds of guest posts fit, a link to that site's guest-post page, a link to the live site.
- A "Find your niche" selector (client-side, no backend) that suggests sites based on chosen industry.
- Clear statement: **"We don't sell any site."**

### 6.5 Write for us: guest posts (P0)

This is the revenue-relevant section, so it gets its own detailed requirements.

**Hub page content**

- Positioning copy (right placement, relevant niche, stop settling for random links).
- What you get: permanent link placement within the article, fast turnaround, submission for indexing, and a real-audience site (claims governed by section 12).
- What we do not do: link insertions, site sales, spam, PBN.
- How it works in four steps: Pick a site → Submit pitch → Editorial review → Publish and report.
- Table of network sites with niche, language, and a link to each niche-specific submission page.

**Guidelines page**

- Articles must be original, relevant to the site's niche and a **minimum word count**. The minimum is **1,000 words**, confirmed by the owner (section 15, Q1).
- No plagiarism, no thin or AI-generic filler, no spam. Every article undergoes quality checks (originality scan, readability, relevance, link check).
- Each exchange or paid post includes **one** link to the contributor's preferred target URL, subject to the link-attribute policy in section 12.
- Posts are labeled as sponsored or guest posts unless explicitly agreed otherwise and permitted.
- Formatting expectations: title, meta description, headings, one or two images with alt text, author bio.
- Rejected-topic list (adult, gambling, illegal, medical claims, etc., finalize with owner).

**Submission form (P0)**

Fields: name, email, company/site, target URL, preferred network site (dropdown, prefilled from the niche page), proposed title, short outline or link to draft, type (paid / guest contribution / exchange), notes, consent checkbox, honeypot spam field.

Because GitHub Pages cannot run server code, the form posts to **Web3Forms**, which delivers submissions to hello@f9xr.org (owner decision; the access key is public-safe), with a client-side validated submission and a thank-you page. A "no-JS" fallback uses a `mailto:hello@f9xr.org` link. A second path is a GitHub Issue form template for developers who prefer it. Spam is controlled with a honeypot plus a privacy-friendly challenge (e.g., Cloudflare Turnstile).

**Niche-specific pages**

One page per network site, with that site's topic, sample accepted titles, audience description and a prefilled form. These double as long-tail SEO pages.

### 6.6 Contribute and improve (P1)

A lightweight page inviting visitors to suggest improvements: a form with category (service idea, tool request, bug, content suggestion, partnership), a text box and optional contact. Public acknowledgements ("Thanks to...") can be added later via a content file.

### 6.7 About and Contact (P0)

- About: mission line, what "Build, Invest, Publish, Market" means in practice, timeline, principles.
- Contact: `hello@f9xr.org`, `+91 91234-42431`, contact form, social links (LinkedIn, GitHub, Pinterest, Facebook, YouTube @QuarterlyLIV, Instagram @f9xrteam). All values come from one config file (section 8.6).

### 6.8 Navigation with dropdown menus (P0)

- Primary nav items: Services ▾, Projects, Network ▾, Write for Us ▾, About, Contact, plus a CTA button.
- **Dropdowns:**
  - *Services ▾* lists each service.
  - *Network ▾* lists every owned site with its topic as a sub-label.
  - *Write for Us ▾* lists guidelines, submit, and each niche page.
- Requirements: works with mouse, keyboard and touch; opens on hover and on focus/click; closes on Escape and outside click; uses `aria-expanded`, `aria-controls` and proper roles; no hover-only behavior; visible focus rings; mobile becomes an accordion inside a full-screen menu.
- Implementation preference: semantic HTML with `<details>`/popover API or minimal JS, no heavy framework.
- Dropdown links are real `<a href>` elements (crawlable), never JS-only navigation.

### 6.9 Footer reveal effect (P0)

The footer stays fixed behind the main content. As the user scrolls to the bottom, the main content slides up to uncover it.

Specification:

- Footer: `position: fixed; inset-inline: 0; bottom: 0; z-index: 0`.
- Main wrapper: `position: relative; z-index: 1; background: var(--bg)` with `margin-bottom` equal to the footer's height so the reveal has scroll distance.
- Footer height is measured with a small `ResizeObserver` and exposed as `--footer-h`, so changing footer content never breaks the effect.
- **Fallbacks:** if the footer is taller than \~70% of the viewport height (small phones, landscape), disable the effect and render a normal static footer. Also disable under `prefers-reduced-motion: reduce`.
- Main content needs a solid canvas background and a 1px `--color-border` top rule to sell the "curtain" feel. No radius and no shadow (DESIGN.md sections 5 and 6.5).
- Footer content must remain reachable by keyboard and screen readers (it is still in DOM order after `<main>`); the fixed footer must never cover focusable elements in main.
- Footer includes: brand line, quick links to all hubs, network links, contact details, socials, the HTML sitemap link and legal links.

### 6.10 View Transitions (P0)

A complete, deliberate setup rather than a one-line enable.

- **Navigation transitions:** use Astro's client-side router (`<ClientRouter />` in the base layout, named `ViewTransitions` in older Astro versions) for same-site navigation, and add the native `@view-transition { navigation: auto; }` CSS rule as progressive enhancement for browsers that support cross-document transitions. Only one mechanism should drive a given navigation to avoid double animation; decide during implementation and document it.
- **Persistent elements:** the navbar and footer use `transition:persist` so state (open dropdown, scroll position of the nav) and animations are not reset.
- **Shared-element transitions:** project card image → project detail hero uses matching `transition:name` values derived from the slug (e.g., `project-{slug}-image`), same for titles.
- **Defaults:** a short fade/slide for page content (200–300 ms), defined once in CSS custom properties.
- **Lifecycle handling:** all scripts (dropdowns, theme toggle, form logic, footer-height observer, analytics) re-initialize on `astro:page-load` and clean up on `astro:before-swap`.
- **Accessibility:** every animation respects `prefers-reduced-motion`; focus is moved to the new page's main heading after navigation; route changes are announced via the router's built-in announcer.
- **Fallbacks:** browsers without support get plain navigation with no errors.
- **Testing:** E2E checks confirm no duplicated listeners, no broken forms after navigation, and correct `<title>` and canonical on every swap.

### 6.11 Design system compliance (P0)

All visual choices follow **DESIGN.md** in the repo root: colors, typography, spacing, radii, elevation, motion, component rules and tone of voice. Requirements:

- Tokens from DESIGN.md are encoded once as CSS custom properties in `src/styles/tokens.css`; no hard-coded colors, font sizes, spacing or radii in components.
- Zero border radius and no box shadows anywhere on the site (DESIGN.md section 5).
- Interactive text links use the link token `#4d8dff` on the dark theme, not the action blue (DESIGN.md section 2.1).
- A `/dev/styleguide` page (excluded from sitemap, `noindex`) renders every component for visual review.
- A pull-request checklist item: "Complies with DESIGN.md."
- Where DESIGN.md is silent, default to: accessible contrast (WCAG 2.2 AA), the system font fallback stacks in DESIGN.md section 3, the 4px spacing grid, and dark as the launch theme (light tokens are defined but optional).

---

## 7. Content Requirements

- **Tone:** confident, plain, no hype. Avoid unverifiable superlatives.
- **Language:** English, global (avoid region-specific idioms).
- **Page copy** is written per section 6; final copy is reviewed by the owner before launch.
- **Each page** needs a unique title (50–60 chars), unique meta description (140–160 chars), one `<h1>`, descriptive headings, and an Open Graph image.
- **Claims** on the Write-for-us page follow section 12.
- **Legal pages:** Privacy Policy, Terms, Sponsored Content and Link Policy, Cookie notice if analytics uses cookies.

---

## 8. Technical Requirements

### 8.1 Stack

| Concern | Choice |
| --- | --- |
| Framework | Astro (latest stable), static output, TypeScript strict |
| Styling | Plain CSS with tokens in `src/styles/tokens.css` (Tailwind not used; DESIGN.md does not require it) |
| Content | Astro Content Collections with Zod schemas, Markdown/MDX |
| Images | `astro:assets` with AVIF/WebP, responsive `srcset`, explicit width/height |
| SEO | `@astrojs/sitemap`, custom head component, JSON-LD helpers |
| Interactivity | Astro islands only where needed; most pages ship zero JS |
| Hosting | GitHub Pages via GitHub Actions |
| CI | GitHub Actions: build, type-check, link audit, SEO audit, Lighthouse CI |
| Forms | Web3Forms (delivers to hello@f9xr.org) + Cloudflare Turnstile + mailto fallback |
| Analytics | Google Analytics 4 (owner decision) with Consent Mode v2 and a cookie notice (section 8.9) |
| OG images | Generated at build time with satori or astro-og-canvas (section 8.10) |

### 8.2 Project setup

```
npm create astro@latest f9xr
# choose: Empty or Minimal template, TypeScript strict, install dependencies, init git
cd f9xr
npx astro add sitemap mdx
```

Suggested structure:

```
/
├── DESIGN.md
├── README.md
├── astro.config.mjs
├── public/
│   ├── CNAME
│   ├── robots.txt
│   └── og/
├── scripts/
│   ├── screenshots.mjs
│   ├── audit-seo.mjs
│   └── audit-links.mjs
├── src/
│   ├── config/site.ts          # single source of truth (name, URL, contact, socials)
│   ├── content/
│   │   ├── projects/
│   │   ├── network/
│   │   ├── services/
│   │   └── guidelines/
│   ├── components/
│   ├── layouts/
│   ├── pages/
│   └── styles/
└── .github/workflows/
    ├── deploy.yml
    └── audit.yml
```

### 8.3 GitHub Pages deployment

- Static build output to `dist/`, deployed by the official `withastro/action` plus `actions/deploy-pages` on every push to `main`.
- `astro.config.mjs` sets `site: 'https://f9xr.is-cool.dev'` **from day one**; no `http` build is ever published. Enforce HTTPS in repository settings as soon as GitHub Pages issues the certificate. Use **no `base`**, since a custom domain serves from the root.
- `public/CNAME` contains `f9xr.is-cool.dev` so the custom domain survives deployments.
- A custom 404 page at `src/pages/404.astro`.
- Trailing-slash policy set once (`trailingSlash: 'always'`) and enforced in links and canonicals.
- **Domain:** the owner has confirmed `f9xr.is-cool.dev` is permanent. It still depends on a third-party free-subdomain service, so the canonical URL lives only in `src/config/site.ts` and any future move is a one-file change. See section 13.
- Preview deployments for pull requests are optional (use artifacts from the CI build plus screenshots in the PR).

### 8.4 Pricing information (open decision)

Whether to publish prices on `/write-for-us/pricing/` is undecided. Recommended: list "from" prices or "request a quote" per tier, because it filters low-intent enquiries. Marked open in section 15.

### 8.5 Website screenshots

- A Node script (`scripts/screenshots.mjs`) uses **Playwright** to capture each project/network URL listed in the content collection at two viewports (1440×900 desktop, 390×844 mobile).
- Output is written to `src/assets/screenshots/{slug}-{viewport}.png`, then processed by `astro:assets` into AVIF/WebP at build time.
- Run **manually** (`npm run screenshots`) and via a **scheduled GitHub Action (monthly)** that opens a pull request when images change, so screenshots never silently drift.
- Handling for cookie banners and animations: wait for network idle, inject CSS to disable animations, dismiss known banners, retry once on failure.
- A failed capture never fails the production build; the previous image is kept and the audit reports it.
- Fallback for sites that block headless browsers: a branded placeholder card plus a manual override file.
- Each screenshot has alt text from the content entry and shows a "Captured on \[date\]" caption.

### 8.6 SEO information consistency and broken-link audits

The requirement is to guarantee the same facts everywhere and zero dead links, automatically.

**Single source of truth**

`src/config/site.ts` stores brand name, tagline, canonical URL, email, phone, social URLs and network site list. Every component, JSON-LD block, footer, contact page and meta tag reads from it. Hard-coded copies of these values are forbidden and detected by the audit.

**SEO consistency audit (`scripts/audit-seo.mjs`, runs on built `dist/`)**

Fails the build when any of these is wrong:

- Brand name, email, phone or social URL differs from the config anywhere in HTML or JSON-LD (NAP-style consistency).
- A page has a missing, duplicated or out-of-range `<title>` or meta description.
- A page lacks exactly one `<h1>`.
- Canonical is missing, relative, points to another host or conflicts with the sitemap URL or trailing-slash policy.
- `og:title`, `og:description`, `og:url`, `og:image` or Twitter card tags are missing or mismatched with the page's own title/description.
- JSON-LD is invalid or contradicts visible content (Organization, WebSite, BreadcrumbList, FAQPage, Service, Article where relevant).
- An indexable page is missing from the sitemap, or a `noindex` page is present in it.
- Images lack alt text, width or height.
- `hreflang` is inconsistent (only `en` / `x-default` in v1).
- `robots.txt` blocks anything it should not or omits the sitemap.

**Link audit (`scripts/audit-links.mjs` and/or `lychee`)**

- **Internal:** every `href` resolves to a built page or asset, including `#fragment` anchors. Orphan pages (no inbound internal link) fail the check, enforcing section 5.3.
- **External:** every outbound URL (network sites, socials, project links) returns 2xx/3xx. Checked on every pull request for changed pages and **weekly for the whole site** by a scheduled workflow that opens a GitHub Issue on failures. Retries, polite rate limits and an allowlist for sites that block bots (e.g., LinkedIn, Facebook, Instagram).
- **Redirect hygiene:** internal links never point to a URL that redirects.
- **Outbound rel policy:** every external link to a paid placement or sponsor carries the attribute required by section 12.
- Output is a Markdown report attached to the CI run.

**Cross-site consistency:** a manual-plus-script checklist ensures the same name, description and links appear on f9xr.org, social profiles and this site.

### 8.7 SEO technical baseline

- XML sitemap with `lastmod`, `robots.txt`, canonical URLs, clean URLs.
- Organization and WebSite JSON-LD on every page, with `sameAs` for all socials.
- Open Graph and Twitter images generated per page.
- RSS feed for projects and announcements.
- Submit sitemap to Google Search Console and Bing Webmaster Tools; use IndexNow for faster discovery on supporting engines. (Google does not offer instant indexing for general pages; see section 12.)
- Heading and landmark structure validated with an accessibility linter.

### 8.8 Performance and accessibility budgets

- Total JS on a typical page under 50 KB gzip, hero image under 120 KB, fonts self-hosted and subset with `font-display: swap`.
- Lighthouse mobile 95+ in all four categories, enforced by Lighthouse CI thresholds.
- WCAG 2.2 AA: contrast, focus visibility, keyboard-operable dropdowns, skip link, reduced motion, form labels and errors.

### 8.9 Security and privacy

- No secrets in the repo. Form endpoint keys are public-safe by design; Turnstile secrets stay server-side at the form provider.
- Content Security Policy via meta tag where feasible; `rel="noopener"` on external links; Dependabot enabled.
- **Analytics (Google Analytics 4, owner decision):** GA sets cookies, so the site needs (a) a cookie notice in the footer and a Cookie Policy page, (b) Consent Mode v2 with analytics storage defaulting to `denied` until a visitor accepts, for EU/UK/EEA traffic, and (c) GA scripts that do not load before consent where required. The Privacy Policy must name Google Analytics, its purpose and its retention settings. Events in section 10 are sent only after consent.
- Data collected through forms is minimal, disclosed in the Privacy Policy and deletable on request.

---

### 8.10 AI discoverability and social images

- **llms.txt** at the site root, listing the hubs, network sites, services and guidelines with one-line descriptions. Generated from the content collections so it never drifts. F9XR sells AI search optimisation, so this site must ship one.
- **Per-page OG images** (1200×630) generated at build time from the page title and description, in the DESIGN.md palette (black canvas, white Geist title, blue rule). Project pages may use their hero screenshot instead.
- Both are checked by the SEO audit (section 8.6): the file exists, its links resolve, and each indexable page has an OG image.

---

## 9. Content Model (Astro Content Collections)

```ts
// projects
{ title, slug, summary, type: 'website'|'tool'|'game'|'dashboard'|'skill',
  status: 'live'|'beta'|'archived', url, repoUrl?, techStack: string[],
  services: string[], featured: boolean, order: number,
  screenshot: { desktop, mobile, capturedOn }, alt, body (MDX) }

// network
{ name, slug, url, topic, audience, description, logo?,
  acceptsGuestPosts: boolean, guidelinesOverride?, sampleTitles: string[],
  parent?: slug }   // supports iCryptos / Desi Sikka under TTEarnCrypto

// services
{ title, slug, summary, includes: string[], process: string[],
  faqs: {q,a}[], relatedProjects: string[] }
```

Adding a new site or project is a single content file; hub pages, nav dropdowns, sitemap, JSON-LD, footer links and audits update automatically. The `parent` field produces the hierarchy for TTEarnCrypto → The Desi Sikka / iCryptos.

---

## 10. Analytics and Reporting

- Events: `cta_click`, `network_site_click`, `guest_form_start`, `guest_form_submit`, `contribute_submit`, `screenshot_click`, `dropdown_open`.
- Weekly summary from Search Console: indexed pages, impressions, top queries.
- Monthly review of audit reports and screenshot diffs.

---

## 11. Release Plan and Milestones

| Phase | Scope | Exit criteria |
| --- | --- | --- |
| 0. Foundations (week 1) | Repo, Astro scaffold, Pages deploy, tokens from DESIGN.md, base layout, CI skeleton, **SEO consistency audit, link audit and Lighthouse CI running from the first PR** (moved forward from Phase 5) | Blank site live on f9xr.is-cool.dev with HTTPS; all audits green on the blank build |
| 1. Core (weeks 2–3) | Home, nav + dropdowns, footer reveal, View Transitions, About, Contact, 404 | Lighthouse 95+, keyboard-tested dropdowns |
| 2. Showcase (weeks 3–4) | Content collections, project pages, screenshot pipeline | All current projects with screenshots |
| 3. Network and Guest posts (weeks 4–5) | Network hub and pages, write-for-us, guidelines, form | Test submission received end-to-end |
| 4. Services and Contribute (week 6) | Service pages, contribute form, legal pages | Copy approved |
| 5. Quality gates (weeks 6–7) | SEO consistency audit, link audit, orphan check, Lighthouse CI, accessibility audit | All CI gates green, zero audit findings |
| 6. Launch (week 7) | Search Console and Bing setup, sitemap submission, announce on socials, link from each network site to the hub | Indexation tracking begins |
| 7. Post-launch (ongoing) | Case studies, pricing page, testimonials, newsletter | Monthly review |

---

## 12. Compliance, Claims and Trust (Important)

The source brief contains marketing promises that need care, both for search-engine rules and for consumer-protection law (including the FTC's endorsement rules and UK/EU equivalents).

1. **Paid dofollow links.** Google's spam policies treat links exchanged for money or goods as link spam unless they are marked `rel="sponsored"` (or `nofollow`). Publishing paid posts with **permanent dofollow** links can expose both the buyers' sites and the F9XR network to manual actions or demotion. **Recommendation:** default every paid or exchange link to `rel="sponsored"`; offer dofollow only for genuinely editorial, unpaid contributions, and say so plainly. This also matches the existing rule that posts are labeled sponsored/guest by default. The final decision is the owner's; the PRD records the risk.
2. **"100% real organic traffic (no PBNs)."** Publish only if each site's traffic can be shown (Search Console or analytics evidence with dates). Otherwise rephrase to a verifiable statement, e.g., "Sites with real, tracked traffic." Never state traffic numbers without a source and date. The owner has confirmed that public traffic evidence is not yet available (section 15, Q9), so this claim stays off the site until evidence exists.
3. **"Instant indexing."** No one controls Google's indexing. Rephrase to "We submit every post for indexing" (sitemap, IndexNow, Search Console where applicable) and avoid guarantees.
4. **"Fast growing every day!!"** Replace with a dated, factual figure (e.g., "X sites, Y published articles, updated \[month\]").
5. **Disclosure:** every sponsored post carries a visible label; the guidelines page and a Sponsored Content Policy page explain this.
6. **No guarantees** of rankings, traffic or authority transfer.
7. **Content standards** protect the network's reputation: reject low-quality, deceptive, adult, gambling, illegal or medically risky content.
8. **Contributor rights:** contributors confirm originality and grant publishing rights; F9XR may edit for quality.

These changes make the offer more credible to the marketers who care about "the right placement," and they protect the network the business depends on.

---

## 13. Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Free `is-cool.dev` subdomain is revoked or changes | Loss of canonical URL and SEO equity | Keep `site` config centralized; plan migration to an f9xr.org URL; maintain canonical/redirect handling |
| Paid dofollow links trigger a Google penalty | Network and clients penalized | Default to `sponsored`; editorial-only dofollow; document policy |
| Unverifiable marketing claims | Trust and legal exposure | Section 12 wording; evidence file per claim |
| Form spam | Noise, wasted time | Honeypot, Turnstile, rate limits at provider |
| GitHub Pages is static only | No server-side form or payment handling | External form endpoint; off-site invoicing |
| View Transitions break scripts | Broken dropdowns/forms after navigation | Re-init on `astro:page-load`, E2E tests |
| Footer reveal clashes with tall footers or mobile browsers | Content unreachable | Auto-disable rule, static fallback footer |
| Screenshots go stale or sites block bots | Outdated portfolio | Monthly scheduled capture + PR review, placeholders |
| Thin network sites weaken the pitch | Low conversions | Show real stats, audit each site's quality before listing |
| Scope creep | Delays | Strict P0/P1/P2 priorities, content-file-driven expansion |

---

## 14. Acceptance Criteria (Launch Checklist)

- [ ] All P0 pages live at f9xr.is-cool.dev over HTTPS, built with Astro and deployed via GitHub Actions.
- [ ] Visual output matches DESIGN.md; token file reviewed.
- [ ] Navbar has working dropdowns (mouse, keyboard, touch, screen reader) for Services, Network and Write for Us.
- [ ] Footer reveal works on desktop and degrades to a static footer on small or reduced-motion setups.
- [ ] View Transitions function on all internal navigation with persistent navbar/footer, shared-element project transitions and no script regressions.
- [ ] Every project and network site has a generated screenshot with alt text and capture date.
- [ ] Hierarchy links verified in both directions; zero orphan pages; every page within three clicks of Home.
- [ ] SEO consistency audit passes with zero findings; link audit passes with zero broken internal links and no unresolved external failures.
- [ ] Lighthouse mobile 95+ across all categories on Home, a service page, a project page and the submission page.
- [ ] Guest-post form delivers a test submission to `hello@f9xr.org` and shows a thank-you state; no-JS fallback works.
- [ ] Guidelines, Privacy, Terms and Sponsored Content Policy published.
- [ ] Marketing claims reviewed against section 12.
- [ ] Sitemap submitted to Google Search Console and Bing; analytics verified.

---

## 15. Open Questions

1. **Minimum word count:** the brief says "100- words". Is it 1,000+ words? (PRD assumes 1,000.)
yes, 1000
2. **Link attribute policy:** will paid posts use `rel="sponsored"` by default (recommended) or dofollow?

Paid dofollow links. Google treats paid or exchanged links as link spam unless they carry rel="sponsored" or nofollow. Selling "permanent dofollow" posts could hurt both your buyers and your own network. I recommend sponsored as the default for paid posts

3. **Pricing:** publish prices, "from" prices or quote-only?
quote only

4. **Service list:** confirm the final agency service offering and any case studies to feature.

5. **DESIGN.md and README.md:** received and reconciled in v1.1. The remaining open item is the final logo and clear-space rules (DESIGN.md section 12).

6. **Domain plan:** is `f9xr.is-cool.dev` permanent, or should the canonical eventually move to f9xr.org?
`f9xr.is-cool.dev` permanent

7. **Analytics tool and consent:** which provider, and any cookie-banner requirements for target regions?
google analytics

8. **Form provider:** preferred external form service and budget.
mail to hello@f9xr.org

9. **Traffic proof:** which analytics can be shown publicly to back the "real organic traffic" statement?
SOON

10. **Contributor recognition:** should accepted contributors get public credit on the Contribute page?
yes, along with their site. 
---

## 16. Appendix

### A. Brand and contact data (to live in `src/config/site.ts`)

- **Brand:** F9XR Team, "We Build, We Invest, We Publish, We Market Digital Services and Businesses that elevate your productivity."
- **Canonical site (this project):** https://f9xr.is-cool.dev
- **Agency main domain:** https://f9xr.org (linked from the footer as the parent company site)
- **Email:** hello@f9xr.org  **Phone:** +91 91234-42431
- **Socials:** linkedin.com/company/f9xrteam · github.com/f9xr · pinterest.com/f9xr · facebook.com/profile.php?id=61586225441401 · youtube.com/@QuarterlyLIV · instagram.com/f9xrteam · x.com/f9xrteam (README uses twitter.com/f9xrteam; pick one form and use it everywhere, and let the link audit confirm it)

### B. Footer reveal reference CSS

```css
:root { --footer-h: 420px; } /* updated by ResizeObserver */

.site-footer {
  position: fixed;
  inset-inline: 0;
  bottom: 0;
  z-index: 0;
}

.site-main {
  position: relative;
  z-index: 1;
  background: var(--bg);
  margin-bottom: var(--footer-h);
  border-bottom-left-radius: var(--radius-xl);
  border-bottom-right-radius: var(--radius-xl);
  box-shadow: 0 20px 60px rgb(0 0 0 / 0.25);
}

@media (max-height: 640px), (prefers-reduced-motion: reduce) {
  .site-footer { position: static; }
  .site-main { margin-bottom: 0; }
}
```

### C. View Transitions reference

```astro
---
import { ClientRouter } from 'astro:transitions';
---
<head>
  <ClientRouter />
</head>
<header transition:persist="site-header">...</header>
<img transition:name={`project-${slug}-image`} ... />
```

```css
@media (prefers-reduced-motion: no-preference) {
  ::view-transition-old(root) { animation: fade-out 200ms ease both; }
  ::view-transition-new(root) { animation: fade-in 250ms ease both; }
}
```

```js
document.addEventListener('astro:page-load', initDropdowns);
document.addEventListener('astro:before-swap', cleanup);
```

### D. CI workflow outline

1. `deploy.yml`: on push to `main` → install → `astro check` → build → run audits → upload Pages artifact → deploy.
2. `audit.yml`: weekly cron → build → full external link check → open Issue on failures.
3. `screenshots.yml`: monthly cron → Playwright capture → open PR with updated images.
4. Pull requests: build, audits, Lighthouse CI, screenshot diff comment.
