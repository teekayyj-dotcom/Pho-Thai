import './map.css'

import { geoCentroid } from 'd3-geo'
import { Maximize2, Minus, Plus } from 'lucide-react'
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  use,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Dewdrop } from '@/features/steam'
import { dishesByProvince, type LonLat } from '@/content'
import { useResizeObserver } from '@/hooks/useResizeObserver'
import { useGSAP } from '@/lib/gsap'
import { prefersReducedMotion } from '@/lib/motion'
import { stripLangTags } from '@/lib/text'

import { type FocusInsets, MapCamera } from './camera'
import { type ArchipelagoId, loadGeo } from './geo'
import { ARCHIPELAGO_PARENT, type Bounds, computeFrame, cornerInsetBoxes, fitInset } from './layout'
import { MapContext, type MapContextValue, type MapMode } from './MapContext'

export interface MapPin {
  id: string
  anchor: LonLat
  /** Visible label (Vietnamese proper noun), shown for the active pin. */
  label?: string
  active?: boolean
}

export interface VietnamMapProps {
  mode?: MapMode
  /** Provinces with a featured dish: permanent soft broth wash. */
  highlightCodes?: readonly string[]
  /** Provinces of the active chapter: stronger wash + accent stroke. */
  activeCodes?: readonly string[]
  /** Accent colour per province code, as a CSS colour (use `var(--color-*)` tokens). */
  accents?: Readonly<Record<string, string>>
  pins?: readonly MapPin[]
  /** Explore mode: currently selected province code. */
  selectedCode?: string | null
  onSelect?: (code: string | null) => void
  /** Part of the stage the camera frames into (e.g. not under a chapter panel). */
  focusInsets?: FocusInsets
  /** Where the corner insets sit (px from the top/right of the stage), e.g. below a fixed header. */
  hudInsets?: { top: number; right: number }
  /** Rendered inside the camera group (base coordinates), above provinces. */
  cameraLayer?: ReactNode
  /** Rendered inside the map context (drivers, HTML overlays). */
  children?: ReactNode
  className?: string
}

const NO_CODES: readonly string[] = []
const NO_PINS: readonly MapPin[] = []

const ARCH_KEYS = {
  'hoang-sa': { name: 'hoangSa', parent: 'hoangSaParent', a11y: 'hoangSaA11y' },
  'truong-sa': { name: 'truongSa', parent: 'truongSaParent', a11y: 'truongSaA11y' },
} as const

type Archive = typeof ARCH_KEYS

