# Architecture — Phở Việt (English / Thai / Vietnamese)

A scroll-driven cultural travelogue about **phở dishes and the regions they come from** (8 confirmed dishes + 1 proposed, see [content-brief.md](./content-brief.md)).
Its centrepiece is a **watercolor interactive map of Vietnam that always renders the Hoàng Sa and Trường Sa archipelagos as Vietnamese territory**, with warm-white steam drifting from one dish region to the next.
The UI is available in **English** (primary, as in the logo lockup), **ภาษาไทย** and **Tiếng Việt**. The visitor chooses one on the first visit.

Inspired by FŪDO 風土 (see [reference-analysis.md](./reference-analysis.md)). We borrow ideas, not their code, photos or copy.

Related docs: [content-brief.md](./content-brief.md) · [implementation-plan.md](./implementation-plan.md) · [cloner-assessment.md](./cloner-assessment.md) · [reference-analysis.md](./reference-analysis.md)

---

## 1. Overview

```mermaid
flowchart LR
  subgraph Browser
    Gate[Language gate<br/>en / th / vi] --> App
    App --> Router[react-router v7]
    Router --> Home[Home: journey page]
    Home --> Hero & Intro & Journey[Map journey<br/>pinned SVG map + chapters] & Outro
    Journey --> MapFeat[features/map<br/>d3-geo + SVG]
    Journey --> Content[content/<br/>dishes JSON]
    App --> I18n[react-i18next<br/>en / th / vi]
    App --> Motion[lib/gsap<br/>GSAP + ScrollTrigger + SplitText<br/>+ Lenis]
  end
  subgraph Build
    Raw[Province GeoJSON<br/>34 units, 2025] --> Mapshaper[mapshaper<br/>merge · simplify · clip] --> Topo[vn-34.topo.json<br/>archipelagos.topo.json]
  end
  Topo --> MapFeat
  subgraph Deploy
    Vite[vite build → dist/] --> Nginx[nginx:alpine container<br/>infra/]
  end
```

It is a static single-page app with no backend. All content is versioned JSON in the repo. The only runtime fetches are
code-split chunks, the TopoJSON files, images and video.

## 2. Tech stack and rationale

