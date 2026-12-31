import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { Menu, X } from 'lucide-react'
import { NAV_LINKS, PERSON, SOCIALS } from '../data/constants.js'
import { lockScroll, scrollToId } from '../hooks/useLenis.js'
import { useCursorAttrs } from '../context/CursorContext.jsx'
import { useIsDesktop } from '../hooks/useMediaQuery.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

export default function Navbar({ navRef }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const isDesktop = useIsDesktop()
  const navigate = useNavigate()
  const location = useLocation()

  // Sliding hover indicator geometry, measured from the hovered link.
  const listRef = useRef(null)
  const indicatorRef = useRef(null)

  useEffect(() => {
    let last = window.scrollY > 40
    setScrolled(last)
    const onScroll = () => {
      const next = window.scrollY > 40
      if (next === last) return
      last = next
      setScrolled(next)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id) => {
    setMenuOpen(false)

    // Unlock scroll immediately when closing menu
    lockScroll(false)

    if (location.pathname !== '/') {
      navigate('/')
      // Wait for the route to paint before measuring the target.
      setTimeout(() => scrollToId(id, -80), 700)
    } else {
      // Small delay to let menu close animation start, then navigate
      setTimeout(() => scrollToId(id, -80), 100)
    }
  }

  const moveIndicator = (e) => {
    if (!isDesktop || !indicatorRef.current || !listRef.current) return
    const item = e.currentTarget
    const listBox = listRef.current.getBoundingClientRect()
    const box = item.getBoundingClientRect()
    gsap.to(indicatorRef.current, {
      x: box.left - listBox.left,
      width: box.width,
      opacity: 1,
      duration: 0.42,
      ease: 'expo.out',
    })
  }

  const hideIndicator = () => {
    if (!indicatorRef.current) return
    gsap.to(indicatorRef.current, { opacity: 0, duration: 0.3 })
  }

  return (
    <>
      <header
        ref={navRef}
        className={[
          'fixed inset-x-0 top-0 z-70 transition-[padding,border-color] duration-500 ease-out-expo',
          scrolled
            ? 'border-b border-white/8 py-3'
            : 'border-b border-transparent py-6',
        ].join(' ')}
        style={scrolled ? {
          // Opaque gradient instead of a fixed full-width backdrop blur: a
          // blur layer has to re-blur everything moving underneath it on every
          // scroll frame, which taxes the whole page.
          background: 'linear-gradient(to bottom, rgba(9, 9, 13, 0.95), rgba(5, 5, 7, 0.92))',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.48), inset 0 1px 0 0 rgba(255, 255, 255, 0.06), inset 0 -1px 0 0 rgba(0, 0, 0, 0.2)',
        } : undefined}
      >
        <nav
          className="container-page flex items-center justify-between"
          aria-label="Primary"
        >
          <button
            onClick={() => go('hero')}
            className="group flex items-baseline gap-2.5 text-left"
            aria-label={`${PERSON.name} — back to top`}
          >
            <span className="font-display text-lg font-bold tracking-tight">
              RAM<span className="text-accent">.</span>
            </span>
            <span className="mono-label hidden text-text-tertiary transition-colors duration-300 group-hover:text-text-secondary sm:block">
              Software Engineer
            </span>
          </button>

          {/* Desktop links */}
          <div
            ref={listRef}
            onMouseLeave={hideIndicator}
            className="relative hidden items-center gap-1 md:flex"
          >
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 -z-10 rounded-full bg-white/6 opacity-0"
            />
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                onClick={() => go(link.id)}
                onMouseEnter={moveIndicator}
                onFocus={moveIndicator}
                className="mono-label px-4 py-2.5 text-text-secondary transition-colors duration-300 hover:text-text-primary focus-visible:text-text-primary"
              >
                {link.label}
              </button>
            ))}
            <ContactPill onClick={() => go('contact')} />
          </div>

          {/* Mobile trigger */}
          <button
            onClick={() => setMenuOpen(true)}
            className="mono-label flex items-center gap-2 text-text-secondary md:hidden"
            aria-expanded={menuOpen}
            aria-label="Open menu"
          >
            Menu
            <Menu size={18} strokeWidth={1.5} />
          </button>
        </nav>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} onNavigate={go} />
    </>
  )
}

