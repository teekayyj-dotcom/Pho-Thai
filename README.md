# Pho-Thai — Phở Việt

A Vietnamese-culture / Phở-themed animated website, inspired by
[fudo.tree-public-squares.com](https://fudo.tree-public-squares.com/). Its centrepiece is an
interactive map of Vietnam — **including the Hoàng Sa (Paracel) and Trường Sa (Spratly)
archipelagos as Vietnamese territory**.

On first visit the user picks a language — **Tiếng Việt** or **ภาษาไทย** — and the choice is
persisted (`localStorage["pho-thai.lang"]`). Fonts: Be Vietnam Pro (body) + Playfair Display
(display), swapped to Noto Sans Thai / Noto Serif Thai when `<html lang="th">`.

**Stack:** React 19 + TypeScript + Vite · Tailwind CSS v4 · shadcn/ui · GSAP (+ `@gsap/react`) ·
React Bits · react-i18next · react-router-dom · d3-geo + topojson-client.

## Layout

```
.
├── frontend/              Vite + React + TS app
│   └── src/
│       ├── components/ui/         shadcn/ui components
│       ├── components/reactbits/  React Bits components (SplitText, BlurText)
│       ├── features/language-gate/  first-visit vi/th picker
│       ├── features/map/          interactive Vietnam map (d3-geo, WIP)
│       ├── sections/              page sections (Hero, …)
│       ├── i18n/                  i18next setup + locales/vi.json, th.json
│       ├── lib/ styles/ assets/
├── infra/                 Dockerfile (multi-stage → nginx), nginx.conf, docker-compose.yml
├── docs/                  project docs
├── .claude/skills/        Claude Code skills (UI/UX Pro Max, project-local)
└── tools/                 reference repos (git-ignored, not part of the build)
```

## Run

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build → frontend/dist
npm run lint       # oxlint
```

Docker (from repo root): `docker compose -f infra/docker-compose.yml up --build` → http://localhost:8080.
See [infra/README.md](infra/README.md).

## Adding components

```bash
cd frontend
npx shadcn@latest add button                                   # shadcn/ui
npx shadcn@latest add "https://reactbits.dev/r/Aurora-TS-TW"   # React Bits (TS + Tailwind variant)
npx shadcn@latest add "https://21st.dev/r/<author>/<component>?api_key=$API_KEY_21ST"  # 21st.dev (needs an account API key)
```

React Bits / 21st.dev files land in `src/components/`; move React Bits ones into
`src/components/reactbits/` to keep things tidy.
