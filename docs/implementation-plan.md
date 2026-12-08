# Implementation plan

Phased plan for the Phở Việt site (en / th / vi; content brief in [content-brief.md](./content-brief.md)). Each phase has tasks, deliverables and **acceptance criteria (AC)** that are checked before the
next phase starts. Architecture decisions are in [architecture.md](./architecture.md), the reference study is in
[reference-analysis.md](./reference-analysis.md), and the cloner verdict is in [cloner-assessment.md](./cloner-assessment.md).

```mermaid
gantt
  dateFormat  X
  axisFormat  %s
  section Foundation
  P0 Setup                 :p0, 0, 2
  P1 Reference study/clone :p1, after p0, 3
  P2 Design system         :p2, after p0, 4
  P2b Illustration/assets  :p2b, after p0, 20
  section Core
  P3 Language gate + i18n  :p3, after p2, 3
  P4 Map                   :p4, after p2, 6
  P5 Content sections      :p5, after p3, 6
  section Finish
  P6 Animation polish      :p6, after p4, 5
  P7 QA / a11y / perf      :p7, after p6, 3
  P8 Deploy                :p8, after p7, 1
```
(Units are relative working days for one developer. P1 runs in parallel with P2, P4 runs in parallel with P3 and P5, and P2b, which depends on the illustrator, runs alongside everything with placeholders.)

---

## Phase 0: Project setup

Mostly done by the scaffold (`frontend/`, `infra/`).

Tasks
- [x] Vite 8 + React 19.3 + TS 7, Tailwind v4.3 (`@tailwindcss/vite`), `@/` alias, oxlint, shadcn CLI 4.24 `components.json` (`radix-nova`).
- [x] Deps: gsap 3.15 + @gsap/react, react-i18next + i18next-browser-languagedetector, react-router-dom 7, d3-geo, topojson-client, `motion`, Fontsource (Be Vietnam Pro, Playfair Display, Noto Sans Thai, Noto Serif Thai).
- [x] React Bits `SplitText` and `BlurText` in `src/components/reactbits/`.
- [x] UI/UX Pro Max skill installed at the repo root `.claude/skills/` (ui-ux-pro-max, design-system, ui-styling, brand, design, banner-design, slides).
- [x] `infra/Dockerfile`, `nginx.conf`, `docker-compose.yml`.
- [ ] **21st.dev**: installs failed with HTTP 403. The registry now needs an API key. If we want 21st components: get a key at https://21st.dev/mcp, `export API_KEY_21ST=…`,
      then `npx shadcn@latest add "https://21st.dev/r/<author>/<component>?api_key=$API_KEY_21ST"`. Never commit the key. Nothing in the design depends on 21st.dev.
- [ ] Add `lenis` and `mapshaper` (devDependency). Add `d3-shape` for the steam-trail curve. No new font families are needed (architecture §5.3).
- [ ] Scripts: `typecheck` (`tsc -b --noEmit`), `geo` (`bash scripts/build-geo.sh`), **`check:content`** (`node scripts/check-content.mjs`: banned terms, key parity across en/th/vi, NFC, asset review flags), and
      `check` (lint + typecheck + check:content + build).
- [ ] Root `.gitignore` entries: `frontend/data/geo/raw/`, `tools/fudo-study/`, `frontend/dist/`, `.env*`. Root `.dockerignore` excluding `tools/`, `docs/`, `**/node_modules`.

Deliverable: a clean repo that runs `npm run dev`, `npm run check` and `docker compose -f infra/docker-compose.yml up --build`.
**AC**: all three commands succeed on a fresh clone. `localhost:8080/healthz` returns `ok`. `check:content` exists and fails on a planted test string ("smoke", "khói", "ควัน", "bamboo", "UNESCO heritage").

## Phase 1: Reference analysis and (optional) study clone

Tasks
- [x] Code-level study of fudo.tree-public-squares.com → `docs/reference-analysis.md` (structure, map mechanics, motion, palette, fonts).
- [ ] **Visual evidence**: screenshots at 1440×900 and 390×844 of intro, one chapter (entering, mid, leaving), transit, and outro. Save them in `tools/fudo-study/evidence/`
      (gitignored). Use the cloner workflow *or* a manual browser session.
