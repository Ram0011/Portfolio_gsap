import { PERSON, SOCIALS } from "../data/constants.js";
import { scrollToId } from "../hooks/useLenis.js";
import { useCursorAttrs } from "../context/CursorContext.jsx";

/** Minimal close. The wordmark returns, the way the site opened. */
export default function Footer() {
    const cursor = useCursorAttrs("hover");

    return (
        <footer className="relative border-t border-line">
            <div className="container-page py-12">
                <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <button
                            onClick={() => scrollToId("hero")}
                            {...cursor}
                            className="font-display text-3xl font-bold tracking-[-0.04em]"
                            aria-label="Back to top"
                        >
                            RAM<span className="text-accent">.</span>
                        </button>
                        <p className="mono-label mt-3 text-text-secondary">
                            {PERSON.role}
                        </p>
                    </div>

                    <nav
                        aria-label="Elsewhere"
                        className="flex flex-wrap gap-x-8 gap-y-3"
                    >
                        {SOCIALS.map((s) => (
                            <a
                                key={s.label}
                                href={s.href}
                                target={
                                    s.href.startsWith("http")
                                        ? "_blank"
                                        : undefined
                                }
                                rel={
                                    s.href.startsWith("http")
                                        ? "noreferrer noopener"
                                        : undefined
                                }
                                className="mono-label link-underline text-text-secondary transition-colors duration-300 hover:text-text-primary"
                            >
                                {s.label}
                            </a>
                        ))}
                    </nav>
                </div>

                <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="mono-label text-text-tertiary">
                        © {new Date().getFullYear()} {PERSON.name}
                    </p>
                    <p className="mono-label text-text-tertiary">
                        Designed & engineered by Ram · React.js · GSAP
                    </p>
                </div>
            </div>

            {/* Closing wordmark — the black-to-RAM bookend */}
            <div className="relative overflow-hidden" aria-hidden="true">
                <p className="select-none text-center font-display text-[clamp(5rem,26vw,22rem)] font-bold leading-[0.75] tracking-[-0.06em] text-white/[0.035]">
                    RAM
                </p>
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg-primary to-transparent" />
            </div>
        </footer>
    );
}
