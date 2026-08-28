/**
 * Single source of truth for identity + contact.
 *
 * NOTE ON SOCIAL URLS: the resume supplied only an email address. The GitHub and
 * LinkedIn handles below are structural placeholders so the links render and are
 * keyboard-reachable — replace them with the real profile URLs before deploying.
 */
export const PERSON = {
    name: "Ramprakash A. Ramtekkar",
    shortName: "Ramprakash",
    mark: "RAM",
    role: "Full Stack Software Engineer",
    roleShort: "Full Stack Engineer",
    location: "Pune, Maharashtra",
    email: "ramprakashramtekkar@gmail.com",
    statement:
        "I build scalable web applications, APIs and software systems across the frontend, backend and infrastructure.",
    stackLine:
        "React / Node.js / Spring Boot / MySQL / MongoDB / REST / Microservices",
};

export const SOCIALS = [
    { label: "GitHub", short: "GH", href: "https://github.com/Ram0011" },
    {
        label: "LinkedIn",
        short: "LI",
        href: "https://www.linkedin.com/in/ram0011/",
    },
    { label: "Email", short: "EM", href: `mailto:${PERSON.email}` },
];

export const NAV_LINKS = [
    { label: "About", id: "about" },
    { label: "Work", id: "work" },
    { label: "Experience", id: "experience" },
    { label: "Contact", id: "contact" },
];

export const MANIFESTO = {
    headline: "I build software systems, not just interfaces.",
    body: "From frontend experiences to backend services, databases and APIs, I enjoy understanding the entire system behind a product.",
};

export const ABOUT = {
    index: "01",
    label: "About",
    headline: ["Engineered for the", "intersection of design", "and systems."],
    paragraphs: [
        "I’m a Full Stack Developer working across React.js, Node.js, Express.js, Spring Boot, MySQL, MongoDB and REST APIs — comfortable moving between an interface, the service behind it and the schema underneath.",
        "I currently build production applications at Softmate Systems in Pune, contributing to Government of Maharashtra projects including UDD and ZPBDMS. That work is mostly about correctness at scale: financial and administrative workflow logic, data processing over MySQL, and APIs that other teams depend on.",
        "Before that I completed PG-DAC at CDAC’s Know-IT Training Centre, which is where the backend half of my stack — Java, Spring Boot, .NET and C# — came from, on top of an Electronics Engineering degree.",
    ],
    facts: [
        { k: "Based in", v: "Pune, Maharashtra" },
        { k: "Currently", v: "Softmate Systems" },
        { k: "Focus", v: "Full stack · APIs · Data" },
        { k: "Available for", v: "Engineering roles" },
    ],
};

export const PHILOSOPHY = {
    index: "05",
    label: "How I think",
    statements: [
        {
            n: "01",
            text: "Understand the system.",
            note: "Read the whole path before changing one part of it.",
        },
        {
            n: "02",
            text: "Keep interfaces simple.",
            note: "A clear contract outlives a clever implementation.",
        },
        {
            n: "03",
            text: "Build reusable components.",
            note: "Solve it once, in the place it belongs.",
        },
        {
            n: "04",
            text: "Measure before optimizing.",
            note: "Guessing at bottlenecks is how you move them.",
        },
        {
            n: "05",
            text: "Design for maintainability.",
            note: "The next engineer to read this is the real user.",
        },
    ],
};

export const LAB = [
    {
        tag: "Animation",
        title: "Scroll-driven timelines",
        body: "GSAP ScrollTrigger studies — pinned sections, horizontal translation and progressive line drawing.",
    },
    {
        tag: "UI",
        title: "Masked type reveals",
        body: "Clip-path and overflow-mask experiments for editorial text motion without layout shift.",
    },
    {
        tag: "Canvas",
        title: "Flow-field topography",
        body: "Pointer-reactive wave field rendered on 2D canvas, tuned to stay under one frame budget.",
    },
    {
        tag: "Systems",
        title: "Service decomposition",
        body: "Sketching microservice boundaries — auth, catalogue and orders as independently deployable units.",
    },
    {
        tag: "API",
        title: "Contract-first REST",
        body: "Postman-driven design: define and test the contract before the handler exists.",
    },
    {
        tag: "3D",
        title: "CSS-composited scenes",
        body: "Depth and ambient lighting built from transforms and gradients instead of a WebGL payload.",
    },
];