- [ ] **Optional study clone** with `tools/ai-website-cloner-template` in a throwaway copy, following the exact steps in
      [cloner-assessment.md § Step-by-step](./cloner-assessment.md#step-by-step-for-our-case). Purpose: a runnable local reference for timing/feel and
      a page brief. It is **not** a code source for `frontend/`.
- [ ] Write a 1-page "what we take / what we change" list (in the cloner study's `docs/research/` or as an appendix to reference-analysis.md):
      e.g. *take*: pinned map stage, chapter template, HUD rail, transit counter, info panels, reduced-motion discipline; *change*: SVG interactive map,
      language switcher, chapter index, accessible map, warm palette.

Deliverables: screenshots, the take/change list, optionally `tools/fudo-study` running on `localhost:3000`.
**AC**: every reference section has a named equivalent (or an explicit "not doing") in our section list. No reference asset or text is present anywhere under `frontend/`.

## Phase 2: Design system

Tasks
- Tokens in `src/index.css` `@theme`: the **moodboard palette** (architecture §8.2: paper, paper-deep, steam, steam-shadow, ink, ink-soft, jade-wash, jade, jade-deep, broth, husk-gold, broth-deep,
  copper, copper-deep, terracotta, terracotta-deep, peach), fonts (§5.3), radii, spacing rhythm, z-layers (`stage`, `panel`, `hud`, `header`, `gate`). Map the shadcn semantic variables onto them. Light-only.
- Paper texture and pigment blooms: a generated placeholder (SVG `feTurbulence` baked to PNG/WebP) until painted textures arrive (Phase 2b).
- Per-language font variables (`:root:lang(th)` override). Thai rules (line-height, no tracking, no uppercase). Vietnamese diacritic-safe leading.
- Core primitives through the CLI: `npx shadcn@latest add dialog sheet tooltip hover-card toggle-group scroll-area`.
- `features/steam` prototypes (architecture §7.5): one SVG ribbon bundle with DrawSVG + MorphSVG, one wisp, one dewdrop, one wash mask reveal. Tune the "silky" timing here, before chapters exist.
- `<BrandLockup>` placeholder (EN primary + TH + VI, typographic) to be replaced by the real logo SVG.
- A `/dev/styleguide` route (dev-only): colours with contrast, type scale in **all three** languages with stress strings
  (`PHỞ TRÁNG KÌM · Ấm Ổ Ữ Ỵ`, `เฝอเป็ดย่างกาวบั่ง ปั้น ฟ้า`, `Phở Nam Định — Nam Định-style phở`), buttons, panels, focus states, steam primitives.
- Use the installed **UI/UX Pro Max** skill (`.claude/skills/ui-ux-pro-max`) for checks only, for example `--domain ux` and `--domain gsap` searches. Its generated palettes are generic. The moodboard wins.

Deliverable: the styleguide route.
**AC**: every text/background pair used for text is ≥ 4.5:1 (≥ 3:1 for ≥ 24 px). Pale pigments are never used for text. The Vietnamese stress string shows no clipped or misplaced diacritics at any display size.
The Thai string shows no broken marks, and Latin and Vietnamese names inside Thai render in one family. The steam prototypes read as "silky" (stakeholder sign-off) and hold 60 fps. Lighthouse a11y ≥ 95 on the styleguide.

## Phase 2b: Illustration and asset pipeline (runs in parallel from Phase 2 to Phase 6)

Text, photos, logo and identity files **do not exist yet**. The site must be buildable with placeholders and then upgraded asset by asset.

| Step | Detail |
|---|---|
| 1. Art brief | From the moodboard (`docs/references/theme-moodboard-01.jpg`) and [content-brief.md](./content-brief.md): hand-painted watercolor on cream paper, jade washes, broth gold, copper, warm-white **steam** (never smoke), no bamboo, the ngũ hành motif, one consistent hand. Deliverables per dish: a hero illustration (landscape 16:9 plus portrait 4:5 crop safe-zones), 2–3 spot illustrations (ingredients, tools), a transparent wash. Global: hero (rice husk → ribbons → pot), paper texture (tileable), 3–4 pigment blooms, splatter set, ribbon line art as **editable SVG** |
| 2. Sourcing | Commission an illustrator (preferred) or produce in-house. If AI-assisted generation is used for drafts, final assets must be reviewed and cleaned up for consistency and licence clarity. Record `credit` and licence per asset |
| 3. Placeholders | Every `Asset` starts as `status: 'placeholder'`: a flat `paper-deep` card with a dashed `ink/20` outline, the dish name and the intended composition note, at the final aspect ratio (so layout and CLS are final from day 1) |
| 4. Processing | Masters (PSD/TIFF/SVG) live **outside** the repo (shared drive). Exports: AVIF + WebP at 640/1024/1600 px via `vite-imagetools` or a `sharp` script; transparent washes as WebP with alpha; SVG ribbons optimised with SVGO (keep path ids for MorphSVG). Budgets in architecture §10 |
| 5. Review gate | Checklist per asset: steam not smoke (no grey/black plumes), no bamboo, Bangkok depictions free of religious/royal symbols, no UNESCO emblem, culturally accurate dish (garnish, bowl, noodle type), alt text in en/th/vi. The reviewer name goes into `asset.review`, and `check:content` rejects a `final` asset without it |
| 6. Swap | Change `status` to `final` and replace `src`. No code changes |

**AC**: every dish chapter renders with placeholders at the final aspect ratios. Swapping one placeholder for a final asset needs only a content-data change. No asset reaches `final` without a recorded review.

## Phase 3: Language gate and i18n (en / th / vi)

Tasks
- **Add English** (scaffold has vi/th only): `en.json` (the reference shape for TS typing), `SUPPORTED_LANGUAGES = ['en','th','vi']`, **`fallbackLng: 'en'`**, and a third gate option. Order follows the lockup: English · ภาษาไทย · Tiếng Việt.
- Gate (exists, built on BlurText): make it a proper dialog (focus trap, `aria-modal`, each label with `lang`), pre-highlight from `navigator.language` (vi → vi, th → th, else en),
  add a soft steam/paper background, and make it reduced-motion safe. The greeting becomes trilingual (e.g. "Hello · สวัสดี · Xin chào").
- Header `LanguageSwitch` (`EN | TH | VI` toggle group) that keeps the current chapter: remember the chapter → change language → `document.fonts.ready` → `ScrollTrigger.refresh()` → restore.
- Decide on URL-prefixed routes (`/en`, `/th`, `/vi`; recommended). If adopted: detection order `['path', 'localStorage']`, `/` redirects, `hreflang` links, per-language `document.title` and meta description.
- Split UI strings (`i18n/locales`) from long-form content (`content/locales/{en,th,vi}`) and lazy-load content per language.
- i18next TS key typing on `en.json`. `npm run check:content` enforces identical key sets across the three files, NFC, no empty values, and the **banned-terms glossary** (architecture §9.4).
- Translation workflow: Vietnamese editorial source → English and Thai by native or fluent translators, each briefed with the glossary (steam terms; no smoke and no bamboo terms; heritage wording; territorial names).

Deliverable: the full first-visit flow plus switching in three languages.
**AC**: a first visit always shows the three-option gate. A choice persists across reloads and the gate is not shown again. The switch works from any scroll position and lands on the same chapter.
`<html lang>` is correct for all three. Screen readers announce gate options in the right language. With storage disabled, the site still works (session-only choice). No untranslated keys. `check:content` passes.

## Phase 4: Map

Tasks
1. **Data**: add `frontend/scripts/build-geo.sh` (verbatim from architecture §6.3), run it, and commit `src/assets/geo/vn-34.topo.json` and `archipelagos.topo.json`.
   Add the geo unit test (34 features; Đà Nẵng reaches > 112.5°E; Khánh Hòa reaches > 117.5°E and < 8°N; HCMC includes Côn Đảo < 8.8°N).
2. **Static render**: `VietnamMap` loads the TopoJSON (`?url` + `fetch`, lazy), builds the projection with `fitExtent` per layout (landscape: full extent with
   archipelagos in place; portrait: mainland + **two insets**), and renders provinces, archipelagos with halos, the Biển Đông label and localized labels (en/th/vi), in the watercolor styling of architecture §6.8.
3. **Explore mode**: roving-tabindex keyboard navigation, hover/focus highlight, tooltip, select → Sheet/side panel, Esc, +/−/reset zoom.
4. **Camera**: `useMapCamera` (bounds → `{k,x,y}`, animated with GSAP on a proxy, `vector-effect: non-scaling-stroke`).
5. **Journey binding**: dish registry → ScrollTrigger per chapter → camera target, active-province wash, dewdrop pins, and the **steam trail** drawn between consecutive dish anchors (DrawSVG on scrub). The Huế → Pleiku transit and the outro frame Hoàng Sa and Trường Sa.
6. **HUD**: latitude rail and transit km counters (distances computed from chapter anchors with `d3.geoDistance`).
7. *(Stretch)* Topographic contour texture: precompute contours from AWS Terrain Tiles with `d3-contour` at build time, simplify, clip to land, render as faint lines. Add the attribution.

Deliverables: `features/map/*`, `features/journey/*`, the geo build script and its outputs.
**AC (hard requirements)**
- Hoàng Sa and Trường Sa are **visible and labelled at every viewport width from 320 px to 2560 px**, in place or in an inset. They are labelled in the active language
  with the Vietnamese name, and announced to screen readers as part of Đà Nẵng and Khánh Hòa respectively. Phú Quốc, Côn Đảo, Lý Sơn, Bạch Long Vĩ and Cồn Cỏ are visible at desktop size.
- All 34 provinces are reachable by keyboard alone, and each has a correct localized name.
- Geo payload ≤ 40 KB gz. Map interaction INP < 200 ms on a mid-tier Android device (Chrome DevTools 4× CPU throttle).
- Journey: scrolling down and back up moves the camera smoothly and reversibly with no stuck states. Resizing or rotating keeps the map framed.

## Phase 5: Content sections

Tasks
- Content types and registry (`content/types.ts`, `dishes.ts`) from architecture §9. Seed the **9 dishes** in journey order (north → south) with province codes as mapped in architecture §9.1:
  Phở Tráng Kìm (Tuyên Quang 08) · Phở vịt quay Cao Bằng (04) · *Phở hải sản Quảng Ninh (22), proposed* · Phở Hà Nội (01) · Phở cuốn Trúc Bạch (01) · Phở Nam Định (Ninh Bình 37) · Phở Huế (46) · Phở khô Pleiku (Gia Lai 52) · Phở Sài Gòn (79).
  The proposed dish has `status: 'proposed'` and is hidden in production until the client confirms (`import.meta.env` flag to preview it).
- Sections: `HeroSection` (rice husk → noodle ribbons → pot, steam), `IntroSection` (pinned statement), `Chapter` (dish number, name, place incl. merger note, info panel with topics: broth / noodles / herbs / craft / heritage, illustration strip),
  `Transit` (steam trail; the Huế → Pleiku transit frames Hoàng Sa and Trường Sa), `ExploreSection`, `OutroSection` (full-country frame, heritage note, credits, data attributions), `/:lang/about`.
- Editorial: write Vietnamese copy, fact-check each dish and place claim (origin stories, villages, 2025 merger context such as "Nam Định, now part of Ninh Bình", the exact post-2025 commune for Tráng Kìm and ward for Trúc Bạch),
  then translate to English and Thai. Keep `docs/content-sources.md` with references per claim, starting with the Nhân Dân source for the national-heritage status of Phở Hà Nội and Phở Nam Định. *(Create it when content work starts.)*
- Heritage wording exactly as in architecture §9.3: national intangible cultural heritage for Phở Hà Nội and Phở Nam Định only, "a dossier for UNESCO is being prepared", **never** "UNESCO heritage".
- Media: watercolor illustrations per Phase 2b (placeholders first). Photos are optional and must match the warm, light treatment. Record credit, licence and review per file.

Deliverable: the complete page in three languages (placeholders allowed where art is pending).
**AC**: every confirmed dish has en + th + vi text, ≥ 1 asset (placeholder or final) with alt text in three languages, and its province highlights on the map. Every factual claim has a source entry.
`check:content` passes (no smoke/khói/ควัน, no bamboo/tre/trúc/ไผ่ outside "Trúc Bạch", no UNESCO claims). No reference-site text or media is used.

## Phase 6: Animation polish

Tasks
- `lib/gsap.ts` with plugin registration, defaults and `matchMedia`. Lenis wired to the ticker (motion-allowed only).
- Intro word reveal (English/Vietnamese: SplitText words. Thai: `Intl.Segmenter` words). Chapter title and panel entrances. DrawSVG coastline reveal on first map entry. Dewdrop condense and ripple. Counters.
- Silky steam system in production (architecture §7.5): hero ribbons (DrawSVG + MorphSVG), steam trail on the map, wisps over the pot and the active region (≤ 2 filtered elements), wash bleed-ins. Evaluate React Bits *Threads*/*Silk* for the hero only if our SVG ribbons are not enough.
- Optional chapter "depth" layers (CSS 3D z-planes with a scroll dolly and a small pointer tilt on fine pointers), the reference's signature effect, done with our own imagery.
- Ambient paper grain and pigment drift. Custom cursor only if it does not hide the system cursor for accessibility (or skip it).
- Reduced-motion pass: every animation has a static equivalent (architecture §7.4).

Deliverable: the motion-complete site.
**AC**: motion reads as slow and silky, not flashy (stakeholder review against the moodboard). 60 fps scroll on a 2020-era laptop (Performance panel: no long tasks > 50 ms during scroll). Reduced-motion mode shows all content with no scrubbed motion.
No layout shift from animations (CLS < 0.05). No double animation (GSAP and `motion` on the same element).

## Phase 7: QA, accessibility and performance

Tasks
- Browsers: Chrome, Safari (macOS + iOS), Firefox, Samsung Internet. Check Thai line breaking in each.
- a11y: axe DevTools with zero serious issues; keyboard-only run-through (gate → journey → explore → switch language); VoiceOver (en + th + vi voices) and NVDA spot checks; 200% zoom; contrast.
- Perf: Lighthouse mobile ≥ 90 performance, ≥ 95 a11y, ≥ 95 best practices; bundle analysis (`rollup-plugin-visualizer`); verify lazy chunks and geo fetch timing.
- Content QA: native en, th and vi proofreads; diacritic/NFC check; territorial naming check (Hoàng Sa, Trường Sa, Biển Đông labels present in all three languages); `check:content` green; manual asset review log complete (steam not smoke, no bamboo, Bangkok imagery without religious/royal symbols, no UNESCO claims or emblems).
- Optional Playwright smoke tests: gate flow, language persistence, map keyboard selection, archipelago label visible at 390 px and 1440 px (screenshot assertions).

**AC**: all of the above thresholds are met. The bug list has no P1/P2 issues left open.

## Phase 8: Deploy

Tasks
- Build the image (`docker build -f infra/Dockerfile -t pho-thai-frontend .`) and run the compose stack. Verify `/healthz`, deep links (`/th/dish/pho-nam-dinh`) and the cache headers (`curl -I`).
- Add the nginx hardening from architecture §11 (CSP, gzip_static/precompressed assets, Permissions-Policy).
- Choose a host (any Docker host or VPS; behind Caddy/Traefik for TLS) and set a domain plus `og:image` per language.

**AC**: production URL serves all three languages. A hard reload of any deep link works. Hashed assets return `Cache-Control: immutable` and `index.html` returns `no-cache`. The image contains no `tools/` content.

---

## Where `tools/ai-website-cloner-template` fits

```mermaid
flowchart LR
  T[tools/ai-website-cloner-template<br/>pristine] -->|copy| S[tools/fudo-study<br/>gitignored, local only]
  S -->|/clone-website + browser MCP| R[Next.js study clone<br/>+ docs/research brief + screenshots]
  R -->|read, measure, compare| D[Our decisions:<br/>section list, timings,<br/>scroll lengths, easing]
  D --> F[frontend/ — written fresh<br/>Vite + our content + our map]
  R -.->|NO copying of assets/text| F
```

It is used only in **Phase 1** (and optionally as a side-by-side "feel" benchmark in Phase 6). We port *measurements and patterns*
(section heights, scrub values, easing, panel structure), not files. Details and commands are in [cloner-assessment.md](./cloner-assessment.md).

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Map data omits or misassigns Hoàng Sa / Trường Sa, or simplification drops islets | Unacceptable (political/legal and core requirement) | Use thanglequoc data (islands inside Đà Nẵng/Khánh Hòa) and `keep-shapes`. A separate archipelago layer plus halos plus insets. Unit test on bounding boxes. Never use Natural Earth / HDX island features |
| Source data changes or has errors (e.g. Free-GIS-Data mislabels Đồng Tháp and lacks Côn Đảo) | Wrong map | Pin the source commit in `build-geo.sh` once stable. Cross-check against a second source. Labels come from our i18n files, not geometry properties |
| Thai typography breaks (split animations, tracking, mixed fonts) | Broken look for the Thai audience | `Intl.Segmenter`, no char splitting, Thai-specific CSS, a styleguide stress test, native review |
| Thai territorial terms translated with the "South China Sea" framing | Contradicts the site's stance | Glossary with fixed translations (`ทะเลตะวันออก (Biển Đông)`, Vietnamese names in parentheses) and translator brief |
| Scroll choreography gets fragile (pin drift after resize, font load or language switch) | Janky UX | `invalidateOnRefresh`, `ScrollTrigger.refresh()` after fonts and language change, sticky over pin, `ignoreMobileResize` |
| Library overlap (GSAP and `motion` from 21st.dev) | Conflicting animations, bundle bloat | The rule in architecture §7.2. Audit deps before each `shadcn add`. Bundle visualizer in CI |
| Copyright: reference assets or text leak into our app via the cloner | Legal and ethical | Clone only into gitignored `tools/fudo-study`. Never import from it. Check in P1/P5 AC. Their robots.txt says `use=reference, ai-train=no` |
| Factual errors in food history (origin claims are contested) | Credibility | `content-sources.md`, hedged phrasing ("theo nhiều tư liệu…"), expert or native review |
| Illustrations and logo not ready (text, photos, logo and identity files do not exist yet) | Site looks unfinished, launch slips | Phase 2b: placeholders at final aspect ratios from day 1, typographic `<BrandLockup>`, generated paper texture, SVG ribbons that need no artist. Swap assets by data change only |
| Guardrail breach ("smoke"/"khói"/"ควัน", bamboo, Bangkok religious/royal imagery, "UNESCO heritage") | Brand and client violation, factual error | `check:content` in `npm run check` and CI (text), mandatory asset review recorded in data (images), translator glossary, final content QA in Phase 7 |
| False positive on "Trúc" (bamboo ban) vs the dish name "Phở cuốn Trúc Bạch" | Lint blocks valid content | Allowlist the proper noun in the rule. Unit test the checker with both cases |
| Proposed dish (Phở hải sản Quảng Ninh) never confirmed | Wasted content work | `status: 'proposed'`, hidden in production. Write its copy last |
| Post-2025 commune/ward names (Tráng Kìm, Trúc Bạch) wrong | Factual error | Verify against Resolution 1684/NQ-UBTVQH15 (Tuyên Quang) and Hà Nội's 2025 ward list before publishing. Until verified, cite the province only |
| Third language (en) increases translation and QA load | Slower content | English as the UI reference shape, a shared glossary, key parity enforced by `check:content` |
| Watercolor effects (filters, large textures) hurt performance | Jank, slow LCP | Filters only on large static layers, ≤ 2 animated wisps, asset budgets (architecture §10), low-end and reduced-motion fallbacks |
| 21st.dev registry needs an API key (403) | Components unavailable | Not on the critical path. Use shadcn primitives and our own components. If needed, use a personal key via env var, never committed |
| Performance on low-end phones (pinned sections, many SVG paths, video) | Poor INP/LCP | Lazy chunks, CSS-only hover, cap DPR for any canvas, `preload="none"` video, pause loops when hidden |