function ContactPill({ onClick }) {
  const cursor = useCursorAttrs('expand', "Let's talk")
  return (
    <button
      onClick={onClick}
      {...cursor}
      className="mono-label ml-3 rounded-full border border-line-strong px-5 py-2.5 text-text-primary transition-colors duration-300 hover:border-accent hover:text-accent"
    >
      Let’s talk
    </button>
  )
}

/** Full-screen dark overlay menu, GSAP-driven, with focus trapped inside. */
function MobileMenu({ open, onClose, onNavigate }) {
  const root = useRef(null)
  const panelRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!root.current) return
    lockScroll(open)

    const items = root.current.querySelectorAll('[data-menu-item]')

    if (reduced) {
      gsap.set(root.current, { autoAlpha: open ? 1 : 0 })
      gsap.set(items, { opacity: 1, y: 0 })
      return () => lockScroll(false)
    }

    const ctx = gsap.context(() => {
      if (open) {
        gsap
          .timeline()
          .set(root.current, { autoAlpha: 1, pointerEvents: 'auto' })
          .fromTo(
            panelRef.current,
            { clipPath: 'inset(0% 0% 100% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.62, ease: 'expo.inOut' },
          )
          .fromTo(
            items,
            { yPercent: 110, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.055, ease: 'expo.out' },
            '-=0.3',
          )
      } else {
        gsap
          .timeline()
          .to(items, { opacity: 0, duration: 0.2 })
          .to(
            panelRef.current,
            { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.5, ease: 'expo.inOut' },
            '<',
          )
          .set(root.current, { autoAlpha: 0, pointerEvents: 'none' })
      }
    }, root)

    return () => {
      ctx.revert()
      lockScroll(false)
    }
  }, [open, reduced])

  // Escape closes; the trigger regains focus naturally on unmount of the overlay.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <div
      ref={root}
      className="invisible fixed inset-0 z-80 opacity-0 md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      aria-hidden={!open}
    >
      <div ref={panelRef} className="absolute inset-0 bg-bg-secondary">
        <div className="grid-veil absolute inset-0 opacity-40" aria-hidden="true" />
        <div
          className="absolute -right-1/4 top-0 h-[60vh] w-[80vw] rounded-full opacity-50"
          style={{
            background:
              'radial-gradient(circle, rgba(139,92,246,0.32) 0%, rgba(139,92,246,0.15) 30%, rgba(139,92,246,0.045) 55%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        <div className="container-page relative flex h-full flex-col justify-between py-6">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold">
              RAM<span className="text-accent">.</span>
            </span>
            <button
              onClick={onClose}
              className="mono-label flex items-center gap-2 text-text-secondary"
              aria-label="Close menu"
            >
              Close
              <X size={18} strokeWidth={1.5} />
            </button>
          </div>

          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link, i) => (
              <li key={link.id} className="overflow-hidden">
                <button
                  data-menu-item
                  onClick={() => onNavigate(link.id)}
                  className="flex w-full items-baseline gap-4 py-2 text-left"
                  tabIndex={open ? 0 : -1}
                >
                  <span className="mono-label text-accent">0{i + 1}</span>
                  <span className="font-display text-[clamp(2.5rem,13vw,4rem)] font-semibold leading-[0.95] tracking-tight">
                    {link.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div data-menu-item className="flex flex-col gap-4">
            <div className="hairline" />
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith('http') ? '_blank' : undefined}
                  rel={s.href.startsWith('http') ? 'noreferrer noopener' : undefined}
                  className="mono-label text-text-secondary"
                  tabIndex={open ? 0 : -1}
                >
                  {s.label}
                </a>
              ))}
            </div>
            <p className="mono-label text-text-tertiary">{PERSON.location}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
