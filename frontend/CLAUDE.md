# CLAUDE.md — Phở Việt frontend

Rules for any agent working in `frontend/`. These are binding. When a rule here conflicts with a habit or a default, the rule wins.
When this file and `../docs/` disagree, **stop and report the conflict** instead of guessing.

## 0. Read first

| Doc | Read before working on |
|---|---|
| `../docs/content-brief.md` | anything with text, images or dishes (**mandatory** — contains the client's hard rules) |
| `../docs/architecture.md` | any code. §3 folders · §4 routing/sections/modules · §5 i18n & fonts · §6 map · §7 animation · §8 design tokens · §9 content model & guardrails |
| `../docs/implementation-plan.md` | picking up a task: phases, acceptance criteria |
| `../docs/references/theme-moodboard-01.jpg` | any visual work |

The reference site (fudo.tree-public-squares.com) is **inspiration for structure and motion only**. Never copy its text, images, SVGs, fonts, logo, branding or code.

## 1. Stack (fixed — do not swap or add frameworks)

- Vite 8 · React 19 · TypeScript 7 (strict) · react-router-dom 7 · Tailwind CSS v4 (`@tailwindcss/vite`, tokens in `src/index.css` `@theme`) · shadcn/ui CLI 4 (style `radix-nova`)
- Animation: **GSAP 3.15** (+ `@gsap/react`, ScrollTrigger, SplitText, DrawSVG, MorphSVG, Observer — all free, in `gsap`), **Lenis** for smooth scroll, **React Bits** components
- `motion` (Framer) is present only because React Bits BlurText needs it — do not use it in new code
- i18n: i18next + react-i18next · Map: d3-geo, d3-shape, topojson-client, mapshaper (dev) · Fonts: Fontsource (self-hosted, no CDN)
- Lint: **oxlint** (not ESLint)
- **21st.dev is paused** (registry needs an API key we don't have yet). Do not install from it, do not create `components/21st/`, do not design around it.

New dependencies need a reason. Prefer what is already installed. Never add a second animation library, CSS-in-JS, a state manager, or a UI kit.

## 2. Commands

```bash
npm run dev            # dev server
npm run build          # tsc -b && vite build — must pass before you finish
npm run lint           # oxlint — no new warnings in our own code
npm run check:content  # guardrail lint (banned words, key parity, NFC) — must pass
```

A task is **not done** until `build`, `lint` and `check:content` pass. Report failures honestly; never disable a check, add `// @ts-ignore`, or loosen tsconfig to get green.

## 3. Project layout & ownership

```
src/
  main.tsx, App.tsx        providers + routes
  pages/                   HomePage, AboutPage, DishPage (route-level composition only)
  sections/                page sections: Hero, Intro, Journey, Explore, Outro
  features/
    language-gate/         gate dialog + LanguageSwitch
    map/                   VietnamMap, projection, archipelagos, insets, pins
    journey/               chapter registry, scroll orchestration, JourneyContext, steam trail
    steam/                 SteamRibbons, Wisp, Dewdrop, Wash
  content/                 types.ts, dishes.ts, locales/{en,th,vi}/*.json (editorial text)
  components/ui/           shadcn primitives (generated — edit via tokens, not by hand-styling each one)
  components/reactbits/    React Bits (installed code is ours to adapt)
  components/brand/        BrandLockup (typographic placeholder until the logo exists)
  i18n/                    init, chooseLanguage, locales/{en,th,vi}.json (UI strings)
  lib/                     gsap.ts, motion.ts, utils.ts (cn), text.ts (segmentWords)
  hooks/  styles/  assets/{geo,illustrations,textures}/
scripts/                   build-geo.sh, check-content.mjs
```

- Features expose a public API through `index.ts`; import from the feature root, not its internals.
- Use the `@/` alias for anything outside the current folder.
- Components: function components, named exports, PascalCase files. Hooks: `useX.ts`. One component per file unless trivially small.

## 4. Content guardrails (client requirements — zero tolerance)

These come from the client brief and apply to **all three languages, all text, alt text, comments shown to users, file names of assets, and images**.

1. **Steam, never smoke.** Use "steam / hơi nước / làn hơi / ไอน้ำ". Never "smoke, smoky, khói, ควัน" — not in copy, not in alt text, not in UI labels.
2. **No bamboo** (bamboo / tre / cây tre / trúc / ไผ่) in text or imagery. The proper noun **"Phở cuốn Trúc Bạch"** is the only allowed exception.
3. **No UNESCO claim.** Never say or imply phở is UNESCO heritage. Allowed wording only: Phở Hà Nội and Phở Nam Định are **national intangible cultural heritage of Vietnam**; "A dossier for UNESCO is being prepared" (key `heritage.unescoDossier` only). Never apply the heritage claim to other dishes.
4. **Bangkok imagery:** no religious or royal symbols (temples, Buddha images, monks, royal portraits/emblems, Grand Palace).
5. **Territory:** the map **must always render Quần đảo Hoàng Sa and Quần đảo Trường Sa** as part of Vietnam, labelled in every language, at every zoom level and breakpoint. Use "Biển Đông / East Sea". Never "South China Sea", "Biển Nam Trung Hoa", "ทะเลจีนใต้". Never use Natural Earth or HDX island geometry. If you are about to simplify, clip or hide map geometry, verify the islands survive.
   - *Owner decision 2026-12-11 (pending client confirmation against brief G6):* no corner inset boxes. When the camera zooms into a province the archipelagos may leave the frame; whenever they are in frame (whole-country views, the East Sea leg) they render in place with labels. Do not re-add corner insets without the owner's go-ahead.
6. **Don't invent facts.** Dish history and origin claims are contested. Placeholder copy must be clearly marked as placeholder (`[placeholder]` in the string, or `status: 'placeholder'` on assets) and stay generic. Never fabricate quotes, dates, statistics, or sources.
7. **Provinces use the post-1 July 2025 34-province scheme.** e.g. Phở Nam Định → Ninh Bình (37), Phở Tráng Kìm → Tuyên Quang (08). Copy says "Nam Định (now part of Ninh Bình province)". See architecture §9.1.

`npm run check:content` enforces 1–3, 5 (words), key parity and NFC. Rule 4 and image content are enforced by asset review metadata — no asset becomes `status: 'final'` without it.

## 5. i18n (en / th / vi)

- Languages: `en` (primary, fallback), `th`, `vi`. Lockup order: **English · ภาษาไทย · Tiếng Việt**. Persisted in `localStorage['pho-thai.lang']`.
- **No hard-coded user-facing strings in components.** Everything goes through `t()` / `<Trans>`. The only exception is the language gate, which shows each option in its own language.
- UI strings: `src/i18n/locales/{en,th,vi}.json`. Editorial text: `src/content/locales/{en,th,vi}/*.json`. `en` is the reference shape; all three files must have identical keys.
- All strings **Unicode NFC**. Vietnamese names keep full diacritics in every language ("Phở Nam Định", never "Pho Nam Dinh"). Inside en/th text, wrap Vietnamese names in `<span lang="vi">`.
- Elements whose language differs from the page get a `lang` attribute.
- Thai strings written by an agent are **drafts**: keep them simple and note them for native review in your report.
- After a language change: `await document.fonts.ready` then `ScrollTrigger.refresh()`.

## 6. Typography

- Display: **Playfair Display Variable**. Body/UI: **Be Vietnam Pro** (300–700). Thai fallbacks: Noto Serif Thai / Noto Sans Thai Variable, switched via `:root:lang(th)` font variables — never by per-component font classes.
- Use `font-display` / `font-sans` utilities; do not introduce new font families.
- Vietnamese: display line-height ≥ 1.05, body ≥ 1.5; text masks get `padding-block: 0.12em` so stacked diacritics (Ấ, Ở, Ỗ) are not clipped.
- Thai: line-height 1.6–1.8, **no letter-spacing, no uppercase, no italics**.

## 7. Design system

- Light theme only: **"steam over watercolor paper"** — elegant, simple, refined; not flashy, not gloomy. The silky steam is the signature.
- **Use tokens only** (`bg-paper`, `text-ink`, `text-jade-deep`, `bg-copper-deep`…; architecture §8.2). No raw hex values or arbitrary Tailwind colours in components.
- Text colours: `ink` / `ink-soft` for body; `jade-deep` for links & focus; `copper-deep` for primary buttons. Light pigments (`steam`, `jade-wash`, `broth`, `peach`) are **fills only, never text**.
- No heavy shadows (max soft 24px blur at ~6% ink), hairlines `ink/10`, generous whitespace, text max width `68ch`.
- Mobile-first; test 360px, 768px, 1280px, 1920px widths.

## 8. Animation rules

- Import GSAP **only from `@/lib/gsap`** (it registers every plugin once). Never `gsap.registerPlugin` elsewhere.
- Animate only inside `useGSAP(() => {…}, { scope: ref, dependencies: [...] })`. No `gsap` calls in render or bare `useEffect`.
- Branch with `gsap.matchMedia()` using `MOTION_QUERIES` from `@/lib/motion`. **Every animation needs a reduced-motion path** where content is fully visible and usable.
- ScrollTrigger: give each an `id`; `invalidateOnRefresh: true` when values depend on layout; never commit `markers: true`. Prefer CSS `position: sticky` + `scrub` over `pin: true`.
- Lenis drives smooth scroll via the GSAP ticker; created only when motion is allowed.
- Motion feel: reveals `power1.out`/`sine.out` 1.2–2s; ambient loops `sine.inOut` 8–14s; scrub `1`. **No elastic/bounce** except the dewdrop condense (`EASE.dewdrop`).
- Steam budget: at most **2 SVG-filtered (feTurbulence/feDisplacementMap) elements on screen**; disable wisps when `isLowEndDevice()` or reduced motion.
- Thai text: **never split by chars**; split by words via `Intl.Segmenter` (`segmentWords` in `lib/text.ts`) or by lines.
- Split text containers keep `aria-label` with the full string; generated pieces are `aria-hidden`.
- Heavy modules (map, WebGL backgrounds) are lazy-loaded (`React.lazy`).

## 9. Accessibility & performance

- Semantic landmarks, one `h1` per page, visible focus ring (`ring-jade-deep`), keyboard-operable map (provinces focusable with labels), the gate is a proper modal dialog.
- Decorative SVG/steam: `aria-hidden="true"`. Meaningful images: localized alt text.
- WCAG AA contrast using the token pairs in architecture §8.2.
- Images: WebP/AVIF, explicit width/height, `loading="lazy"` below the fold. Geo files imported with `?url` from `src/assets/geo/`.

## 10. Working rules for agents

- Stay inside the files/folders your task owns. If you need a change in a file another agent owns, **report it** rather than editing.
- Don't touch `../tools/`, `../docs/` (except when the task is docs), `../infra/`, or generated shadcn files beyond theming.
- Don't run `npm install` of new packages without a stated reason; never commit secrets or API keys.
- Missing assets (logo, illustrations, photos, final copy) are **expected**: use clearly labelled placeholders at final aspect ratios, never stock images of unknown licence, never AI images presented as final.
- Finish with: what you built, files touched, check results (build/lint/check:content), what's placeholder, what needs human review (esp. Thai text and any factual claims).
