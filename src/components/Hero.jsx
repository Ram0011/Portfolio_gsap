import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ArrowDown } from "lucide-react";
import HeroBackground from "./HeroBackground.jsx";
import CodeBuddy from "./CodeBuddy.jsx";
import { PERSON } from "../data/constants.js";
import {
    buildHeroTimeline,
    heroScrollOut,
    scrollIndicatorLoop,
} from "../animations/heroAnimations.js";
import { afterFonts } from "../animations/scrollAnimations.js";
import { useReducedMotion } from "../hooks/useReducedMotion.js";
import { scrollToId } from "../hooks/useLenis.js";
import { useCursorAttrs } from "../context/CursorContext.jsx";

/**
 * The statement, not a resume headline. Left-aligned composition, oversized
 * type, wave field behind, live 3D code buddy anchoring the lower right.
 *
 * `introDone` gates the entrance so the reveal starts the instant the preloader
 * splits — never before.
 */
export default function Hero({ introDone, introExiting = false, navRef }) {
    const section = useRef(null);
    const contentRef = useRef(null);
    const greetingRef = useRef(null);
    const nameRef = useRef(null);
    const roleRef = useRef(null);
    const statementRef = useRef(null);
    const stackRef = useRef(null);
    const accentRef = useRef(null);
    const meshRef = useRef(null);
    const characterRef = useRef(null);
    const indicatorRef = useRef(null);
    const indicatorLineRef = useRef(null);

    const reduced = useReducedMotion();
    const scrollCursor = useCursorAttrs("hover");

    useEffect(() => {
        if (!introDone) return;

        if (reduced) {
            // Nothing to animate — the markup is already in its final state.
            return;
        }

        let heroSplit = null;
        let ctx = null;

        const cancel = afterFonts(() => {
            ctx = gsap.context(() => {
                const built = buildHeroTimeline({
                    nav: navRef?.current,
                    greeting: greetingRef.current,
                    name: nameRef.current,
                    role: roleRef.current,
                    statement: statementRef.current,
                    stackLine: stackRef.current,
                    accentLine: accentRef.current,
                    mesh: meshRef.current,
                    character: characterRef.current,
                    indicator: indicatorRef.current,
                });
                heroSplit = built;

                heroScrollOut({
                    section: section.current,
                    content: contentRef.current,
                    character: characterRef.current,
                });

                scrollIndicatorLoop(indicatorLineRef.current);
            }, section);
        });

        return () => {
            cancel();
            ctx?.revert();
            heroSplit?.revert();
        };
    }, [introDone, reduced, navRef]);

    return (
        <section
            ref={section}
            id="hero"
            className="relative flex min-h-screen flex-col justify-center overflow-hidden pt-28 pb-16 lg:py-28"
        >
            {/* Wave field */}
            <div ref={meshRef} className="absolute inset-0 -z-10">
                {/* Loop is held while the preloader counts — see CodeBuddy. */}
                <HeroBackground active={introDone || introExiting} />
                <div className="absolute inset-0 bg-gradient-to-b from-bg-primary/85 via-transparent to-bg-primary" />
            </div>

            {/* Ambient key light, top right — pure gradient, no blur filter */}
            <div
                aria-hidden="true"
                className="absolute -right-[14%] -top-[22%] -z-10 h-[85vh] w-[85vw] opacity-70"
                style={{
                    background:
                        "radial-gradient(circle, rgba(124,58,237,0.20) 0%, rgba(124,58,237,0.09) 28%, rgba(124,58,237,0.025) 52%, transparent 70%)",
                }}
            />

            <div className="container-page relative">
                <div className="grid items-start gap-12 lg:grid-cols-12 lg:items-center lg:gap-8">
                    {/* ── Type composition ─────────────────────────────── */}
                    <div
                        ref={contentRef}
                        className="lg:col-span-6"
                    >
                        <div className="flex gap-6 lg:gap-8">
                            {/* Vertical accent rule that grows on entrance */}
                            <div className="hidden shrink-0 pt-4 sm:block">
                                <span
                                    ref={accentRef}
                                    className="block h-full min-h-[220px] w-px origin-top bg-gradient-to-b from-accent via-accent/40 to-transparent"
                                    aria-hidden="true"
                                />
                            </div>

                            <div className="min-w-0">
                                <p
                                    ref={greetingRef}
                                    className="eyebrow mb-4 text-text-secondary sm:mb-6"
                                >
                                    Hi, I’m
                                </p>

                                <h1
                                    ref={nameRef}
                                    className="hero-name font-bold leading-[0.84] tracking-[-0.045em]"
                                >
                                    <span className="text-accent">
                                        Ramprakash
                                    </span>
                                </h1>

                                <p
                                    ref={roleRef}
                                    className="mt-5 font-display text-display-sm font-semibold uppercase leading-[1.05] tracking-[-0.02em] text-text-primary sm:mt-7"
                                >
                                    Full Stack
                                    <br className="hidden sm:block" />{" "}
                                    <span className="text-text-secondary">
                                        Software Engineer
                                    </span>
                                </p>

                                <p
                                    ref={statementRef}
                                    className="mt-7 max-w-[46ch] text-base leading-relaxed text-text-secondary sm:mt-9 sm:text-lg"
                                >
                                    {PERSON.statement}
                                </p>

                                <div
                                    ref={stackRef}
                                    className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2"
                                >
                                    {PERSON.stackLine
                                        .split(" / ")
                                        .map((t, i) => (
                                            <span
                                                key={t}
                                                className="flex items-center gap-3"
                                            >
                                                {i > 0 && (
                                                    <span
                                                        className="h-3 w-px bg-line-strong"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                <span className="mono-label text-text-tertiary">
                                                    {t}
                                                </span>
                                            </span>
                                        ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── 3D code buddy ────────────────────────────────── */}
                    <div
                        ref={characterRef}
                        className="relative lg:col-span-6"
                    >
                        <CodeBuddy introDone={introDone} introExiting={introExiting} />
                    </div>
                </div>
            </div>

            {/* ── Scroll indicator ───────────────────────────────── */}
            <div
                ref={indicatorRef}
                className="container-page absolute inset-x-0 bottom-6 flex items-center justify-between"
            >
                <button
                    onClick={() => scrollToId("manifesto", -40)}
                    {...scrollCursor}
                    className="group flex items-center gap-4 text-left"
                >
                    <span className="relative block h-10 w-px overflow-hidden bg-line">
                        <span
                            ref={indicatorLineRef}
                            className="absolute inset-x-0 top-0 block h-full bg-accent"
                        />
                    </span>
                    <span className="mono-label text-text-secondary transition-colors duration-300 group-hover:text-text-primary">
                        Scroll to explore
                    </span>
                    <ArrowDown
                        size={14}
                        strokeWidth={1.5}
                        className="text-text-tertiary transition-transform duration-500 group-hover:translate-y-1"
                    />
                </button>

                <span className="mono-label hidden text-text-tertiary sm:block">
                    {PERSON.location}
                </span>
            </div>
        </section>
    );
}