| Concern | Choice | Why |
|---|---|---|
| Build / dev | **Vite 8 + React 19.3 + TypeScript 7** (lint: oxlint) | Fast HMR and simple static output for nginx. We do not need SSR (no SEO-critical dynamic data; prerendering can be added later). |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`, CSS-first `@theme`) | Tokens live in CSS variables, so per-language font switching becomes one variable override. Same utility vocabulary as the reference. |
| Components | **shadcn/ui** (CLI 4.24, `radix-nova` style, `components.json`) used as the *registry client* for **React Bits** (installed: SplitText, BlurText) and **21st.dev** (currently blocked: its registry returns 403 without an API key, see §7.2) | One CLI (`npx shadcn add …`) pulls source code into `src/components/*`. We own and edit the code; there is no runtime UI dependency lock-in. |
| Motion | **GSAP 3.15** (`gsap`, `@gsap/react`, installed): ScrollTrigger, SplitText, DrawSVGPlugin, MorphSVGPlugin, Observer. Optionally **Lenis** for smooth scroll | Every GSAP plugin has been free since 3.13. ScrollTrigger `scrub` + pinning is exactly what the reference uses. `useGSAP` gives automatic cleanup in React. |
| i18n | **i18next + react-i18next** (+ `i18next-browser-languagedetector`) | Mature, supports namespaces/lazy loading and `<Trans>` for inline markup such as `lang="vi"` spans inside Thai text. |
| Map | **d3-geo + topojson-client**, rendered to **SVG** | Small (≈15 KB gz), and gives accessible and focusable DOM nodes per province, CSS/GSAP-animatable paths and crisp scaling. 34 provinces at about 3–5k vertices total is well within SVG's comfort zone. |
| Map data prep | **mapshaper** (build-time CLI) | Merge, simplify (`keep-shapes` so islets survive), clip and TopoJSON-encode in one command. |
| Fonts | **Fontsource** self-hosted (`@fontsource/*`) | No Google CDN at runtime, and `unicode-range` subsets mean Thai glyphs only download for Thai text. |
| Serving | **Docker multi-stage → nginx:stable-alpine** (`infra/`) | Static files, SPA fallback, immutable caching of hashed assets, `/healthz`. |

`motion` (Framer Motion) is in `package.json` because some 21st.dev components depend on it. The rule is in §7.

## 3. Folder structure

```
Pho-Thai/
├── frontend/                     # the product (Vite app)
│   ├── scripts/
│   │   ├── build-geo.sh          # source GeoJSON → TopoJSON (see §6.3); run manually, output committed
│   │   └── check-content.mjs     # guardrail lint: banned terms, key parity, NFC, asset review (§9.4)
│   ├── data/geo/raw/             # downloaded source GeoJSON (gitignored, re-fetchable)
│   ├── public/                   # favicon, og-image, robots.txt (non-hashed files only)
│   └── src/
│       ├── main.tsx, App.tsx     # providers + routes
│       ├── i18n/                 # index.ts (init, storage key), locales/{en,th,vi}.json (UI strings)
│       ├── content/              # editorial data: dishes.ts, locales/{en,th,vi}/dishes.json (long text)
│       ├── features/
│       │   ├── language-gate/    # first-visit chooser + header switcher
│       │   ├── map/              # VietnamMap, projection hooks, archipelagos, insets, tooltips
│       │   └── journey/          # scroll orchestration: chapter registry, lat rail, transit counters
│       ├── sections/             # page sections: Hero, Intro, Chapter, Transit, Outro
│       ├── components/
│       │   ├── ui/               # shadcn primitives (button, sheet, dialog, tooltip…)
│       │   ├── reactbits/        # React Bits (SplitText, BlurText, …) — installed via shadcn CLI
│       │   └── 21st/             # 21st.dev components (none yet — registry needs API key, §7.2)
│       ├── lib/                  # utils.ts (cn), gsap.ts (plugin registration), motion.ts (reduced-motion helpers)
│       ├── hooks/                # useActiveChapter, useResizeObserver, useLang…
│       ├── styles/               # fonts.css, tokens (imported by index.css)
│       └── assets/
│           ├── geo/              # vn-34.topo.json, archipelagos.topo.json (imported with ?url → hashed)
│           ├── illustrations/    # watercolor dish/region art (placeholders until commissioned art lands)
│           └── textures/         # paper grain, pigment blooms, washes
├── docs/                         # this documentation (+ references/ moodboards)
├── infra/                        # Dockerfile, nginx.conf, docker-compose.yml
└── tools/                        # third-party helpers, NOT part of the build
    ├── ai-website-cloner-template/   # pristine; see cloner-assessment.md
    ├── ui-ux-pro-max-skill/          # design-intelligence skill (search.py)
    └── fudo-study/                   # (optional, gitignored) throwaway reference clone
```

**Geo files: `src/assets/geo` + `?url` rather than `public/`.** Importing with `import topoUrl from '@/assets/geo/vn-34.topo.json?url'`
gives a content-hashed URL under `/assets/`, which the existing nginx rule caches as `immutable`, and Vite will not inline
it into JS. If you prefer `public/geo/`, version the filename (`vn-34.v1.topo.json`) and add a long-cache nginx rule for `/geo/`.

## 4. Frontend architecture

### 4.1 Routing

The current scaffold has a single catch-all route behind the gate. Target route table:

| Path | Element | Notes |
|---|---|---|
| `/` | `<LangRedirect>` | If a language is stored → `/<lang>`. Otherwise show the gate. |
| `/:lang` (`en`\|`th`\|`vi`) | `<HomePage>` | The whole journey: hero → intro → map journey (one chapter per dish) → outro |
| `/:lang/dish/:id` | `<DishPage>` (phase 5+) | Deep-linkable dish detail. The map's "explore" mode links here. |
| `/:lang/about` | `<AboutPage>` | Credits, data sources and licences (required attributions, see §6.2) |
| `*` | 404 → `/:lang` | |

**Language in the URL (recommended).** Putting the language in the path (`/en`, `/th`, `/vi`) makes links shareable in the right language, enables
`hreflang`, and lets i18next detect from `path` first and then `localStorage`. The scaffold currently detects from `localStorage` only (key
`pho-thai.lang`). That works for v1, and the path prefix can be adopted in Phase 3 without touching components.

### 4.2 Page sections (home)

```
<SiteHeader>        brand lockup (EN + TH + VI) · dish index (sheet on mobile) · language switch (EN | TH | VI)
<LatitudeRail>      fixed right: N 23.4° … N 8.6° marker + live readout (decorative, aria-hidden)
<HeroSection>       rice husk → noodle ribbons → broth pot, silky steam (§7.5) + "Phở" + tagline
<IntroSection>      pinned statement revealed word-by-word (SplitText; Thai via Intl.Segmenter)
<JourneySection>    pinned <VietnamMap mode="journey"> as the stage; chapters scroll over it
   <Chapter id="pho-trang-kim"> … <Transit> (steam trail) … <Chapter id="pho-vit-quay-cao-bang"> … (north → south, §9.1)
<ExploreSection>    the same map in mode="explore": hover/focus/click any of the 34 provinces; dish provinces are highlighted
<OutroSection>      full-country frame incl. Hoàng Sa & Trường Sa, heritage note (§9.3), credits, data sources
```

### 4.3 Feature modules

| Module | Owns | Public API |
|---|---|---|
| `features/language-gate` | First-visit full-screen chooser, `LanguageSwitch` for the header, persistence | `<LanguageGate onChosen>`, `<LanguageSwitch>`, `chooseLanguage(lng)` (in `i18n/`) |
| `features/map` | Loading TopoJSON, projection/fit, rendering provinces + archipelagos + insets + pins, hover/focus/selection state, camera (zoom-to-region) | `<VietnamMap mode activeRegionId onSelect>`, `useMapCamera()`, `ARCHIPELAGOS` |
| `features/journey` | Chapter registry (dish order, anchors), ScrollTrigger orchestration, active dish → map camera, steam trail, lat rail, transit counters | `<Journey>`, `useActiveChapter()` |
| `features/steam` | Silky steam primitives: ribbons, wisps, dewdrops, washes (§7.5) | `<SteamRibbons>`, `<Wisp>`, `<Dewdrop>`, `<Wash>` |
| `content/` | Typed dish data + localized long-form text | `dishes`, `useDishText(id)` |

State stays local. A small React context (`JourneyContext`) shares `activeDishId` between the scroll orchestration and the map.
We do not need a global store.

## 5. Internationalisation (en / th / vi)

The brand lockup uses **English as the primary language, with Thai and Vietnamese alongside it**. The site therefore supports **three languages: `en`, `th`, `vi`**.
This replaces the earlier vi/th-only plan. The current scaffold still has only `vi`/`th` and must be extended (see implementation plan, Phase 3).

### 5.1 First visit, persistence and switching

```mermaid
flowchart TD
  A[Visit /] --> B{pho-thai.lang in localStorage?}
  B -- yes --> C[redirect /en, /th or /vi]
  B -- no --> D[LanguageGate<br/>three options, each in its own script:<br/>'English' · 'ภาษาไทย' · 'Tiếng Việt']
  D -->|choose| E[chooseLanguage: localStorage.setItem + i18n.changeLanguage]
  E --> F[html lang=en|th|vi → font variables switch]
  F --> C
  C --> G[Header LanguageSwitch EN | TH | VI → same flow, keeps current chapter]
```

- The gate is a full-screen dialog (`role="dialog"`, `aria-modal`, focus trapped). It shows three options in lockup order: **English · ภาษาไทย · Tiếng Việt**. Each option is labelled
  in its own language and has its own `lang` attribute (`en`/`th`/`vi`), so it renders in the right font and screen readers use the right voice.
  `navigator.language` only **pre-highlights** an option (`vi*` → vi, `th*` → th, anything else → en), and the visitor still confirms.
- `supportedLngs: ['en','th','vi']`, **`fallbackLng: 'en'`** (the brand's primary language). The scaffold currently falls back to `vi`, so change it.
- Persistence: `localStorage['pho-thai.lang']` (already implemented). If storage is unavailable (private mode), the choice lasts for the session.
- Switching later: the header `LanguageSwitch` (shadcn `ToggleGroup`, `EN | TH | VI`) calls `chooseLanguage`. Then: (1) remember the active chapter id, (2) wait for `i18n.changeLanguage`,
  (3) `await document.fonts.ready`, (4) `ScrollTrigger.refresh()`, because text reflow changes section heights, (5) scroll back to the
  remembered chapter. Without step 4, pinned sections drift after a language change.
- `i18n.on('languageChanged')` sets `<html lang>` (already in the scaffold) and should also set `document.title` and the meta description.

### 5.2 Keys, namespaces and translation workflow

UI strings stay in `src/i18n/locales/{en,th,vi}.json` (the scaffold uses a single `translation` namespace, which is fine for UI). Long-form editorial
text lives in `src/content/locales/{en,th,vi}/dishes.json`. It is loaded lazily per language with `import()`.

```jsonc
// i18n/locales/en.json — UI only, nested by feature
{
  "gate":   { "title": "Choose your language", "continue": "Continue" },
  "nav":    { "chapters": "Chapters", "changeLanguage": "Change language" },
  "map":    { "title": "Map of Vietnam", "hoangSa": "Hoàng Sa Archipelago", "truongSa": "Trường Sa Archipelago",
              "bienDong": "East Sea (Biển Đông)", "insetHoangSa": "Hoàng Sa Archipelago (Đà Nẵng City)",
              "insetTruongSa": "Trường Sa Archipelago (Khánh Hòa Province)", "selectProvince": "Select {{name}}" },
  "journey":{ "transit": "{{from}} → {{to}} — the steam drifts south", "km": "km" },
  "topics": { "broth": "broth", "noodle": "noodles", "herbs": "herbs", "craft": "craft", "heritage": "heritage" },
  "heritage": { "nationalIch": "National intangible cultural heritage of Vietnam", "unescoDossier": "A dossier for UNESCO is being prepared." }
}
```

Rules:
- Keys are English camelCase and grouped by feature. Never build keys dynamically from user data. Use `t('dishes.' + id)` only for ids from the content registry.
- TypeScript key safety: `declare module 'i18next' { interface CustomTypeOptions { resources: { translation: typeof en } } }`. `en.json` is the reference shape.
- `npm run check:content` (see §9.4) fails if the three locale files have different key sets, if any string is empty or not NFC, or if any banned term appears.
- **Source language**: editorial content is written in **Vietnamese** (closest to the sources), then translated to **English** and **Thai** by native or fluent translators. UI microcopy can be authored in English first.
- **Proper nouns**: Vietnamese dish and place names keep their diacritics in *all three* languages: "Phở Nam Định", never "Pho Nam Dinh". Thai adds a Thai gloss: `เฝอนามดิ่ญ (Phở Nam Định)`.
  Inside English or Thai text, wrap Vietnamese names in `<span lang="vi">` via `<Trans components={{ vi: <span lang="vi" /> }}>`.
- All content strings must be **Unicode NFC** (precomposed). NFD text breaks char-splitting animations and can render detached diacritics.
- Bilingual mono-style labels, in the style of the reference (`history — 歴史`), become trilingual-aware: show the active language first, then the Vietnamese term, e.g. `broth — nước dùng` or `น้ำซุป — nước dùng`.
  The second half is decorative and gets `aria-hidden`.
- Territorial names in Thai and English are reviewed by a translator against the glossary (§9.4): Vietnamese name kept, **Biển Đông / East Sea**, never "South China Sea".
  The scaffold's Thai labels are `หมู่เกาะหว่างซา (Hoàng Sa)` / `หมู่เกาะเจื่องซา (Trường Sa)`.

### 5.3 Fonts by language

The direction is refined and elegant (watercolor, silky steam), so we use **one serif display family and one sans body family that both cover Latin and Vietnamese**,
and add Thai companions. This keeps the English lockup and Vietnamese names visually identical. All four families are **already installed** via Fontsource.

| Role | `en` | `vi` | `th` | Notes |
|---|---|---|---|---|
| Display (titles, dish names, the big "Phở") | **Playfair Display** (variable, italic) | **Playfair Display** (Vietnamese subset) | **Playfair Display → Noto Serif Thai** | High-contrast editorial serif that matches the moodboard's refinement. Thai has no italic or uppercase, so Thai titles get hierarchy from size and weight |
| Body / UI | **Be Vietnam Pro** (300–700) | **Be Vietnam Pro** (by Vietnamese designers Lâm Bảo, Tony Le, ViệtAnh Nguyễn) | **Be Vietnam Pro → Noto Sans Thai** | Be Vietnam Pro has no Thai glyphs, so Thai falls through to Noto Sans Thai while Latin and Vietnamese names stay in Be Vietnam Pro. That avoids mixed fonts *within* "Phở". If the mix looks uneven, **Anuphan** (Thai + Latin + Vietnamese in one family) is the alternative |
| Small labels / numerals | Be Vietnam Pro, `tabular-nums`, small caps or tracking | same | Thai body font, no tracking | No separate mono font: an earlier Phudu/mono idea was dropped because poster and technical faces conflict with the refined direction |

Implementation with Tailwind v4 (utilities compile to `var(--font-*)`, so overriding the variable switches every utility):

```css
/* index.css */
@theme {
  --font-sans:    "Be Vietnam Pro", ui-sans-serif, system-ui, sans-serif;
  --font-display: "Playfair Display Variable", "Be Vietnam Pro", Georgia, serif;
}
:root:lang(th) {
  --font-sans:    "Be Vietnam Pro", "Noto Sans Thai Variable", sans-serif;
  --font-display: "Playfair Display Variable", "Noto Serif Thai Variable", serif;
}
:lang(th) { line-height: 1.7; letter-spacing: 0 !important; }   /* Thai: tall stacked marks, no tracking */
```

Typography rules:
- **Vietnamese**: display leading ≥ 1.05 and body ≥ 1.5. Stacked marks (Ấ, Ẩ, Ỗ, Ở) get clipped by tight leading combined with `overflow:hidden` line masks, so add `padding-block: 0.12em` to SplitText line masks.
- **Thai**: body line-height 1.6–1.8, no letter-spacing, no `uppercase`. Never split Thai by spaces or chars (see §7.3). Noto Serif Thai is lower-contrast than Playfair, so tune Thai title sizes with `:lang(th)` rules in the styleguide.
- **English**: same families as Vietnamese, so a mixed line such as "Phở Nam Định — Nam Định-style phở" sets in one voice.
- Preload only Be Vietnam Pro 400 (latin + vietnamese subsets). Everything else is `font-display: swap`. Thai files are fetched only when Thai glyphs render (`unicode-range`).
- **Logo lockup** (EN primary + TH + VI): no logo files exist yet. Until they arrive, use a typographic placeholder: "Phở" in Playfair Display, the English line beneath it, and the Thai and Vietnamese lines smaller. Keep it in one component (`<BrandLockup>`) so the real SVG can replace it in one place.

## 6. Map architecture

### 6.1 Requirements

1. All **34 provincial-level units** (post-1 July 2025 structure).
2. **Hoàng Sa (Paracel) and Trường Sa (Spratly) are always drawn, labelled and treated as Vietnamese**: Hoàng Sa as part of
   **TP. Đà Nẵng** (đặc khu Hoàng Sa) and Trường Sa as part of **tỉnh Khánh Hòa** (đặc khu Trường Sa). They are never cropped out on any
   breakpoint. Where the frame cannot fit them at true position, they appear in **insets**, the convention used on Vietnamese
   national maps. Other offshore islands (Phú Quốc, Côn Đảo, Bạch Long Vĩ, Cồn Cỏ, Lý Sơn) must survive simplification too.
   Vietnamese regulations on map publication require national maps to show both archipelagos. Treat this as a hard acceptance criterion, not a style choice.
3. Dish → region mapping: each journey chapter is a dish with one province code (§9.1), a pin (dewdrop) and a steam-trail waypoint.
4. Scroll-driven "camera" (journey mode) **and** direct interaction (explore mode: hover/focus/click).
5. Accessible, mobile-friendly, fast (< 40 KB gz of geo data).

### 6.2 Data sources (researched 2026-12-08)

The 2025 reform: **Resolution 202/2025/QH15** merged 63 provincial units into **34** (28 provinces + 6 centrally-run cities:
Hà Nội, Hải Phòng, Huế, Đà Nẵng, TP. Hồ Chí Minh, Cần Thơ), **effective 1 July 2025**. District level was abolished (two-tier: province → commune/ward/special zone).
**Use the 34-province level.** Phở geography is province and city scale, and commune-level data (≈3,300 units) adds ~50 MB of source for no storytelling value.
Where a story is about a *former* province (Nam Định is now part of Ninh Bình, Quảng Nam part of Đà Nẵng, Tiền Giang part of Đồng Tháp, Hà Giang part of Tuyên Quang),
record that in the content's `formerProvinces` and say it in the copy ("Nam Định, nay thuộc tỉnh Ninh Bình").

| Source | Level / year | Hoàng Sa & Trường Sa | Licence | Verdict |
|---|---|---|---|---|
| **[thanglequoc/vietnamese-provinces-database](https://github.com/thanglequoc/vietnamese-provinces-database)** → `json/geojson/<code>_<slug>/<code>_<slug>.geojson` | 34 provinces (+ wards), official 2025 codes (`01` Hà Nội … `96` Cà Mau), fields `code, name, nameEn, codeName, areaKm2` | **Included**: Đà Nẵng's MultiPolygon reaches 112.74°E (Hoàng Sa), Khánh Hòa's reaches 117.83°E / 7.18°N (Trường Sa), and HCMC includes Côn Đảo | **MIT** (repo). Geometry is derived from the *Vietnam Administrative Units Reference Map* (NXB Tài nguyên Môi trường và Bản đồ Việt Nam) | **Primary source.** Verified by download: all 34 files, 7.8 MB total |
| [nguyenduy1133/Free-GIS-Data](https://github.com/nguyenduy1133/Free-GIS-Data) → `Vietnam Administrative Divisions (Post-2025)/Provinces.geojson` (+ `.shp`), plus a Pre-2025 63-province file "included_Paracel_SpratlyIslands" | 34 provinces, fields `Ma, TinhThanh, SapNhap (merged-from), Loai, Dtich_km2, DanSo_ng` | Included (in Đà Nẵng / Khánh Hòa), with denser island detail | **No licence file.** The README says "free of charge for public use", cite the repo | Useful for cross-checks and the `SapNhap` merger text. **Defects found**: feature `Ma=31` is mislabelled "Lạng Sơn" but is actually Đồng Tháp (bbox 105.2–106.8°E, 10.1–11.0°N), and **Côn Đảo is missing** from TP. HCM. Not recommended as primary |
| [HDX / OCHA COD-AB `cod-ab-vnm`](https://data.humdata.org/dataset/cod-ab-vnm) | Admin1 = 34, Admin2 = 3,317, Feb 2026. Source agency is the Vietnamese Department of Surveying, Mapping and GI | **Modelled as separate non-Vietnam units** `XPI "Paracel Islands"` / `XSI "Spratly Islands"` (adm0), with very coarse geometry (67 / 125 vertices) | CC BY-IGO | **Do not use for the islands.** Acceptable for cross-checking mainland boundaries |
| Natural Earth / world-atlas / most "world countries" TopoJSON | country level | Paracels and Spratlys are either omitted or attributed as disputed/other | Public domain | **Do not use.** The reference itself uses Natural Earth for Japan, which is the trap to avoid |
| AWS Terrain Tiles (Mapzen terrarium), [registry.opendata.aws/terrain-tiles](https://registry.opendata.aws/terrain-tiles/) | DEM raster | n/a | Open data, **attribution required** (SRTM, GMTED, ETOPO1 …) | Optional: precomputed contour lines for the reference-style topographic texture (Phase 6 stretch) |

Required attributions (put on `/about` and in the footer):
"Ranh giới hành chính: thanglequoc/vietnamese-provinces-database (MIT), dựa trên Bản đồ hành chính Việt Nam — NXB TN-MT & Bản đồ VN."
Add a terrain-tiles attribution if contours are used.

### 6.3 Data pipeline (build time)

```mermaid
flowchart LR
  A[34 × province GeoJSON<br/>thanglequoc, 7.8 MB] -->|curl| B[data/geo/raw/]
  B -->|mapshaper -merge-layers<br/>-each slug · -filter-fields<br/>-simplify 8% weighted keep-shapes · -clean| C[vn-34.topo.json<br/>~69 KB · ~26 KB gz]
  B -->|Đà Nẵng: -clip bbox HS<br/>Khánh Hòa: -clip bbox TS<br/>-simplify 30% keep-shapes| D[archipelagos.topo.json<br/>~16 KB · ~7 KB gz]
  C & D --> E[src/assets/geo/ → import ?url]
  E --> F[topojson.feature → d3.geoPath → SVG]
