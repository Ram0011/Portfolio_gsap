import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProjectCard from "./ProjectCard.jsx";
import { PROJECTS } from "../data/projects.js";
import { RevealHeading, SectionLabel } from "./Primitives.jsx";
import {
    horizontalProjectScroll,
    revealProjectPanels,
} from "../animations/projectAnimations.js";
import { useIsDesktop } from "../hooks/useMediaQuery.js";
import { useReducedMotion } from "../hooks/useReducedMotion.js";

gsap.registerPlugin(ScrollTrigger);

/**
 * Selected work.
 *
 * Desktop: the section pins and the track translates horizontally, capped at
 * 1.15× the travel distance so the hold is short. Tablet and mobile get plain
 * vertical panels — forcing sideways scroll on touch trades usability for a
 * trick, and the spec rules that out.
 */
export default function Projects() {
    const section = useRef(null);
    const track = useRef(null);
    const isDesktop = useIsDesktop();
    const reduced = useReducedMotion();
    const useHorizontal = isDesktop && !reduced;

    useEffect(() => {
        if (!section.current) return;
        const sectionEl = section.current;

        // Sticky runway: one viewport for the panel plus 1.15× the horizontal
        // travel distance. Set before the ScrollTrigger is created so its
        // start/end measure the final height.
        let measure = null;
        let cancelled = false;
        if (useHorizontal) {
            measure = () => {
                if (cancelled || !track.current) return;
                const distance = Math.max(
                    0,
                    track.current.scrollWidth - window.innerWidth,
                );
                const next = Math.round(
                    window.innerHeight + distance * 1.15,
                );
                if (Math.abs(sectionEl.offsetHeight - next) < 1) return;
                sectionEl.style.height = `${next}px`;
            };
            measure();
            window.addEventListener("resize", measure);
            // Late font swap can change the trailing card width.
            document.fonts?.ready.then(measure);
        }

        const ctx = gsap.context(() => {
            if (useHorizontal) {
                const tween = horizontalProjectScroll({
                    section: sectionEl,
                    track: track.current,
                });
                revealProjectPanels("[data-project-panel]", {
                    horizontal: true,
                    scroller: tween,
                });
            } else if (!reduced) {
                revealProjectPanels("[data-project-panel]");
            }
        }, section);

        return () => {
            cancelled = true;
            if (measure) window.removeEventListener("resize", measure);
            ctx.revert();
            if (useHorizontal) sectionEl.style.height = "";
        };
    }, [useHorizontal, reduced]);

    return (
        <>
            {/* Heading sits outside the pinned region so it scrolls away normally */}
            <div
                id="work"
                className="container-page scroll-mt-24 pt-32 lg:scroll-mt-28 lg:pt-40"
            >
                <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <SectionLabel index="02" label="Selected work" />
                        <RevealHeading
                            as="h2"
                            className="mt-8 text-display-sm font-bold uppercase leading-[0.95] sm:text-display-md"
                        >
                            Systems I've built.
                        </RevealHeading>
                    </div>
                    <p className="max-w-[36ch] text-sm leading-relaxed text-text-secondary lg:max-w-[40ch]">
                        Four projects, each one a different shape of the same
                        problem: what happens between an interface and the data
                        it depends on.
                        <span className="mt-2 block text-text-tertiary">
                            {useHorizontal
                                ? "Keep scrolling — the work moves sideways."
                                : "Scroll for the full set."}
                        </span>
                    </p>
                </div>
            </div>

            {useHorizontal ? (
                <section
                    ref={section}
                    aria-label="Selected work"
                    className="relative mt-20"
                >
                    <div className="sticky top-0 flex h-screen items-center overflow-hidden">
                        <div
                            ref={track}
                            className="flex items-start gap-24 pl-[clamp(1.25rem,5vw,5rem)] pr-[30vw] will-change-transform"
                        >
                            {PROJECTS.map((project, i) => (
                                <div key={project.slug} data-project-panel>
                                    <ProjectCard
                                        project={project}
                                        index={i}
                                        horizontal
                                    />
                                </div>
                            ))}
                            <TrackEnd />
                        </div>

                        <HorizontalProgress section={section} />
                    </div>
                </section>
            ) : (
                <section
                    ref={section}
                    aria-label="Selected work"
                    className="container-page pb-section pt-16"
                >
                    <div className="flex flex-col gap-24 sm:gap-32">
                        {PROJECTS.map((project, i) => (
                            <div key={project.slug} data-project-panel>
                                <ProjectCard project={project} index={i} />
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </>
    );
}

/** Closing card in the horizontal track — releases the user deliberately. */
function TrackEnd() {
    return (
        <div data-project-panel className="w-[36vw] shrink-0">
            <p className="mono-label text-text-tertiary">
                End of selected work
            </p>
            <p className="mt-5 lg:mt-48 font-display text-display-sm font-semibold leading-[1] tracking-[-0.03em]">
                Next: what's
                <br />
                <span className="text-accent">under</span> the
                <br />
                interface.
            </p>
            <span
                className="mt-6 block h-px w-24 bg-line-accent"
                aria-hidden="true"
            />
        </div>
    );
}

/** Thin progress rule showing position through the sticky track. */
function HorizontalProgress({ section }) {
    const bar = useRef(null);

    useEffect(() => {
        if (!bar.current || !section.current) return;
        // Same range as the track tween: top of the section to its bottom.
        const ctx = gsap.context(() => {
            gsap.fromTo(
                bar.current,
                { scaleX: 0 },
                {
                    scaleX: 1,
                    transformOrigin: "left center",
                    ease: "none",
                    scrollTrigger: {
                        trigger: section.current,
                        start: "top top",
                        end: "bottom bottom",
                        scrub: true,
                        invalidateOnRefresh: true,
                    },
                },
            );
        });
        return () => ctx.revert();
    }, [section]);

    return (
        <div className="container-page pointer-events-none absolute inset-x-0 bottom-10 flex items-center gap-4">
            <span className="mono-label text-text-tertiary">01</span>
            <span className="relative h-px flex-1 bg-line">
                <span
                    ref={bar}
                    className="absolute inset-0 block origin-left bg-accent"
                />
            </span>
            <span className="mono-label text-text-tertiary">04</span>
        </div>
    );
}
