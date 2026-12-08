import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { Dewdrop, SteamRibbons, Wash, Wisp } from '@/features/steam'
import { EASE, gsap, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'

/** Deterministic pigment splatter (terracotta / husk gold) around the pot and the husk. */
const SPLATTER: readonly { x: number; y: number; r: number; tone: 'terracotta' | 'husk-gold' }[] = [
  { x: 1268, y: 430, r: 3.2, tone: 'terracotta' },
  { x: 1302, y: 468, r: 1.8, tone: 'terracotta' },
  { x: 1336, y: 404, r: 2.4, tone: 'husk-gold' },
  { x: 1364, y: 520, r: 1.4, tone: 'terracotta' },
  { x: 1224, y: 392, r: 1.6, tone: 'husk-gold' },
  { x: 1390, y: 458, r: 2.8, tone: 'terracotta' },
  { x: 862, y: 520, r: 1.6, tone: 'terracotta' },
  { x: 838, y: 560, r: 2.6, tone: 'terracotta' },
  { x: 1196, y: 860, r: 1.8, tone: 'husk-gold' },
  { x: 150, y: 430, r: 2.2, tone: 'husk-gold' },
  { x: 182, y: 470, r: 1.3, tone: 'terracotta' },
  { x: 452, y: 150, r: 1.7, tone: 'husk-gold' },
  { x: 118, y: 250, r: 1.2, tone: 'husk-gold' },
]

/** Hero: rice husk → noodle ribbons → broth pot, with warm-white steam. Placeholder for commissioned art. */
export function HeroSection() {
  const { t, i18n } = useTranslation()
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_QUERIES.motion, () => {
        const intro = gsap.timeline({ defaults: { ease: EASE.revealSoft } })
        intro
          .from('[data-husk-left]', { rotation: 14, svgOrigin: '300 412', duration: 2.2 }, 0.2)
          .from('[data-husk-right]', { rotation: -14, svgOrigin: '300 412', duration: 2.2 }, 0.2)
          .from('[data-husk]', { opacity: 0, duration: 1.4 }, 0.1)
          .from('[data-grain]', { opacity: 0, scale: 0.86, svgOrigin: '330 340', duration: 1.6 }, 0.6)
          .from('[data-pot]', { opacity: 0, y: 24, duration: 1.8 }, 0.5)
          .from('[data-hero-reveal]', { opacity: 0, y: 22, duration: 1.6, stagger: 0.16, ease: EASE.reveal }, 0.4)

        // Ambient, very low amplitude (Thổ settling, Kim stir, Hỏa warm pulse)
        gsap.to('[data-husk-sway]', { rotation: 1.6, svgOrigin: '300 412', duration: 11, ease: EASE.ambient, yoyo: true, repeat: -1 })
        gsap.to('[data-ladle]', { rotation: -5, svgOrigin: '1392 404', duration: 12, ease: EASE.ambient, yoyo: true, repeat: -1 })
        gsap.to('[data-glow]', { opacity: 0.55, duration: 9, ease: EASE.ambient, yoyo: true, repeat: -1 })
        gsap.to('[data-cue-drop]', { y: 28, opacity: 0, duration: 2.6, ease: 'sine.in', repeat: -1, repeatDelay: 0.6 })

        // Scroll: gentle depth as the hero leaves
        gsap
          .timeline({
            scrollTrigger: {
              id: 'hero-depth',
              trigger: rootRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          })
          .to('[data-hero-copy]', { y: -70, opacity: 0, ease: 'none' }, 0)
          .to('[data-husk-layer]', { y: -50, ease: 'none' }, 0)
          .to('[data-pot-layer]', { y: -24, ease: 'none' }, 0)
      })
    },
    { scope: rootRef, dependencies: [i18n.resolvedLanguage] },
  )

  return (
    <section
      ref={rootRef}
      id="hero"
      aria-labelledby="hero-title"
      className="relative flex min-h-svh flex-col overflow-hidden pt-16 md:pt-20 lg:block"
    >
      {/* Art box: fixed 16:10 composition, contained on desktop, cropped wide on mobile */}
      <div
        aria-hidden="true"
        className="relative -ml-[14vw] aspect-[16/10] w-[125vw] shrink-0 sm:mx-auto sm:w-full lg:absolute lg:top-1/2 lg:left-1/2 lg:w-[min(100vw,160svh)] lg:-translate-x-1/2 lg:-translate-y-1/2"
      >
        <Wash id="hero-jade" tone="jade" play="mount" origin="35% 45%" strength={0.85} className="top-[4%] -left-[4%] h-[62%] w-[44%]" />
        <Wash id="hero-peach" tone="peach" play="mount" origin="55% 60%" strength={0.5} className="top-[38%] left-[56%] h-[66%] w-[46%]" />

        <svg viewBox="0 0 1440 900" className="absolute inset-0 h-full w-full overflow-visible" focusable="false">
          <defs>
            <linearGradient id="hero-husk" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--color-broth)' }} />
              <stop offset="0.6" style={{ stopColor: 'var(--color-husk-gold)' }} />
              <stop offset="1" style={{ stopColor: 'var(--color-broth-deep)' }} />
            </linearGradient>
            <linearGradient id="hero-husk-inner" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--color-broth-deep)' }} />
              <stop offset="1" style={{ stopColor: 'var(--color-husk-gold)' }} />
            </linearGradient>
            <radialGradient id="hero-grain" cx="40%" cy="35%" r="75%">
              <stop offset="0" style={{ stopColor: 'var(--color-steam)' }} />
              <stop offset="0.7" style={{ stopColor: 'var(--color-steam)' }} />
              <stop offset="1" style={{ stopColor: 'var(--color-steam-shadow)' }} />
            </radialGradient>
            <linearGradient id="hero-pot" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" style={{ stopColor: 'var(--color-copper-deep)' }} />
              <stop offset="0.3" style={{ stopColor: 'var(--color-copper)' }} />
              <stop offset="0.48" style={{ stopColor: 'var(--color-peach)' }} />
              <stop offset="0.62" style={{ stopColor: 'var(--color-copper)' }} />
              <stop offset="1" style={{ stopColor: 'var(--color-copper-deep)' }} />
            </linearGradient>
            <radialGradient id="hero-broth" cx="45%" cy="45%" r="70%">
              <stop offset="0" style={{ stopColor: 'var(--color-broth)' }} stopOpacity="0.7" />
              <stop offset="0.7" style={{ stopColor: 'var(--color-broth)' }} />
              <stop offset="1" style={{ stopColor: 'var(--color-husk-gold)' }} />
            </radialGradient>
            <radialGradient id="hero-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0" style={{ stopColor: 'var(--color-terracotta)' }} stopOpacity="0.55" />
              <stop offset="1" style={{ stopColor: 'var(--color-peach)' }} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Splatter */}
          <g opacity="0.55">
            {SPLATTER.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} style={{ fill: `var(--color-${s.tone})` }} />
            ))}
          </g>

          {/* Rice husk opening, grain inside (Thổ) */}
          <g data-husk-layer="">
            <g data-husk="">
              <g data-husk-sway="">
                <g data-husk-left="">
                  <path
                    d="M300 412 C232 372 178 268 196 176 C248 214 296 300 300 412Z"
                    fill="url(#hero-husk)"
                    style={{ stroke: 'var(--color-broth-deep)' }}
                    strokeWidth="1.2"
                    strokeOpacity="0.5"
                  />
                  <path d="M296 398 C262 344 228 284 206 196" fill="none" style={{ stroke: 'var(--color-broth-deep)' }} strokeOpacity="0.45" strokeWidth="1" />
                  <path d="M284 392 C246 350 214 296 200 220" fill="none" style={{ stroke: 'var(--color-steam)' }} strokeOpacity="0.35" strokeWidth="1" />
                </g>
                <g data-husk-right="">
                  <path
                    d="M300 412 C372 380 430 290 420 196 C372 236 318 320 300 412Z"
                    fill="url(#hero-husk-inner)"
                    style={{ stroke: 'var(--color-broth-deep)' }}
                    strokeWidth="1.2"
                    strokeOpacity="0.5"
                  />
                  <path d="M306 398 C350 352 396 290 414 210" fill="none" style={{ stroke: 'var(--color-broth-deep)' }} strokeOpacity="0.4" strokeWidth="1" />
                </g>
                <path
                  data-grain=""
                  d="M306 396 C282 350 300 280 352 262 C392 252 404 300 392 322 C372 360 336 392 306 396Z"
                  fill="url(#hero-grain)"
                  style={{ stroke: 'var(--color-steam-shadow)' }}
                  strokeWidth="1.4"
                />
              </g>
            </g>
          </g>

          {/* Broth pot (Kim) with spices, ladle and a warm hearth glow (Hỏa) */}
          <g data-pot-layer="">
            <g data-pot="">
              <ellipse data-glow="" cx="1110" cy="842" rx="230" ry="46" fill="url(#hero-glow)" opacity="0.35" />
              <path
                d="M880 604 C884 700 910 780 966 816 C1040 852 1180 852 1254 816 C1310 780 1336 700 1340 604Z"
                fill="url(#hero-pot)"
              />
              <path d="M912 640 C922 720 950 780 990 806" fill="none" style={{ stroke: 'var(--color-steam)' }} strokeOpacity="0.35" strokeWidth="6" strokeLinecap="round" />
              <path d="M872 628 C840 626 834 664 864 676" fill="none" style={{ stroke: 'var(--color-copper-deep)' }} strokeWidth="9" strokeLinecap="round" />
              <path d="M1348 628 C1380 626 1386 664 1356 676" fill="none" style={{ stroke: 'var(--color-copper-deep)' }} strokeWidth="9" strokeLinecap="round" />
              <ellipse cx="1110" cy="602" rx="232" ry="58" fill="none" style={{ stroke: 'var(--color-copper-deep)' }} strokeWidth="9" />
              <ellipse cx="1110" cy="604" rx="220" ry="50" fill="url(#hero-broth)" />
              <g fill="none" style={{ stroke: 'var(--color-steam)' }} strokeOpacity="0.55" strokeWidth="1.4">
                <ellipse cx="1150" cy="610" rx="88" ry="20" />
                <ellipse cx="1156" cy="612" rx="52" ry="11" />
              </g>
              {/* cinnamon */}
              <rect x="1010" y="572" width="96" height="11" rx="5.5" transform="rotate(-16 1058 578)" style={{ fill: 'var(--color-copper-deep)' }} />
              <rect x="1046" y="604" width="80" height="10" rx="5" transform="rotate(-24 1086 609)" style={{ fill: 'var(--color-ink-soft)' }} />
              {/* star anise */}
              <path
                d="M988 598 l7 -16 l3 17 l15 -9 l-9 15 l17 3 l-16 7 l9 15 l-16 -8 l-3 17 l-6 -16 l-14 10 l7 -16 l-17 -2 l16 -7 l-9 -15Z"
                style={{ fill: 'var(--color-ink-soft)' }}
                opacity="0.9"
              />
              <path
                d="M1196 586 l5 -11 l2 12 l10 -6 l-6 10 l12 2 l-11 5 l6 10 l-11 -5 l-2 12 l-4 -11 l-10 7 l5 -11 l-12 -1 l11 -5 l-6 -10Z"
                style={{ fill: 'var(--color-ink)' }}
                opacity="0.7"
              />
              {/* cardamom + ginger */}
              <ellipse cx="1124" cy="590" rx="9" ry="6" style={{ fill: 'var(--color-jade)' }} opacity="0.75" />
              <ellipse cx="1140" cy="598" rx="8" ry="5.5" style={{ fill: 'var(--color-jade)' }} opacity="0.6" />
              <path d="M1018 628 c10 -8 26 -6 30 2 c6 -4 16 0 12 8 c-12 6 -34 6 -42 -10Z" style={{ fill: 'var(--color-husk-gold)' }} opacity="0.85" />
              {/* ladle */}
              <g data-ladle="">
                <path d="M1392 404 L1236 586" style={{ stroke: 'var(--color-steam-shadow)' }} strokeWidth="6" strokeLinecap="round" />
                <path d="M1392 404 L1236 586" style={{ stroke: 'var(--color-steam)' }} strokeWidth="2.5" strokeLinecap="round" />
                <ellipse cx="1226" cy="596" rx="30" ry="15" transform="rotate(-18 1226 596)" style={{ fill: 'var(--color-steam-shadow)', stroke: 'var(--color-steam)' }} strokeWidth="2" />
              </g>
            </g>
          </g>
        </svg>

        <SteamRibbons id="hero-ribbons" set="hero" mode="intro" delay={0.9} trigger={rootRef} className="absolute inset-0 h-full w-full" />

        <Wisp className="absolute top-[34%] left-[66%] w-[10%]" offset={0.5} />
        <Wisp className="absolute top-[30%] left-[76%] w-[8.5%]" offset={3.4} scale={16} />
      </div>

      {/* Copy */}
      <div
        data-hero-copy=""
        className="relative z-(--z-panel) mx-auto flex w-full max-w-[90rem] flex-1 flex-col justify-center px-5 pt-2 pb-12 md:px-10 lg:absolute lg:inset-x-0 lg:bottom-0 lg:pb-[9svh]"
      >
        <p data-hero-reveal="" className="label">
          {t('hero.kicker')}
        </p>
        <h1
          id="hero-title"
          lang="vi"
          data-hero-reveal=""
          className="-ml-[0.04em] font-display text-hero leading-[1.05] font-normal tracking-[-0.02em] text-ink"
        >
          {t('hero.title')}
        </h1>
        <p data-hero-reveal="" className="mt-2 max-w-[38ch] text-lede text-ink-soft lg:max-w-[34ch]">
          {t('hero.tagline')}
        </p>
        <a
          data-hero-reveal=""
          href="#intro"
          className="mt-8 inline-flex w-fit items-center gap-3 rounded-full py-1 pr-2 text-sm font-medium text-ink-soft no-underline transition-colors duration-500 hover:text-ink"
        >
          <span aria-hidden="true" className="relative flex h-9 w-4 justify-center overflow-hidden">
            <span className="absolute inset-y-0 w-px bg-ink/15" />
            <span data-cue-drop="" className="relative">
              <Dewdrop size={9} />
            </span>
          </span>
          {t('hero.scrollCue')}
        </a>
      </div>
    </section>
  )
}