```

`frontend/scripts/build-geo.sh` (prototyped and verified on 2026-12-08 with mapshaper 0.8.21: 34/34 features, both archipelagos and Côn Đảo retained):

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=https://raw.githubusercontent.com/thanglequoc/vietnamese-provinces-database/master/json/geojson
RAW=data/geo/raw; OUT=src/assets/geo; mkdir -p "$RAW" "$OUT"
PROVS="01_ha_noi 04_cao_bang 08_tuyen_quang 11_dien_bien 12_lai_chau 14_son_la 15_lao_cai 19_thai_nguyen
20_lang_son 22_quang_ninh 24_bac_ninh 25_phu_tho 31_hai_phong 33_hung_yen 37_ninh_binh 38_thanh_hoa 40_nghe_an
42_ha_tinh 44_quang_tri 46_hue 48_da_nang 51_quang_ngai 52_gia_lai 56_khanh_hoa 66_dak_lak 68_lam_dong 75_dong_nai
79_ho_chi_minh 80_tay_ninh 82_dong_thap 86_vinh_long 91_an_giang 92_can_tho 96_ca_mau"
for p in $PROVS; do [ -f "$RAW/$p.geojson" ] || curl -fsSL -o "$RAW/$p.geojson" "$SRC/$p/$p.geojson"; done

# 1) all provinces (islands stay inside Đà Nẵng / Khánh Hòa geometries)
npx mapshaper -i "$RAW"/*.geojson combine-files \
  -merge-layers name=provinces \
  -each 'slug=codeName.replace(/_/g,"-")' \
  -filter-fields code,slug,name,nameEn \
  -simplify 8% weighted keep-shapes -clean \
  -o format=topojson quantization=1e5 id-field=code "$OUT/vn-34.topo.json"

# 2) higher-detail archipelago layer for insets / emphasis
npx mapshaper -i "$RAW/48_da_nang.geojson"   -clip bbox=110.8,15.5,113.2,17.4 -each 'id="hoang-sa",parent="48"'  -filter-fields id,parent -o "$RAW/hs.geojson"
npx mapshaper -i "$RAW/56_khanh_hoa.geojson" -clip bbox=111,6,118.5,12.5      -each 'id="truong-sa",parent="56"' -filter-fields id,parent -o "$RAW/ts.geojson"
npx mapshaper -i "$RAW/hs.geojson" "$RAW/ts.geojson" combine-files -merge-layers name=archipelagos \
  -simplify 30% keep-shapes -o format=topojson quantization=1e6 "$OUT/archipelagos.topo.json"
```

