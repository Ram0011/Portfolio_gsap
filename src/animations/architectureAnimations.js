import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * The portfolio's signature interaction: a request travelling down through the
 * architecture and the response returning back up.
 *
 * Nodes fade in layer by layer; edges draw with stroke-dashoffset; a pulse
 * element rides each edge. Everything is data-attribute driven so the SVG can
 * change shape without touching this file.
 */
export function buildArchitectureTimeline(root) {
  if (!root) return

  const layers = gsap.utils.toArray('[data-arch-layer]', root)
  const edges = gsap.utils.toArray('[data-arch-edge]', root)
  const pulses = gsap.utils.toArray('[data-arch-pulse]', root)
  const steps = gsap.utils.toArray('[data-arch-step]', root)

  // Prime the edges: each hides behind its own length.
  edges.forEach((edge) => {
    const len = edge.getTotalLength?.() ?? 100
    gsap.set(edge, { strokeDasharray: len, strokeDashoffset: len, opacity: 1 })
  })
  gsap.set(layers, { opacity: 0, y: 22 })
  gsap.set(pulses, { opacity: 0 })
  // No [data-arch-step] elements exist in the markup today (the step list is
  // animated by RevealGroup), so guard: gsap.set on an empty target warns.
  if (steps.length) gsap.set(steps, { opacity: 0.25 })

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: root,
      start: 'top 68%',
      once: true,
    },
    defaults: { ease: 'power2.out' },
  })

  layers.forEach((layer, i) => {
    const layerEdges = edges.filter((e) => Number(e.dataset.archEdge) === i)
    const layerPulses = pulses.filter((p) => Number(p.dataset.archPulse) === i)

    tl.to(layer, { opacity: 1, y: 0, duration: 0.7 }, i * 0.62)

    if (steps[i]) {
      tl.to(steps[i], { opacity: 1, duration: 0.5 }, i * 0.62)
    }

    if (layerEdges.length) {
      tl.to(
        layerEdges,
        { strokeDashoffset: 0, duration: 0.85, stagger: 0.07, ease: 'power2.inOut' },
        i * 0.62 + 0.42,
      )
    }

    layerPulses.forEach((pulse) => {
      const path = root.querySelector(`[data-arch-edge-id="${pulse.dataset.archPulseEdge}"]`)
      if (!path) return
      tl.set(pulse, { opacity: 1 }, i * 0.62 + 0.5)
      tl.fromTo(
        pulse,
        { attr: { cy: path.dataset.y1, cx: path.dataset.x1 } },
        {
          attr: { cy: path.dataset.y2, cx: path.dataset.x2 },
          duration: 0.75,
          ease: 'power1.inOut',
        },
        i * 0.62 + 0.5,
      )
      tl.to(pulse, { opacity: 0, duration: 0.2 }, i * 0.62 + 1.18)
    })
  })

  // Response path illuminates back up through the boundary.
  const returnPath = root.querySelector('[data-arch-return]')
  if (returnPath) {
    const len = returnPath.getTotalLength?.() ?? 100
    gsap.set(returnPath, { strokeDasharray: len, strokeDashoffset: -len })
    tl.to(returnPath, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, '>-0.15')
    if (steps[steps.length - 1]) {
      tl.to(steps[steps.length - 1], { opacity: 1, duration: 0.4 }, '<')
    }
  }

  return tl
}

/** Continuous, low-key traffic on the edges once the reveal has played. */
export function architectureAmbient(root) {
  if (!root) return
  const edges = gsap.utils.toArray('[data-arch-edge]', root)
  if (!edges.length) return

  return gsap.to(edges, {
    opacity: 0.45,
    duration: 1.8,
    stagger: { each: 0.18, repeat: -1, yoyo: true },
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
    delay: 2.6,
  })
}
