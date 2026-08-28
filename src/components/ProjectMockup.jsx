/**
 * Project mockups — original UI compositions, built from DOM primitives so they
 * stay crisp at any resolution and ship as ~0 KB of image payload.
 *
 * Each variant is deliberately distinct: Flat Buddy reads as a dense listings
 * console, Shop as a retail grid, Airbnb Clone as an editorial travel surface,
 * Portfolio as a type-led dark page.
 */

const CHROME_DOTS = ['bg-white/12', 'bg-white/12', 'bg-accent/50']

/** Realistic desktop browser window with perspective and controlled lighting. */
export function BrowserFrame({ url, children, className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-white/10 ${className}`}
      style={{
        background: 'linear-gradient(160deg, #15151d, #0a0a0f)',
        boxShadow:
          '0 50px 100px -40px rgba(0,0,0,0.95), 0 0 0 1px rgba(139,92,246,0.10), inset 0 1px 0 rgba(255,255,255,0.05)',
      }}
    >
      {/* Chrome */}
      <div className="flex items-center gap-3 border-b border-white/6 px-4 py-2.5">
        <div className="flex gap-1.5">
          {CHROME_DOTS.map((c, i) => (
            <span key={i} className={`h-2 w-2 rounded-full ${c}`} />
          ))}
        </div>
        <div className="ml-2 flex min-w-0 flex-1 items-center gap-2 rounded-md bg-black/40 px-2.5 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7dd3a0]" aria-hidden="true" />
          <span className="truncate font-mono text-[9px] tracking-wide text-text-tertiary">
            {url}
          </span>
        </div>
      </div>

      <div className="relative aspect-16/10 overflow-hidden bg-[#07070b]">{children}</div>

      {/* Glass sheen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(118deg, rgba(255,255,255,0.055) 0%, transparent 32%, transparent 74%, rgba(139,92,246,0.05) 100%)',
        }}
      />
    </div>
  )
}

/* ── shared micro-primitives ──────────────────────────────── */

const Bar = ({ w = 'w-full', h = 'h-1.5', tone = 'bg-white/10' }) => (
  <span className={`block rounded-full ${w} ${h} ${tone}`} />
)

const Swatch = ({ className = '', hue = 'from-[#1a1a24] to-[#101017]' }) => (
  <span className={`block rounded-md bg-gradient-to-br ${hue} ${className}`} />
)

export function ProjectMockup({ variant }) {
  if (variant === 'rental') return <RentalMockup />
  if (variant === 'commerce') return <CommerceMockup />
  if (variant === 'travel') return <TravelMockup />
  return <PortfolioMockup />
}

/* ── 01 · Flat Buddy — listings + roommate matching console ── */
function RentalMockup() {
  return (
    <div className="flex h-full text-[8px]">
      {/* Filter rail */}
      <aside className="hidden w-[19%] flex-col gap-3 border-r border-white/6 bg-black/30 p-3 sm:flex">
        <span className="font-mono text-[7px] tracking-widest text-accent">FLATBUDDY</span>
        <div className="flex flex-col gap-2 pt-1">
          {['Listings', 'Roommates', 'Saved', 'Messages'].map((n, i) => (
            <span
              key={n}
              className={`font-mono text-[7px] ${i === 0 ? 'text-text-primary' : 'text-[#3d3d46]'}`}
            >
              {n}
            </span>
          ))}
        </div>
        <span className="mt-2 h-px w-full bg-white/6" />
        <span className="font-mono text-[6px] tracking-widest text-[#3d3d46]">FILTERS</span>
        {['Budget', 'Locality', 'Sharing', 'Furnishing'].map((f) => (
          <div key={f} className="flex flex-col gap-1.5">
            <span className="font-mono text-[6px] text-[#55555f]">{f}</span>
            <span className="relative block h-0.5 w-full rounded-full bg-white/8">
              <span className="absolute inset-y-0 left-0 w-2/3 rounded-full bg-accent/70" />
            </span>
          </div>
        ))}
      </aside>

      {/* Results */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-white/6 px-3 py-2">
          <div className="flex flex-1 items-center rounded bg-white/[0.04] px-2 py-1">
            <span className="font-mono text-[7px] text-[#55555f]">Search locality or landmark</span>
          </div>
          {['Rent', 'Roommate'].map((t, i) => (
            <span
              key={t}
              className={`rounded-full px-2 py-0.5 font-mono text-[6px] ${
                i === 0 ? 'bg-accent text-white' : 'border border-white/10 text-[#55555f]'
              }`}
            >
              {t}
            </span>
          ))}
        </div>

        <div className="grid flex-1 grid-cols-3 gap-2 p-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-1.5 rounded-md border border-white/6 bg-white/[0.02] p-1.5">
              <Swatch
                className="aspect-4/3 w-full"
                hue={i % 3 === 0 ? 'from-[#2a2140] to-[#12121a]' : 'from-[#1c1c26] to-[#0e0e14]'}
              />
              <Bar w="w-4/5" h="h-1" tone="bg-white/16" />
              <Bar w="w-1/2" h="h-1" tone="bg-white/8" />
              <div className="mt-0.5 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-accent/60" />
                <Bar w="w-2/5" h="h-1" tone="bg-accent/25" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Match panel */}
      <aside className="hidden w-[22%] flex-col gap-2.5 border-l border-white/6 bg-black/30 p-3 lg:flex">
        <span className="font-mono text-[6px] tracking-widest text-[#3d3d46]">ROOMMATE MATCH</span>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-2 rounded-md border border-white/6 p-1.5">
            <span className="h-4 w-4 shrink-0 rounded-full bg-gradient-to-br from-[#3a2a5c] to-[#16161e]" />
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <Bar w="w-full" h="h-1" tone="bg-white/14" />
              <Bar w="w-2/3" h="h-1" tone="bg-white/7" />
            </span>
          </div>
        ))}
        <div className="mt-auto rounded-md border border-accent/25 bg-accent/8 p-2">
          <span className="font-mono text-[6px] text-accent">RBAC · JWT SESSION</span>
        </div>
      </aside>
    </div>
  )
}

/* ── 02 · Shop — storefront grid + cart + checkout ─────────── */
function CommerceMockup() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/6 px-4 py-2">
        <span className="font-display text-[10px] font-bold tracking-tight">
          SHOP<span className="text-accent">.</span>
        </span>
        <div className="hidden gap-3 sm:flex">
          {['New', 'Men', 'Women', 'Accessories'].map((n, i) => (
            <span key={n} className={`font-mono text-[6px] ${i === 0 ? 'text-accent' : 'text-[#4a4a54]'}`}>
              {n}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[6px] text-[#4a4a54]">Account</span>
          <span className="relative rounded border border-accent/30 px-1.5 py-0.5 font-mono text-[6px] text-accent">
            Cart
            <span className="absolute -right-1 -top-1 h-1.5 w-1.5 rounded-full bg-accent" />
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Catalogue */}
        <div className="flex min-w-0 flex-1 flex-col gap-2 p-3">
          <div className="flex items-center gap-1.5">
            <Bar w="w-16" h="h-1.5" tone="bg-white/18" />
            <span className="ml-auto font-mono text-[6px] text-[#3d3d46]">Sort · Price</span>
          </div>
          <div className="grid flex-1 grid-cols-4 gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-1">
                <Swatch
                  className="aspect-square w-full"
                  hue={i === 2 ? 'from-[#312349] to-[#14141c]' : 'from-[#1b1b24] to-[#0d0d12]'}
                />
                <Bar w="w-3/4" h="h-1" tone="bg-white/14" />
                <Bar w="w-1/3" h="h-1" tone="bg-accent/30" />
              </div>
            ))}
          </div>
        </div>

        {/* Cart / checkout */}
        <aside className="hidden w-[27%] flex-col gap-2 border-l border-white/6 bg-black/30 p-3 sm:flex">
          <span className="font-mono text-[6px] tracking-widest text-[#3d3d46]">ORDER SUMMARY</span>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <Swatch className="h-6 w-6 shrink-0" />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <Bar w="w-full" h="h-1" tone="bg-white/14" />
                <Bar w="w-1/2" h="h-1" tone="bg-white/7" />
              </span>
            </div>
          ))}
          <span className="my-1 h-px w-full bg-white/6" />
          {['Subtotal', 'Shipping', 'Total'].map((r, i) => (
            <div key={r} className="flex items-center justify-between">
              <span className={`font-mono text-[6px] ${i === 2 ? 'text-text-primary' : 'text-[#4a4a54]'}`}>
                {r}
              </span>
              <Bar w="w-8" h="h-1" tone={i === 2 ? 'bg-white/25' : 'bg-white/10'} />
            </div>
          ))}
          <div className="mt-auto rounded bg-accent py-1.5 text-center font-mono text-[6px] tracking-widest text-white">
            CHECKOUT
          </div>
          <span className="text-center font-mono text-[5px] text-[#3d3d46]">
            Auth required · Express + MongoDB
          </span>
        </aside>
      </div>
    </div>
  )
}

/* ── 03 · Airbnb Clone — editorial travel discovery ────────── */
function TravelMockup() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-2">
        <span className="font-display text-[10px] font-bold tracking-tight text-accent">stayfinder</span>
        <div className="flex items-center gap-0 divide-x divide-white/8 rounded-full border border-white/10 px-1 py-0.5">
          {['Anywhere', 'Any week', 'Guests'].map((s, i) => (
            <span
              key={s}
              className={`px-2 font-mono text-[6px] ${i === 0 ? 'text-text-primary' : 'text-[#4a4a54]'}`}
            >
              {s}
            </span>
          ))}
          <span className="ml-1 flex h-3 w-3 items-center justify-center rounded-full bg-accent text-[5px] text-white">
            ⌕
          </span>
        </div>
        <span className="font-mono text-[6px] text-[#4a4a54]">Host</span>
      </div>

      {/* Hero listing */}
      <div className="relative mx-3 overflow-hidden rounded-lg" style={{ height: '42%' }}>
        <div className="absolute inset-0 bg-gradient-to-br from-[#33254e] via-[#1a1726] to-[#0b0b10]" />
        {/* Horizon suggestion */}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-2 left-3 flex flex-col gap-1">
          <Bar w="w-24" h="h-1.5" tone="bg-white/45" />
          <Bar w="w-14" h="h-1" tone="bg-white/20" />
        </div>
        <div className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/40 px-2 py-0.5 font-mono text-[6px] text-white/70">
          Dates available
        </div>
      </div>

      {/* Discovery strip + booking */}
      <div className="flex min-h-0 flex-1 gap-2 p-3">
        <div className="flex min-w-0 flex-1 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex min-w-0 flex-1 flex-col gap-1">
              <Swatch
                className="aspect-4/3 w-full"
                hue={i % 2 ? 'from-[#252036] to-[#101016]' : 'from-[#1d2333] to-[#0e0e14]'}
              />
              <Bar w="w-full" h="h-1" tone="bg-white/14" />
              <Bar w="w-1/2" h="h-1" tone="bg-white/7" />
            </div>
          ))}
        </div>
        <aside className="hidden w-[26%] flex-col gap-1.5 rounded-md border border-white/8 bg-white/[0.02] p-2 lg:flex">
          <span className="font-mono text-[6px] tracking-widest text-[#3d3d46]">RESERVE</span>
          <div className="grid grid-cols-2 gap-1">
            {['Check in', 'Check out'].map((d) => (
              <div key={d} className="rounded border border-white/8 p-1">
                <span className="block font-mono text-[5px] text-[#3d3d46]">{d}</span>
                <Bar w="w-full" h="h-1" tone="bg-white/12" />
              </div>
            ))}
          </div>
          <Bar w="w-full" h="h-1" tone="bg-white/8" />
          <div className="mt-auto rounded bg-accent py-1 text-center font-mono text-[6px] text-white">
            BOOK
          </div>
        </aside>
      </div>
    </div>
  )
}

/* ── 04 · Portfolio — type-led dark page ───────────────────── */
function PortfolioMockup() {
  return (
    <div className="relative flex h-full flex-col justify-center overflow-hidden px-5">
      <div
        className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-60 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.4), transparent 70%)' }}
      />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 py-2.5">
        <span className="font-mono text-[7px] tracking-widest text-accent">RAM</span>
        <div className="flex gap-3">
          {['Work', 'About', 'Contact'].map((n) => (
            <span key={n} className="font-mono text-[6px] text-[#4a4a54]">
              {n}
            </span>
          ))}
        </div>
      </div>

      <span className="font-mono text-[6px] tracking-widest text-[#4a4a54]">CREATIVE DEVELOPER</span>
      <h4 className="mt-1 font-display text-[clamp(1rem,3.4vw,1.75rem)] font-bold leading-[0.9] tracking-[-0.04em]">
        BUILDING
        <br />
        <span className="text-accent">INTERFACES</span>
      </h4>
      <div className="mt-3 flex gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Swatch key={i} className="h-8 flex-1" hue="from-[#1c1c26] to-[#0d0d12]" />
        ))}
      </div>
      <div className="absolute inset-x-5 bottom-2.5 flex items-center justify-between">
        <span className="font-mono text-[5px] text-[#3d3d46]">NEXT.JS · ACETERNITY UI</span>
        <span className="font-mono text-[5px] text-[#3d3d46]">SCROLL ↓</span>
      </div>
    </div>
  )
}