Post-processing notes:
- Normalise display names in **our** i18n content, not in the geo file. The source spells "Khánh Hoà" (old tone placement). Our copy uses "Khánh Hòa", and the label comes from `t('provinces.56')`, not from geometry properties.
- The TopoJSON `id` is the official province code. It is the join key to `Dish.provinceCode` in `content/dishes.ts`.
- Commit the outputs (they are small). Gitignore `data/geo/raw/`. Re-run the script only when the source changes.
- Add a unit test that decodes the TopoJSON and asserts: 34 features; Đà Nẵng bbox maxX > 112.5; Khánh Hòa bbox maxX > 117.5 and minY < 8; HCMC minY < 8.8 (Côn Đảo).

### 6.4 Projection and layout

- `d3.geoMercator()` fitted with `projection.fitExtent([[pad, pad], [w - pad, h - pad]], fitTarget)`. Distortion is negligible at 7–23°N.
- **Landscape and desktop (aspect ≥ 1)**: `fitTarget` = all provinces, including both archipelagos at their true positions (≈102–118°E × 7–23.4°N, roughly square).
  The East Sea is a visible part of the composition, labelled **Biển Đông**.
- **Portrait and mobile**: `fitTarget` = mainland only (filter out the clipped archipelago parts), so the S-shape fills the screen. The **archipelagos render in two inset frames**
  in the sea area to the right of the central and southern coast. Each inset has its own `geoMercator().fitExtent` on `archipelagos.topo.json`, a thin
  `jade-deep` hairline frame and a label ("Quần đảo Hoàng Sa (TP. Đà Nẵng)"). Insets are never optional: they are rendered whenever the archipelagos are outside the main frame.
- Islands at national scale are sub-pixel, so draw each archipelago's features with a **minimum visual size**: polygons plus a soft dot/halo marker at each island-group centroid, plus the label.
  On province hover or selection of Đà Nẵng or Khánh Hòa, the matching archipelago highlights together with the mainland part (same `data-code`).
- Recompute the projection with a `ResizeObserver` on the map container, memoised per `(width, height, layout)`, and generate `d` strings with `d3.geoPath(projection)`.

### 6.5 Rendering

