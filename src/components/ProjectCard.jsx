import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Github } from "lucide-react";
import { gsap } from "gsap";
import { BrowserFrame, ProjectMockup } from "./ProjectMockup.jsx";
import { useCursorAttrs } from "../context/CursorContext.jsx";
import { useIsDesktop } from "../hooks/useMediaQuery.js";
import { useReducedMotion } from "../hooks/useReducedMotion.js";

/**
 * One project panel. Hover lifts the media, advances the title, rotates the
 * arrow and surfaces the metadata row. The whole panel is a single link, so
 * keyboard users get the same target as pointer users.
 */
export default function ProjectCard({ project, index, horizontal = false }) {
    const root = useRef(null);
    const mediaRef = useRef(null);
    const isDesktop = useIsDesktop();
    const reduced = useReducedMotion();
    const viewCursor = useCursorAttrs("expand", "View");

    useEffect(() => {
        if (!isDesktop || reduced || !root.current) return;

        const el = root.current;
        const media = mediaRef.current;

        const ctx = gsap.context(() => {
            // Resting state is applied here, not in classes, so touch/reduced-motion
            // users always see the metadata at full strength.
            gsap.set("[data-card-meta]", { opacity: 0.42, y: 8 });

            const tl = gsap
                .timeline({
                    paused: true,
                    defaults: { duration: 0.6, ease: "expo.out" },
                })
                .to(media, { scale: 1.035, y: -10 }, 0)
                .to("[data-card-title]", { x: 14 }, 0)
                .to("[data-card-arrow]", { rotate: 45, x: 4, y: -4 }, 0)
                .to(
                    "[data-card-meta]",
                    { opacity: 1, y: 0, duration: 0.5 },
                    0.05,
                )
                .to("[data-card-glow]", { opacity: 1, duration: 0.7 }, 0);

            const enter = () => tl.play();
            const leave = () => tl.reverse();

            el.addEventListener("mouseenter", enter);
            el.addEventListener("mouseleave", leave);
            el.addEventListener("focusin", enter);
            el.addEventListener("focusout", leave);

            return () => {
                el.removeEventListener("mouseenter", enter);
                el.removeEventListener("mouseleave", leave);
                el.removeEventListener("focusin", enter);
                el.removeEventListener("focusout", leave);
            };
        }, root);

        return () => ctx.revert();
    }, [isDesktop, reduced]);

    return (
        <article
            ref={root}
            className={[
                "group relative",
                horizontal
                    ? "w-[min(70vw,750px)] shrink-0 lg:w-[min(65vw,720px)] xl:w-[min(58vw,680px)] 2xl:w-[min(52vw,700px)]"
                    : "w-full",
            ].join(" ")}
        >
            {/* Accent bloom behind the media */}
            <div
                data-card-glow
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 -z-10 opacity-0 blur-3xl"
                style={{
                    background:
                        "radial-gradient(ellipse at 50% 40%, rgba(139,92,246,0.20), transparent 70%)",
                }}
            />

            <Link
                to={`/work/${project.slug}`}
                {...viewCursor}
                className="block mt-2 lg:mt-36"
                aria-label={`${project.title} — ${project.subtitle}. Open case study.`}
            >
                {/* Header row */}
                <div className="flex items-end justify-between gap-6 border-b border-line pb-5">
                    <div className="min-w-0">
                        <div className="flex items-center gap-3">
                            <span className="mono-label text-accent">
                                {project.id}
                            </span>
                            <span
                                className="h-px w-6 bg-line-strong"
                                aria-hidden="true"
                            />
                            <span className="mono-label text-text-tertiary">
                                {project.category}
                            </span>
                        </div>
                        <h3
                            data-card-title
                            className="mt-3 font-display text-[clamp(1.5rem,4.2vw,3.2rem)] font-bold uppercase leading-[0.9] tracking-[-0.035em]"
                        >
                            {project.title}
                        </h3>
                    </div>

                    <span
                        data-card-arrow
                        aria-hidden="true"
                        className="mb-2 hidden shrink-0 text-text-secondary sm:block"
                    >
                        <ArrowUpRight size={30} strokeWidth={1.2} />
                    </span>
                </div>

                {/* Media */}
                <div className="mt-6 overflow-hidden rounded-xl sm:mt-8">
                    <div ref={mediaRef} className="will-change-transform">
                        <BrowserFrame
                            url={`${project.slug}.app / ${project.subtitle.toLowerCase()}`}
                        >
                            <ProjectMockup variant={project.mockup} />
                        </BrowserFrame>
                    </div>
                </div>

                {/* Copy */}
                <div className="mt-6 grid gap-6 sm:mt-8 sm:grid-cols-12">
                    <div className="sm:col-span-7">
                        <p className="font-display text-lg font-medium tracking-tight text-text-primary sm:text-xl">
                            {project.subtitle}
                        </p>
                        <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-text-secondary">
                            {project.description}
                        </p>
                    </div>

                    <div data-card-meta className="sm:col-span-5">
                        <p className="mono-label text-text-tertiary">Stack</p>
                        <ul className="mt-3 flex flex-wrap gap-x-2 gap-y-1.5">
                            {project.technologies.map((t) => (
                                <li
                                    key={t}
                                    className="rounded-full border border-line px-2.5 py-1 font-mono text-[0.625rem] tracking-wide text-text-secondary"
                                >
                                    {t}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </Link>

            {/* Secondary actions live outside the main link */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                    to={`/work/${project.slug}`}
                    className="mono-label link-underline text-text-primary"
                    {...viewCursor}
                >
                    Read case study
                </Link>
                {project.github && (
                    <ExternalAction
                        href={project.github}
                        label="Code"
                        kind="code"
                    />
                )}
                {project.live && (
                    <ExternalAction
                        href={project.live}
                        label="Live"
                        kind="visit"
                    />
                )}
                <span className="mono-label ml-auto text-text-tertiary">
                    {project.year}
                </span>
            </div>
        </article>
    );
}

function ExternalAction({ href, label, kind }) {
    const cursor = useCursorAttrs("expand", kind === "code" ? "Code" : "Visit");
    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            {...cursor}
            className="mono-label link-underline flex items-center gap-2 text-text-secondary transition-colors duration-300 hover:text-text-primary"
        >
            {kind === "code" ? (
                <Github size={13} strokeWidth={1.5} />
            ) : (
                <ArrowUpRight size={13} strokeWidth={1.5} />
            )}
            {label}
        </a>
    );
}