export default function VietnamMapImpl({
  mode = 'explore',
  highlightCodes = NO_CODES,
  activeCodes = NO_CODES,
  accents,
  pins = NO_PINS,
  selectedCode = null,
  onSelect,
  focusInsets,
  hudInsets,
  cameraLayer,
  children,
  className,
}: VietnamMapProps) {
  const geo = use(loadGeo())
  const { t } = useTranslation(['map', 'dishes'])
  const uid = useId().replace(/:/g, '')
  const ids = { title: `${uid}-title`, desc: `${uid}-desc`, sea: `${uid}-sea`, halo: `${uid}-halo` }

  const rootRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<SVGGElement>(null)
  const cornerRef = useRef<SVGGElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const pathRefs = useRef(new Map<string, SVGPathElement>())

  const { width, height } = useResizeObserver(rootRef)
  const ready = width > 0 && height > 0
  // Until measured, compute from a nominal size (never 0×0, which yields NaN projections); nothing renders meanwhile.
  const frame = useMemo(
    () => computeFrame(geo, ready ? width : 800, ready ? height : 800),
    [geo, ready, width, height],
  )

  const interactive = mode === 'explore'
  const hud = hudInsets ?? { top: 12, right: 12 }

  /* ---------- labels ---------- */
  const archLabel = (id: ArchipelagoId, k: keyof Archive[ArchipelagoId]) => t(`map:${ARCH_KEYS[id][k]}`)
  const provinceName = (code: string) => t(`map:provinces.${code}` as 'map:provinces.01')
  const dishNames = (code: string) =>
    (dishesByProvince.get(code) ?? []).map((d) => t(`dishes:${d.id}.name` as 'dishes:pho-ha-noi.name'))
  const provinceLabel = (code: string) => {
    let name = provinceName(code)
    const arch = (Object.keys(ARCHIPELAGO_PARENT) as ArchipelagoId[]).find((a) => ARCHIPELAGO_PARENT[a] === code)
    if (arch) name = t('map:provinceIncludes', { name, archipelago: archLabel(arch, 'name') })
    const dishes = dishNames(code)
    return dishes.length ? t('map:provinceWithDishes', { name, dishes: dishes.join(', ') }) : name
  }

  /* ---------- keyboard order: north → south ---------- */
  const order = useMemo(
    () =>
      geo.mainland
        .map((f) => ({ code: f.id, lat: geoCentroid(f)[1] }))
        .sort((a, b) => b.lat - a.lat)
        .map((p) => p.code),
    [geo],
  )
  const [rovingCode, setRovingCode] = useState<string>(() => order[0])
  const [hoverCode, setHoverCode] = useState<string | null>(null)
  const [focusCode, setFocusCode] = useState<string | null>(null)
  const tipCode = hoverCode ?? focusCode

  /* ---------- corner insets (shown whenever the archipelagos leave the frame) ---------- */
  const corner = useMemo(() => {
    const boxes = cornerInsetBoxes(frame.width, hud.top, hud.right)
    return geo.archipelagos.map((f) => ({ id: f.id, ...boxes[f.id], ...fitInset(f, boxes[f.id], 6) }))
  }, [geo, frame.width, hud.top, hud.right])

  /* ---------- camera wiring ---------- */
  const camera = useMemo(
    () => new MapCamera({ width: frame.width, height: frame.height, insets: focusInsets, fullBounds: frame.fullBounds }),
    [frame, focusInsets],
  )
  useLayoutEffect(() => {
    // Journey mode: the driver owns the camera. Explore / overview: the whole country, reset on resize.
    if (mode === 'journey') return
    camera.kill()
    camera.apply(camera.home())
  }, [camera, frame, focusInsets, mode])

  // Screen-space overlay (labels, pins, halos) follows the camera at a constant size.
  useLayoutEffect(() => {
    const archBounds = frame.archipelagos.map((a) => a.bounds)
    return camera.subscribe((tr) => {
      const overlay = overlayRef.current
      if (overlay) {
        for (const el of overlay.querySelectorAll<SVGGElement>('[data-ax]')) {
          const x = Number(el.dataset.ax) * tr.k + tr.x
          const y = Number(el.dataset.ay) * tr.k + tr.y
          el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
          const r0 = el.dataset.r0
          if (r0) el.firstElementChild?.setAttribute('r', Math.min(Math.max(Number(r0) * tr.k, 12), 110).toFixed(1))
        }
      }
      // Hoàng Sa / Trường Sa must stay visible: if either leaves the stage, show the corner insets.
      const out = archBounds.some(
        ([[x0, y0], [x1, y1]]: Bounds) =>
          x0 * tr.k + tr.x < 0 ||
          y0 * tr.k + tr.y < 0 ||
          x1 * tr.k + tr.x > frame.width ||
          y1 * tr.k + tr.y > frame.height,
      )
      const cornerEl = cornerRef.current
      if (cornerEl) {
        cornerEl.style.opacity = out ? '1' : '0'
        cornerEl.setAttribute('aria-hidden', out ? 'false' : 'true')
      }
      // Avoid duplicates: while the corner insets show, hide the in-map insets and archipelago labels.
      rootRef.current?.setAttribute('data-corner', out ? 'on' : 'off')
    })
  }, [camera, frame])

  // Re-position overlay items after every render (React does not manage their transform).
  useLayoutEffect(() => {
    camera.refresh()
  })

  /* ---------- explore interaction ---------- */
  const moveTooltip = (clientX: number, clientY: number) => {
    const root = rootRef.current
    const tip = tooltipRef.current
    if (!root || !tip) return
    const r = root.getBoundingClientRect()
    tip.style.transform = `translate(${Math.round(clientX - r.left)}px, ${Math.round(clientY - r.top - 14)}px) translate(-50%, -100%)`
  }
  const tooltipAtPath = (code: string) => {
    const el = pathRefs.current.get(code)
    if (!el) return
    const b = el.getBoundingClientRect()
    moveTooltip(b.left + b.width / 2, b.top)
  }

  const onProvinceKeyDown = (e: KeyboardEvent<SVGPathElement>, code: string) => {
    const i = order.indexOf(code)
    let next: string | null = null
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        next = order[Math.min(i + 1, order.length - 1)]
        break
      case 'ArrowUp':
      case 'ArrowLeft':
        next = order[Math.max(i - 1, 0)]
        break
      case 'Home':
        next = order[0]
        break
      case 'End':
        next = order[order.length - 1]
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        onSelect?.(code)
        return
      case 'Escape':
        onSelect?.(null)
        return
      default:
        return
    }
    e.preventDefault()
    setRovingCode(next)
    pathRefs.current.get(next)?.focus()
  }

  const zoom = (factor: number) => {
    const s = camera.state
    const home = camera.home()
    const k = Math.min(Math.max(s.k * factor, home.k), home.k * 10)
    let { cx, cy } = s
    if (selectedCode && factor > 1) {
      const f = frame.provinces.find((p) => p.id === selectedCode)
      if (f) [cx, cy] = frame.path.centroid(f)
    }
    if (k <= home.k + 1e-6) ({ cx, cy } = home)
    const target = { cx, cy, k }
    if (prefersReducedMotion()) {
      camera.kill()
      camera.apply(target)
    } else camera.tweenTo(target, { duration: 0.7, ease: 'power1.out' })
  }

  useGSAP(() => () => camera.kill(), { dependencies: [camera] })

  const ctx = useMemo<MapContextValue>(() => ({ mode, geo, frame, camera }), [mode, geo, frame, camera])
  const highlight = new Set(highlightCodes)
  const active = new Set(activeCodes)
  const archState = (id: ArchipelagoId) => {
    const parent = ARCHIPELAGO_PARENT[id]
    return {
      hover: hoverCode === parent || focusCode === parent || undefined,
      active: active.has(parent) || selectedCode === parent,
    }
  }
  const focusPath = interactive && focusCode ? frame.provincePaths.get(focusCode) : undefined

  const archLabelGroup = (id: ArchipelagoId, anchor: 'start' | 'middle' | 'end' = 'middle') => (
    <>
      <text className="map-label" textAnchor={anchor}>
        {archLabel(id, 'name')}
      </text>
      <text className="map-label-sub" textAnchor={anchor} dy={12}>
        {archLabel(id, 'parent')}
      </text>
    </>
  )

  return (
    <MapContext value={ctx}>
      <div
        ref={rootRef}
        className={['vn-map relative size-full', className].filter(Boolean).join(' ')}
        data-layout={frame.layout}
        data-mode={mode}
      >
        {ready ? (
          <>
            <svg
              ref={camera.bindSvg}
              viewBox={`0 0 ${frame.width} ${frame.height}`}
              width={frame.width}
              height={frame.height}
              className="absolute inset-0 block size-full select-none"
              {...(interactive
                ? { role: 'group', 'aria-labelledby': ids.title, 'aria-describedby': ids.desc }
                : { role: 'img', 'aria-labelledby': `${ids.title} ${ids.desc}` })}
            >
              <title id={ids.title}>{t('map:title')}</title>
              <desc id={ids.desc}>
                {t('map:description')}
                {interactive ? ` ${t('map:keyboardHint')}` : ''}
              </desc>
              <defs>
                <radialGradient id={ids.sea} cx="72%" cy="58%" r="75%">
                  <stop offset="0%" className="sea-stop-a" />
                  <stop offset="100%" className="sea-stop-b" />
                </radialGradient>
                <radialGradient id={ids.halo}>
                  <stop offset="35%" className="halo-stop-a" />
                  <stop offset="100%" className="halo-stop-b" />
                </radialGradient>
              </defs>

              {/* Sea (Biển Đông): a large static wash */}
              <rect width={frame.width} height={frame.height} fill={`url(#${ids.sea})`} aria-hidden="true" />

              <g ref={camera.bindCamera} className="camera">
                <g aria-hidden="true">
                  <path className="coast-wash-wide" d={frame.coastline} />
                  <path className="coast-wash" d={frame.coastline} />
                </g>

                <g
                  className="provinces"
                  onPointerLeave={() => setHoverCode(null)}
                  role={interactive ? undefined : 'presentation'}
                >
                  {frame.provinces.map((f) => {
                    const code = f.id
                    const d = frame.provincePaths.get(code)
                    const common = {
                      className: 'province',
                      d,
                      'data-code': code,
                      'data-dish': highlight.has(code) || undefined,
                      'data-state': active.has(code) ? 'active' : undefined,
                      'data-hover': (interactive && hoverCode === code) || undefined,
                      style: accents?.[code] ? ({ '--accent': accents[code] } as CSSProperties) : undefined,
                    }
                    if (!interactive) return <path key={code} {...common} aria-hidden="true" />
                    return (
                      <path
                        key={code}
                        {...common}
                        ref={(el) => {
                          if (el) pathRefs.current.set(code, el)
                          else pathRefs.current.delete(code)
                        }}
                        data-interactive=""
                        role="button"
                        tabIndex={code === rovingCode ? 0 : -1}
                        aria-label={stripLangTags(provinceLabel(code))}
                        aria-pressed={selectedCode === code}
                        onClick={() => {
                          setRovingCode(code)
                          onSelect?.(code)
                        }}
                        onKeyDown={(e) => onProvinceKeyDown(e, code)}
                        onFocus={() => {
                          setFocusCode(code)
                          setRovingCode(code)
                          tooltipAtPath(code)
                        }}
                        onBlur={() => setFocusCode((c) => (c === code ? null : c))}
                        onPointerEnter={(e: PointerEvent<SVGPathElement>) => {
                          if (e.pointerType !== 'touch') setHoverCode(code)
                        }}
                        onPointerMove={(e) => {
                          if (e.pointerType !== 'touch') moveTooltip(e.clientX, e.clientY)
                        }}
                      />
                    )
                  })}
                </g>

                <g aria-hidden="true">
                  <path className="coastline-copper" d={frame.coastline} />
                  <path className="coastline" d={frame.coastline} />
                </g>

                {/* Archipelagos at their true position (landscape) */}
                {frame.archipelagos.map((a) =>
                  a.d ? (
                    <path
                      key={a.id}
                      className="archipelago"
                      d={a.d}
                      data-hover={archState(a.id).hover}
                      data-state={archState(a.id).active ? 'active' : undefined}
                      aria-hidden="true"
                    />
                  ) : null,
                )}

                {/* Portrait: classic insets in the sea, part of the map composition */}
                {frame.geoInsets.map((b) => (
                  <g
                    key={b.id}
                    className="geo-inset"
                    role="img"
                    aria-label={archLabel(b.id, 'a11y')}
                    onClick={interactive ? () => onSelect?.(b.parent) : undefined}
                    style={interactive ? { cursor: 'pointer' } : undefined}
                  >
                    <rect
                      className="inset-frame"
                      x={b.x}
                      y={b.y}
                      width={b.w}
                      height={b.h}
                      rx={3}
                      data-hover={archState(b.id).hover}
                      data-state={archState(b.id).active ? 'active' : undefined}
                    />
                    <path
                      className="archipelago"
                      d={b.d}
                      data-hover={archState(b.id).hover}
                      data-state={archState(b.id).active ? 'active' : undefined}
                    />
                  </g>
                ))}

                {focusPath ? (
                  <g aria-hidden="true">
                    <path className="focus-ring-halo" d={focusPath} />
                    <path className="focus-ring" d={focusPath} />
                  </g>
                ) : null}

                {cameraLayer}
              </g>

              {/* Screen-space overlay: constant-size labels, halos and dewdrop pins */}
              <g ref={overlayRef} className="overlay" pointerEvents="none">
                <g data-ax={frame.seaLabel.x} data-ay={frame.seaLabel.y} aria-hidden="true">
                  <text className="sea-label" textAnchor={frame.seaLabel.anchor}>
                    {t('map:bienDong')}
                  </text>
                </g>

                {frame.archipelagos.map((a) =>
                  frame.layout === 'landscape' ? (
                    <g key={a.id}>
                      <g data-ax={a.center[0]} data-ay={a.center[1]} data-r0={(a.bounds[1][0] - a.bounds[0][0]) * 0.6} aria-hidden="true">
                        <circle fill={`url(#${ids.halo})`} r={14} />
                        <circle className="arch-dot" r={2.2} />
                      </g>
                      <g className="arch-label" data-ax={a.center[0]} data-ay={a.id === 'hoang-sa' ? a.bounds[1][1] : a.bounds[0][1]}>
                        <g transform={a.id === 'hoang-sa' ? 'translate(0 18)' : 'translate(0 -22)'}>
                          <title>{archLabel(a.id, 'a11y')}</title>
                          {archLabelGroup(a.id)}
                        </g>
                      </g>
                    </g>
                  ) : (
                    <g key={a.id} className="arch-label" data-ax={a.bounds[0][0]} data-ay={a.bounds[1][1]} aria-hidden="true">
                      <g transform="translate(6 -16)">{archLabelGroup(a.id, 'start')}</g>
                    </g>
                  ),
                )}

                {pins.map((p) => {
                  const xy = frame.projection(p.anchor)
                  if (!xy) return null
                  return (
                    <g key={p.id} data-ax={xy[0]} data-ay={xy[1]} aria-hidden="true">
                      <g data-pin-id={p.id} data-pin-state={p.active ? 'active' : 'idle'}>
                        <g transform={`translate(${-(p.active ? 22 : 14) / 2} ${-(p.active ? 22 : 14) / 2})`}>
                          <Dewdrop size={p.active ? 22 : 14} rippleKey={p.active ? p.id : undefined} />
                        </g>
                        {p.active && p.label ? (
                          <text className="pin-label" lang="vi" x={13} y={4}>
                            {p.label}
                          </text>
                        ) : null}
                      </g>
                    </g>
                  )
                })}
              </g>

              {/* Corner insets: Hoàng Sa & Trường Sa stay on screen at every zoom level */}
              <g ref={cornerRef} className="corner-insets" style={{ opacity: 0 }} aria-hidden="true">
                {corner.map((c) => (
                  <g key={c.id} role="img" aria-label={archLabel(c.id, 'a11y')}>
                    <rect
                      className="inset-frame"
                      x={c.x}
                      y={c.y}
                      width={c.w}
                      height={c.h}
                      rx={3}
                      data-state={archState(c.id).active ? 'active' : undefined}
                    />
                    <path className="archipelago" d={c.d} data-state={archState(c.id).active ? 'active' : undefined} />
                    <g transform={`translate(${c.x + 6} ${c.labelY + 6})`}>{archLabelGroup(c.id, 'start')}</g>
                  </g>
                ))}
              </g>
            </svg>

            {interactive ? (
              <>
                <div
                  ref={tooltipRef}
                  role="presentation"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 z-(--z-hud) max-w-60 rounded-md border border-ink/10 bg-steam/95 px-3 py-2 text-sm text-ink shadow-paper transition-opacity duration-200"
                  style={{ opacity: tipCode ? 1 : 0 }}
                >
                  {tipCode ? (
                    <>
                      <span className="block font-semibold" lang="vi">
                        {provinceName(tipCode)}
                      </span>
                      {dishNames(tipCode).map((n) => (
                        <span key={n} className="block text-ink-soft" lang="vi">
                          {n}
                        </span>
                      ))}
                    </>
                  ) : null}
                </div>
                <div
                  role="group"
                  aria-label={t('map:controls.label')}
                  className="absolute bottom-3 left-3 z-(--z-hud) flex flex-col gap-1.5"
                >
                  {(
                    [
                      ['zoomIn', 1.6, Plus],
                      ['zoomOut', 1 / 1.6, Minus],
                      ['reset', 0, Maximize2],
                    ] as const
                  ).map(([key, factor, Icon]) => (
                    <Button
                      key={key}
                      variant="outline"
                      size="icon-lg"
                      className="size-11 bg-steam/90"
                      onClick={() => zoom(factor)}
                      aria-label={t(`map:controls.${key}`)}
                    >
                      <Icon aria-hidden="true" />
                    </Button>
                  ))}
                </div>
              </>
            ) : null}

            {children}
          </>
        ) : null}
      </div>
    </MapContext>
  )
}