```tsx
<svg viewBox={`0 0 ${w} ${h}`} role="group" aria-labelledby="map-title">
  <title id="map-title">{t('map.title')}</title>
  <defs> clipPath(country) · filters(glow) · pattern(steam/grain) </defs>
  <g className="sea" />                         {/* gradient rect, Biển Đông label */}
  <g className="contours" aria-hidden />        {/* optional precomputed topo lines, clipped to land */}
  <g className="camera" ref={cameraRef}>        {/* GSAP animates this transform */}
    <g className="provinces">{features.map(f => <path key={f.id} d={...} data-code={f.id} … />)}</g>
    <g className="archipelagos">…</g>           {/* emphasised island drawing + halos */}
    <g className="pins">…</g>                    {/* dish/place pins of active chapter */}
    <g className="labels">…</g>                  {/* province + archipelago labels, lang-aware font */}
  </g>
  <g className="insets">…</g>                    {/* portrait only; outside the camera group */}
</svg>
```

- Province strokes use `vector-effect: non-scaling-stroke`, so outlines stay hairline when the camera zooms.
- Styling is CSS-driven via data attributes (`[data-state=active]`, `[data-hover]`). GSAP only animates the camera transform, pin entrances and DrawSVG outline reveals.
- Labels are HTML-in-SVG `<text>` with `font-family: var(--font-sans)`, so they switch with the language. Thai labels use a separate key (`provinces.48` → "ดานัง (Đà Nẵng)").

### 6.6 Interaction and animation

| Mode | Input | Behaviour |
|---|---|---|
| **Journey** (pinned behind chapters) | scroll | Each chapter (dish) has a `provinceCode`. `useMapCamera` computes the union bounds via `path.bounds()` → `{k, x, y}`. A ScrollTrigger per chapter (`start: 'top center'`, `end: 'bottom center'`) tweens the camera proxy toward that chapter (`scrub: 0.7`, similar in feel to the reference). The active province gets a watercolor `broth` wash (mask bleed-in), its dewdrop pin condenses, and the **steam trail** draws from the previous dish to this one (§7.5). On the Huế → Pleiku transit and in the outro the camera frames Hoàng Sa and Trường Sa too. |
| **Explore** | pointer / touch / keyboard | Hover or focus → highlight + tooltip (shadcn `Tooltip`/`HoverCard`) with the province name and signature dish. Click / Enter → select → bottom `Sheet` on mobile, side panel on desktop, with the dish content (or "no featured dish yet" for other provinces) and a link to `/:lang/dish/:id`. Esc clears the selection. |
| Ambient | time | Slow wisps over the active region (≤ 2 filtered elements), paper grain, an optional DrawSVG coastline reveal on first entry. Paused under reduced motion. |

HUD details borrowed in concept: a **latitude rail** (N 23.39° Lũng Cú → N 8.6° Mũi Cà Mau, plus an "E 112°/E 114°" readout on archipelago beats) and **transit
counters** between chapters (km computed at build time with `d3.geoDistance(a, b) * 6371`, never typed by hand).

### 6.7 Accessibility and mobile

- Every province `<path>` has `role="button"`, `tabIndex` managed by a **roving tabindex**. The map is a single tab stop, arrow keys move between provinces in
  north→south order, and Enter selects. `aria-label` = localized name + signature dish. Archipelago parts have an explicit
  label: "Quần đảo Hoàng Sa, thuộc thành phố Đà Nẵng".
- The map is never the only path to content: the header chapter index and an always-present `<nav>` list of dishes are equivalent and keyboard-accessible.
- Visible focus ring (2px `jade-deep` outline plus halo) on paths and pins. Colour is never the only state indicator (stroke width and label also change).
- Touch: no hover dependency. Tap = select. Tooltip content moves into the bottom sheet. No custom pinch-zoom: use the journey camera, plus explicit "+/−/reset" buttons in explore mode.
- Use `svh`/`dvh` units for pinned stages, and set `ScrollTrigger.config({ ignoreMobileResize: true })` so mobile URL-bar resizes don't re-layout.

### 6.8 Map styling: watercolor, with steam drifting across

The map should look painted, not like a GIS layer. It still has to be crisp, interactive SVG.

| Layer | Treatment |
|---|---|
| Sea (Biển Đông) | `jade-wash` → `paper` radial gradient with a turbulence-displaced edge along the coast (SVG `feTurbulence` + `feDisplacementMap`, computed **once**, or baked to a WebP wash). The label is set in Playfair italic `jade-deep` |
| Land | `paper-deep` fill with a paper-grain pattern (`<pattern>` with the texture WebP, `mix-blend-mode: multiply`). Province borders are `ink/25` hairlines (`non-scaling-stroke`). The coastline is `ink/60` with a 0.5 px offset `copper` underline for a hand-inked feel |
| Dish provinces | Permanent soft `broth` wash (25% alpha). Active: the wash bleeds in to 55% via an animated mask, plus the dish's ngũ hành accent as a 1 px inner stroke |
| Archipelagos | Island polygons in `ink`, with a `jade-wash` halo and a dewdrop marker at each group centroid. Labels in all languages. On portrait, `jade-deep` hairline inset frames |
| Steam trail | `steam` ribbons with a `steam-shadow` underlay (otherwise white disappears on cream), drawn between dish anchors (§7.5) |
| Pins | Dewdrops (§7.5). The active one has a ripple ring |

Rules: watercolor effects are applied to **large static layers only** (sea, wash, texture). Never put a filter on each of the 34 province paths, because filtered paths make hover and scroll janky.
Hover and focus states stay crisp (stroke width + wash opacity), so the map remains informative.

## 7. Animation system

### 7.1 Setup and conventions

- `src/lib/gsap.ts` is the **only** place that imports and registers plugins: `gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MorphSVGPlugin, Observer, useGSAP)`.
  It sets defaults (`ease: 'power2.out'`, `duration: 0.6`) and exports `gsap`/`ScrollTrigger`.
- Components animate only inside `useGSAP(() => { … }, { scope: rootRef, dependencies: [lang] })`. That gives automatic revert on unmount and re-runs on language change, which matters
  because SplitText must re-split new text.
- Responsive and accessibility branches go through `gsap.matchMedia()`:
  ```ts
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)', desktop: '(min-width: 1024px)' }, (ctx) => { … })
  ```
- ScrollTrigger hygiene: give each trigger an `id`; `invalidateOnRefresh: true` when values depend on layout; never ship `markers`; call `ScrollTrigger.refresh()` after
  `document.fonts.ready`, after images in pinned sections load, and after a language switch.
- **Smooth scroll**: Lenis (as on the reference), wired to the GSAP ticker: `lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0)`.
  It is created only when motion is allowed and destroyed on unmount. It works with native `position: sticky`, unlike ScrollSmoother's transform wrapper.
- Pinning: prefer CSS `sticky` inside tall sections (the reference's approach, which is cheap and robust) plus ScrollTrigger `scrub` for progress. Use `pin: true` only when sticky cannot work.
- Heavy work stays lazy: the map module and any optional WebGL/canvas flourish are `React.lazy` chunks loaded on idle or first interaction, as the reference does with three.js.

### 7.2 Where shadcn, React Bits and 21st.dev fit (actual status)

| Source | Status in repo (2026-12-08) | Use for | Install | Rule |
|---|---|---|---|---|
| **shadcn/ui** (`components/ui/`) | CLI 4.24, style `radix-nova`. `button` installed | Primitives: Button, Sheet, Dialog (gate), Tooltip, HoverCard, ToggleGroup (EN/TH/VI), ScrollArea | `npx shadcn@latest add sheet dialog tooltip hover-card toggle-group scroll-area` | Theme through tokens (§8), not per-component overrides |
| **React Bits** (`components/reactbits/`) | `SplitText`, `BlurText` installed (TS + Tailwind) | Text reveals. Background candidates for steam and atmosphere (see §7.5) | `npx shadcn@latest add @react-bits/<Name>-TS-TW` (or the `https://reactbits.dev/r/<Name>-TS-TW` URL). Copy the command from the component page | Treat installed code as ours: adapt it to `lib/gsap.ts`, reduced motion and the Thai segmentation helper. Many backgrounds use WebGL (`ogl`/`three`), so check deps and lazy-load them |
| **21st.dev** (`components/21st/`) | **Not installed.** The registry now returns **HTTP 403 without an API key** | UI chrome if needed: toggle pills, chapter index sheet, cards | `npx shadcn@latest add "https://21st.dev/r/<author>/<component>?api_key=$API_KEY_21ST"` with a key from https://21st.dev/mcp. Alternatively copy the code by hand from the site | Keep the key in a shell env var or `.env.local`, **never** in `components.json` or git. Many components need `motion` (Framer, already in deps): **GSAP owns scroll and timeline choreography**, `motion` is only for self-contained hover/press/presence micro-interactions, and the two never animate the same element/property. The design does not depend on 21st.dev: shadcn primitives plus our own components cover everything |

### 7.3 Text animation with Vietnamese and Thai

- Vietnamese: NFC content; `SplitText` by `words`/`lines` (chars are OK for short titles). Add `padding-block` to masks for stacked diacritics.
- **Thai**: there are no spaces between words, and combining vowels and tone marks must stay attached to their base consonant. **Never split Thai by `chars`.** For word reveals,
  pre-segment with `new Intl.Segmenter('th', { granularity: 'word' })` into `<span>`s (a small `segmentWords(text, lang)` helper used by our SplitText wrapper),
  or animate by `lines` only. Test that the browser's line breaking still works (keep spans `display: inline-block` only around segmenter words).
- `aria-label` on the split container with the original string, and `aria-hidden` on the generated spans.

### 7.4 Reduced motion

With `prefers-reduced-motion: reduce`: no Lenis, no scrubbed camera flights (the map jumps to each chapter's view with a 150 ms opacity crossfade), no word-by-word reveals
(text is visible immediately), ambient drifts paused, counters show final values, and videos do not autoplay (poster + play button). Content and the map stay fully usable.

### 7.5 "Silky steam" motion system

The visual narrative is **flavour steam drifting through heritage regions** (*làn hơi hương vị đi qua các miền di sản*): rice → noodle ribbons → the broth pot (*nồi nước dùng*) → warm-white steam that flows across the
watercolor map from one dish region to the next. The motion should be **slow, continuous and silky**: refined, never flashy.

| Primitive | Build | Animation | Where |
|---|---|---|---|
| **Steam / noodle ribbons** (signature) | 3–7 long SVG cubic-Bézier paths, hand-drawn from the moodboard's ribbons and exported from Figma/Illustrator. Stroke `steam` with a `linearGradient` that fades both ends, widths 1–6 px, `stroke-linecap: round`, plus a faint `steam-shadow` underlay for depth on cream paper | **DrawSVGPlugin**: `"0% 0%" → "0% 100%" → "100% 100%"` (draw in, travel, release) scrubbed by scroll (`scrub: 1`). **MorphSVGPlugin**: 2–3 shape keys per ribbon, slow time-based undulation (`sine.inOut`, 8–14 s, yoyo). Small `stagger` between strands, so they read as silk, not as one line | Hero (rice husk → ribbons → pot), chapter transitions, section dividers |
| **Map steam trail** | One ribbon bundle whose path is computed at runtime from projected dish anchors: `d3.line().curve(d3.curveBasis)` through the previous and next dish points, with control points offset perpendicular for a lazy S-curve | Drawn with DrawSVG on scrub during each transit. The trail "carries" the camera from region to region, and the previous trail fades to 15% instead of disappearing, so the journey accumulates | Journey map (§6.6) |
| **Wisps** (soft rising steam) | Blurred white ellipses/paths with an SVG filter: `feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="2"` plus `feDisplacementMap scale="12–30"` | GSAP `attr` tween of `baseFrequency`/`scale` with a slow `y` rise and opacity fade (6–10 s loops). **Budget: ≤ 2 filtered elements on screen**, small bounding boxes. Off on low-end devices (`navigator.hardwareConcurrency <= 4`) and under reduced motion. Fallback: pre-painted transparent WebP steam sprites moved with CSS transforms | Above the broth pot, over the active dish region |
| **Dewdrops** (*giọt sương*) | Tiny SVG circles with a radial gradient, a highlight crescent and a soft shadow | "Condense" on activation (`scale 0 → 1`, `back.out(1.4)`, slight wobble), then a single ripple ring on select | Map pins, list bullets, the active chapter marker |
| **Watercolor washes** | Pre-painted transparent WebP/AVIF washes (jade, peach) or SVG shapes with turbulence-displaced edges | "Bleed in" via an animated radial `mask-image` (`mask-size` 0 → 140%), 1.2–2 s, `power1.out` | Chapter backgrounds, map region highlight |

**Five-elements framework (ngũ hành).** Ngũ hành is the organising motif. Each element maps to an ingredient or tool, a token colour and a motion quality. Every dish chapter declares a dominant element (§9),
which sets its accent colour and wash. Keep this as a quiet structural idea, not mystical decoration.

| Element | Phở motif | Token | Motion quality |
|---|---|---|---|
| Kim (metal) | copper pot, ladle | `copper` | steady circular motions (ladle stir loop) |
| Mộc (wood) | herbs, cinnamon bark (*no bamboo*) | `jade` | gentle growth (path draw upward) |
| Thủy (water) | broth, dewdrops | `jade-deep`, `jade-wash` | ripples, condense |
| Hỏa (fire) | hearth glow under the pot, ginger, chili | `terracotta` | warm pulse at low amplitude (never flames shooting up) |
| Thổ (earth) | rice grain, husk, noodles | `broth`, `husk-gold` | settling, ribbons unfurling |

**React Bits background candidates** (verify exact names, props and dependencies on reactbits.dev before installing): *Threads* (flowing lines, close to the noodle-ribbon look),
*Silk* (a silky WebGL shader. It is heavy, so use it in the hero only, recoloured to cream/jade, and lazy-load it), and *Noise* (paper grain). They are optional. **The core motif is our own SVG ribbons**,
because we need art-directed paths that match the commissioned illustrations.

Easing and timing conventions: reveals `power1.out`/`sine.out`, 1.2–2.0 s; ambient loops `sine.inOut`, 8–14 s; scroll scrubs `scrub: 1`; no `elastic` and no `bounce` except the dewdrop condense.
Under reduced motion, ribbons render fully drawn and static, wisps are hidden, dewdrops appear without animation and washes are shown at their final state.

## 8. Design system

### 8.1 Concept: "steam over watercolor paper"

Source: the brief ([content-brief.md](./content-brief.md)) and the moodboard `docs/references/theme-moodboard-01.jpg`: hand-painted watercolor on warm cream paper, a jade/teal wash,
a golden rice husk opening to release white rice-noodle ribbons that flow like silky steam toward a copper pot of golden broth (star anise, cinnamon, cardamom, ginger), a hand with a ladle,
warm-white steam, and peach/terracotta splatter.

The design should be **refined, consistent and informative; not flashy, not gloomy**. The site is **light** (cream paper), which replaces the earlier dark "bowl at night" concept.
The reference site's darkness is *not* carried over. We keep its structure (pinned map stage, chapters, HUD details) and its restraint.

### 8.2 Palette (sampled from the moodboard, then tuned for contrast)

Contrast is measured against `paper` (#F6F1DF) per WCAG 2.x.

| Token | Hex | From the moodboard | Use | Contrast on paper |
|---|---|---|---|---|
| `paper` | `#F6F1DF` | cream watercolor paper | page background | — |
| `paper-deep` | `#EDE4CB` | paper in shadow | panels, cards, map land base | — |
| `steam` | `#FDFAF2` | warm-white steam, noodle ribbons | ribbons, wisps, highlights, panel glass (with alpha) | 1.1 (decorative only) |
| `steam-shadow` | `#D6D3C6` | grey edge of noodle ribbons | ribbon underlay so white reads on cream | decorative |
| `ink` | `#3A2214` | star-anise brown (darkest) | **primary text**, map outlines | 13.1:1 |
| `ink-soft` | `#6B4F3A` | cinnamon bark | secondary text, captions | 6.6:1 |
| `jade-wash` | `#9ECAB8` | light teal wash | large washes, sea tint, inactive highlight | 1.6 (fill only) |
| `jade` | `#4A9280` | saturated wash | icons, large text ≥ 24 px, ribbons accent | 3.3:1 |
| `jade-deep` | `#2F6B5B` | deepest wash pigment | links, focus ring, archipelago inset frames, small accent text | 5.5:1 |
| `broth` | `#D1AF73` | golden broth | active-region wash, fills | 1.8 (fill only) |
| `husk-gold` | `#AF7D31` | rice husk | decorative strokes, large numerals | 3.2:1 |
| `broth-deep` | `#9A6A24` | husk shadow | gold text when needed (≥ 18.66 px bold / 24 px) | 4.2:1 |
| `copper` | `#BF835E` | copper pot | illustrations, dividers, Kim accent | 2.8 (fill only) |
| `copper-deep` | `#8E5B3A` | pot shadow | accent text, buttons (with `steam` text: 5.4:1) | 5.0:1 |
| `terracotta` | `#C47A5A` | peach/terracotta splatter | splatter dots, Hỏa accent | 3.0 (fill/large only) |
| `terracotta-deep` | `#A85A3C` | | small accent text, the "live" marker | 4.4:1 (large text) |
| `peach` | `#E9C3A6` | peach wash | soft washes behind the pot and active cards | fill only |

Rules: body text is always `ink` or `ink-soft`. Light pigments (`jade-wash`, `broth`, `peach`, `steam`) are **washes and fills only**, never text.
Interactive accents use `jade-deep` (links, focus) or `copper-deep` (primary buttons). These go into `@theme` as `--color-*`, and the shadcn semantic variables map onto them:
`--background: paper`, `--foreground: ink`, `--card: paper-deep`, `--primary: copper-deep`, `--primary-foreground: steam`, `--accent: jade-wash`, `--ring: jade-deep`, `--muted-foreground: ink-soft`.
v1 is light-only.

### 8.3 Texture, imagery and type scale

- **Watercolor paper texture**: a tileable cold-press paper grain (512–1024 px WebP, ≤ 40 KB), blended over `paper` with `background-blend-mode: multiply` at 30–60% strength.
  Plus 2–3 large, very soft pigment blooms (jade top-left, peach behind the pot) as transparent WebP layers. A generated alternative is an SVG `feTurbulence` noise baked to a PNG at build time (no artist needed for v1).
- **Washes and splatter**: pre-painted assets (commissioned) with placeholders until then (§ implementation plan, illustration pipeline). Splatter dots sparingly, in `terracotta`/`husk-gold`.
- **Illustration style**: hand-painted watercolor with fine ink detail (as in the moodboard). One consistent hand across all dish illustrations. No photo-realism mixed into the same frame.
- **Content guardrails for imagery** (enforced by review, see §9.4): steam only, never smoke; no bamboo; no religious or royal symbols when depicting Bangkok; no UNESCO logos or emblems.
- Type scale (fluid `clamp`): hero "Phở" `clamp(5rem, 18vw, 15rem)` Playfair Display; chapter (dish) title `clamp(2.4rem, 6vw, 5rem)` Playfair; body `clamp(1rem, 1.15vw, 1.0625rem)` Be Vietnam Pro, line-height 1.65;
  labels `0.72–0.8rem` Be Vietnam Pro 500 with 0.08em tracking (Latin and Vietnamese only, 0 for Thai).
- Layout: generous margins, a 12-column grid with max text width `68ch`, info panels as `paper-deep`/`steam` cards with 1 px `ink/10` hairlines and **no heavy shadows** (at most a soft 24 px blur at 6% `ink`).

## 9. Content model

The main content is **phở dishes**: 8 confirmed and 1 proposed. The full brief is in [content-brief.md](./content-brief.md). Each dish is one journey chapter, joined to the map by its **official
2025 province code**.

### 9.1 Dish → province mapping (post-1 July 2025, 34-unit scheme)

Verified 2026-12-08 against two independent datasets: the `SapNhap` (merged-from) field of nguyenduy1133/Free-GIS-Data and the 34 province codes in thanglequoc/vietnamese-provinces-database.
Journey order runs north → south.

| # | Dish (vi) | Locality | Province 2025 (code) | 2025 merger | Element | Status |
|---|---|---|---|---|---|---|
| 1 | **Phở Tráng Kìm** (hand-poured rice sheets, *tráng bánh tay*) | Tráng Kìm, former Quản Bạ district, former Hà Giang province | **Tuyên Quang (08)** | Tuyên Quang + Hà Giang | Thổ | confirmed. The exact post-2025 commune name is still to verify (district level abolished; Resolution 1684/NQ-UBTVQH15 reorganised Tuyên Quang's communes) |
| 2 | **Phở vịt quay Cao Bằng** | Cao Bằng | **Cao Bằng (04)** | unchanged | Hỏa | confirmed |
| 3 | **Phở hải sản Quảng Ninh** | Quảng Ninh coast | **Quảng Ninh (22)** | unchanged | Thủy | **proposed, pending client confirmation**: hidden behind a `status` flag |
| 4 | **Phở Hà Nội** | Hà Nội | **Hà Nội (01)** | unchanged | Kim | confirmed. National intangible cultural heritage |
| 5 | **Phở cuốn Trúc Bạch** | Ngũ Xã / Trúc Bạch area, Hà Nội | **Hà Nội (01)** | province unchanged. Ward names changed in the 2025 commune reform, so verify the current ward | Mộc | confirmed |
| 6 | **Phở Nam Định** | former Nam Định province | **Ninh Bình (37)** | Hà Nam + Ninh Bình + Nam Định | Thổ | confirmed. National intangible cultural heritage. Copy must say "Nam Định (now part of Ninh Bình province)" |
| 7 | **Phở Huế** | Huế | **Huế (46)** | unchanged (centrally-run city) | Thủy | confirmed |
| 8 | **Phở khô Pleiku** | Pleiku, Gia Lai | **Gia Lai (52)** | Gia Lai + Bình Định | Thổ | confirmed |
| 9 | **Phở Sài Gòn** | TP. Hồ Chí Minh | **TP. Hồ Chí Minh (79)** | TP. HCM + Bình Dương + Bà Rịa–Vũng Tàu | Mộc | confirmed |

Elements are proposals for art direction, so adjust them with the illustrator. Hà Nội hosts two dishes, so it is one chapter with two dish beats or two consecutive chapters. Both work with the camera because they share the target `01`.

**Hoàng Sa and Trường Sa in the journey.** No dish sits on the archipelagos, but they must be part of the story's map, not just its legend. The **Huế → Pleiku transit** pulls the camera back to a frame
that includes **Quần đảo Hoàng Sa (TP. Đà Nẵng)** and **Quần đảo Trường Sa (tỉnh Khánh Hòa)**, with the steam trail sweeping over the East Sea (Biển Đông). The **outro** frames the whole country, archipelagos included.

### 9.2 Types

```ts
// src/content/types.ts
export type Lang = 'en' | 'th' | 'vi'
export type Element = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho'          // ngũ hành
export type LonLat = [number, number]

export interface Dish {
  id: string                    // 'pho-nam-dinh'
  order: number                 // journey order, north → south
  status: 'confirmed' | 'proposed'
  provinceCode: string          // '37' — TopoJSON id (official 2025 code)
  locality: { formerProvince?: string; formerDistrict?: string; note?: string } // merger context
  anchor: LonLat                // pin position, steam-trail waypoint, transit distance
  element: Element              // accent colour + motif
  heritage?: 'national-ich'     // Phở Hà Nội, Phở Nam Định only — see guardrails
  tags: ('bo' | 'ga' | 'vit' | 'hai-san' | 'kho' | 'cuon' | 'trang-tay')[]
  assets: Asset[]
}

export interface Asset {
  id: string
  kind: 'illustration' | 'photo' | 'video' | 'texture'
  src: string
  status: 'placeholder' | 'commissioned' | 'final'
  credit: string                // artist / photographer, licence
  depicts?: string[]            // e.g. ['bangkok'] → triggers the review rule in §9.4
  review?: { noSmoke: boolean; noBamboo: boolean; noReligiousRoyalSymbols?: boolean; reviewer: string }
}
```

```jsonc
// src/content/locales/en/dishes.json  (th and vi mirror the same keys)
{
  "pho-nam-dinh": {
    "number": "No.06",
    "name": "Phở Nam Định",
    "place": "Nam Định — now part of Ninh Bình province",
    "kicker": "…",
    "lede": "…",
    "topics": [
      { "label": "broth — nước dùng", "body": "…" },
      { "label": "craft — nghề", "body": "…" },
      { "label": "heritage — di sản", "body": "…" }
    ],
    "alt": { "hero": "…" }
  }
}
```

### 9.3 Heritage statements (exact wording)

- Allowed: "Phở Hà Nội and Phở Nam Định are listed as **national intangible cultural heritage of Vietnam**" (source: *Nhân Dân*; cite the article and the ministry decision in `docs/content-sources.md`).
- Allowed: "A dossier for UNESCO is being prepared." (key `heritage.unescoDossier` only).
- **Never** say or imply that phở is UNESCO heritage, UNESCO-recognised or UNESCO-listed, in any language. Never use the heritage claim for other dishes.

### 9.4 Content guardrails (enforced)

| Rule | en | vi | th | Enforcement |
|---|---|---|---|---|
| Steam, never smoke | ban `smoke`, `smoky`, `smoked`, `smoking` | ban `khói` (incl. `hun khói`) | ban `ควัน` | lint (text, alt text) + image review |
| Preferred steam words | steam, vapour, aroma | hơi nước, làn hơi, hơi ấm | ไอน้ำ, ไอหอม, ไอร้อน | glossary |
| No bamboo | ban `bamboo` | ban `tre`, `cây tre`, `trúc` as whole words, **allowlisting the proper noun "Trúc Bạch"** | ban `ไผ่` | lint + image review |
| No UNESCO claims | `UNESCO` allowed only in allowlisted keys (`heritage.unescoDossier`) | same (`UNESCO`) | same (`UNESCO`, `ยูเนสโก`) | lint |
| Territorial terms | ban `South China Sea`, `Paracel`/`Spratly` unless right after the Vietnamese name in parentheses | ban `Biển Nam Trung Hoa` | ban `ทะเลจีนใต้` | lint + translator review |
| Bangkok imagery | no religious or royal symbols (temples, Buddha images, monks, royal portraits/emblems, Grand Palace) | | | asset metadata: any asset with `depicts` containing `bangkok` must have `review.noReligiousRoyalSymbols: true` plus a reviewer, or the check fails |

`frontend/scripts/check-content.mjs`, run by `npm run check:content` and included in `npm run check` and CI:

```js
// scans src/i18n/locales/*.json and src/content/**/*.json (all string values, incl. alt text) + index.html
const B = '(?<![\\p{L}\\p{M}])', E = '(?![\\p{L}\\p{M}])'           // Unicode-aware word boundaries
const rules = [
  { id: 'no-smoke',   re: new RegExp(`${B}(smok(e|y|ed|ing)|khói)${E}|ควัน`, 'iu') },
  { id: 'no-bamboo',  re: new RegExp(`${B}(bamboo|cây tre|tre|trúc)${E}|ไผ่`, 'iu'), allow: [/Trúc Bạch/u] },
  { id: 'unesco',     re: /unesco|ยูเนสโก/iu, allowKeys: ['heritage.unescoDossier'] },
  { id: 'territory',  re: /south china sea|biển nam trung hoa|ทะเลจีนใต้/iu },
]
// + key parity across en/th/vi, non-empty, NFC (s === s.normalize('NFC')), asset review rule (§ above)
// exit 1 with "file:key: rule — matched text" on any violation
```

The lint cannot see pixels, so every illustration or photo also goes through a **manual asset review** (checklist in the implementation plan) before its `status` can become `final`.

## 10. Performance

| Budget | Target |
|---|---|
| Initial JS (gz) | ≤ 180 KB (React + router + i18n ≈ 70, GSAP core + ScrollTrigger + SplitText ≈ 45, app ≈ 40). Map chunk (d3-geo + topojson-client + map code) lazy, ≈ 20 KB |
| Geo data | `vn-34.topo.json` ≈ 26 KB gz + `archipelagos.topo.json` ≈ 7 KB gz, fetched when the journey section approaches the viewport (`rootMargin: 100%`) |
| LCP | < 2.5 s on mid-tier mobile / 4G. The hero's first paint is type + paper + SVG ribbons; the painted hero illustration loads as an enhancement. Preload one font file |
| Watercolor assets | Paper texture ≤ 40 KB; each wash/bloom ≤ 60 KB (WebP/AVIF, transparent); each dish illustration ≤ 150 KB at 1600 px (AVIF + WebP, 3 widths); SVG ribbons inline ≤ 15 KB total |
| CLS | < 0.05: fixed aspect boxes for media, `font-display: swap` with metric-compatible fallbacks (`size-adjust` if needed) |
| INP | < 200 ms: path hover is CSS only, the projection is computed once per resize, no React re-render per scroll frame (GSAP writes styles directly) |

Images: AVIF/WebP with `srcset` (consider `vite-imagetools`), `loading="lazy"`, `decoding="async"`, `fetchpriority="high"` only on the first visible image.
Video: `muted playsinline loop preload="none"` + poster, played and paused by IntersectionObserver (as on the reference). Pause all render loops when `document.hidden`.

## 11. Deployment

`infra/` (already scaffolded) builds from the repo root:

```bash
docker build -f infra/Dockerfile -t pho-thai-frontend .
docker compose -f infra/docker-compose.yml up --build      # http://localhost:8080
```

- Stage 1 `node:24-alpine`: `npm ci && npm run build` (runs `tsc -b && vite build`). Stage 2 `nginx:stable-alpine` serves `dist/`.
- nginx: SPA fallback `try_files $uri $uri/ /index.html`, `/assets/` immutable 1-year cache (covers the hashed TopoJSON), `index.html` no-cache, gzip incl. `application/json`, `/healthz`.
- Recommended additions: precompressed assets (`gzip_static on;` plus a Vite compression plugin), a CSP (`default-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline'`),
  and `Permissions-Policy`. If language-prefixed routes are adopted, they need no server change thanks to the SPA fallback.
- `tools/` must never enter the image. Docker build context is the repo root, so keep a root `.dockerignore` that excludes `tools/`, `docs/`, `**/node_modules`, `frontend/data/geo/raw`.
