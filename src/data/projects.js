/**
 * Selected work. Everything here is drawn from the supplied resume.
 *
 * NOTE ON LINKS: repository and demo URLs were not supplied with the resume.
 * `github` currently points at the profile placeholder and `live` is null.
 * Replace with real per-project URLs before deploying — the UI hides any link
 * whose value is null, so nothing breaks either way.
 */
const PROFILE_GITHUB = "https://github.com/ramprakash-ramtekkar";

export const PROJECTS = [
    {
        id: "01",
        slug: "flat-buddy",
        title: "Flat Buddy",
        subtitle: "Rental Listing & Roommate Matching Platform",
        category: "Microservices / Marketplace",
        year: "2025",
        description:
            "A microservices-based platform for rental listings and roommate matching.",
        technologies: [
            "React",
            "Spring Boot",
            "Node.js",
            "Express",
            "JWT",
            "Role-based access control",
            "Ant Design",
            "Tailwind CSS",
            "Framer Motion",
        ],
        accent: "#8b5cf6",
        mockup: "rental",
        github: "https://github.com/Ram0011/Flat_Buddy",
        live: null,
        caseStudy: {
            overview:
                "Flat Buddy brings two normally separate problems into one product: finding a place to rent, and finding the people to share it with. It is built as a set of independently deployable services behind a React client.",
            problem: [
                "Rental discovery and roommate discovery usually live in different products, so a renter has to solve the same problem twice with two sets of accounts and two sets of preferences.",
                "Listings, matching and identity also have very different shapes — one is search-heavy, one is preference-heavy, one is security-sensitive. Putting them in a single monolithic module makes each one harder to reason about.",
            ],
            solution: [
                "Decompose the platform along those seams: separate services for listings, matching and identity, each owning its own concerns and exposing a REST contract.",
                "Authenticate with JWT so every service can verify a caller without holding session state, and layer role-based access control on top to separate what an owner, a seeker and an administrator are allowed to do.",
                "Keep the client a thin, fast surface: React with Ant Design for dense data views, Tailwind CSS for layout and Framer Motion for transitions between discovery states.",
            ],
            role: [
                "Designed the service boundaries and the REST contracts between them.",
                "Implemented JWT authentication and the role-based access control rules.",
                "Built the React client — listing discovery, filters, matching and profile surfaces.",
            ],
            engineering: [
                "Spring Boot and Node.js/Express services sit behind a shared API surface, so a service can be developed and deployed without redeploying the whole platform.",
                "Authorization is enforced server-side per endpoint rather than hidden in the UI — the client only decides what to render, never what is permitted.",
                "Search and filter state is URL-driven so a filtered result set is shareable and survives a reload.",
            ],
            challenges: [
                "Keeping authorization consistent across services once more than one service could answer for a user — solved by treating the token as the single source of identity and re-deriving permissions at each boundary.",
                "Matching and listing data are queried very differently; the read paths were shaped separately instead of forcing one generic query interface over both.",
            ],
            outcome:
                "A working microservices platform where listings, matching and identity evolve independently, with a single React client over them.",
        },
    },
    {
        id: "02",
        slug: "shop",
        title: "Shop",
        subtitle: "Full-Stack E-Commerce Platform",
        category: "Commerce / Full stack",
        year: "2025",
        description:
            "A full-stack ecommerce application with authentication, product management and order processing.",
        technologies: [
            "React.js",
            "Express.js",
            "Node.js",
            "MongoDB",
            "Bootstrap",
        ],
        accent: "#8b5cf6",
        mockup: "commerce",
        github: "https://github.com/Ram0011/Ecommerce",
        live: "https://ram-ecommerce.vercel.app/",
        caseStudy: {
            overview:
                "Shop is an end-to-end commerce application: a storefront a customer moves through, an authenticated account behind it, and the product and order machinery an operator needs to keep it running.",
            problem: [
                "A storefront is only the visible third of commerce. The same system also has to hold a product catalogue that changes, an identity layer that protects an account, and an order lifecycle that must stay consistent once money is involved.",
                "Those three concerns pull in different directions — the catalogue wants to be fast and cacheable, orders want to be correct and sequential.",
            ],
            solution: [
                "A REST API on Express and Node with MongoDB behind it, split into clear resource groups: authentication, products and orders.",
                "Authentication guards the account surfaces and separates a customer from an operator, so product management is reachable only by the latter.",
                "Order processing is modelled as explicit state rather than a boolean — a cart becomes an order, an order moves forward, and each transition is a server-side decision.",
            ],
            role: [
                "Built the Express/Node REST API and the MongoDB document models.",
                "Implemented authentication and the product management surfaces.",
                "Built the React storefront — listing, product detail, cart and checkout.",
            ],
            engineering: [
                "Document models were shaped around how the data is read: a product carries what a listing card needs, so a catalogue page does not fan out into per-item lookups.",
                "Cart state is reconciled against the server at checkout so pricing and availability are never trusted from the client.",
                "Product management writes go through the same validated API as everything else — there is no privileged side door.",
            ],
            challenges: [
                "Keeping the catalogue read path cheap while product data kept growing — addressed by storing listing-shaped projections alongside the full document.",
                "Making the cart survive navigation and reload without letting the client become the source of truth for price.",
            ],
            outcome:
                "A complete commerce flow — browse, authenticate, cart, checkout — with an operator-facing product management surface over the same API.",
        },
    },
    {
        id: "03",
        slug: "airbnb-clone",
        title: "Airbnb Clone",
        subtitle: "Rental Booking Application",
        category: "Booking / Full stack",
        year: "2025",
        description:
            "A rental booking application covering destination search, property discovery, listing detail and booking.",
        technologies: [
            "React.js",
            "Tailwind CSS",
            "Node.js",
            "MongoDB",
            "JWT",
            "Axios",
            "Multer",
        ],
        accent: "#8b5cf6",
        mockup: "travel",
        github: "https://github.com/Ram0011/Airbnb",
        live: "https://duplicate-airbnb.vercel.app/",
        caseStudy: {
            overview:
                "A booking application built to work through the parts of the problem a listing page hides: searching by destination, holding a date range, and getting real images from a host into the system.",
            problem: [
                "Booking is not just a form. A date range has to be validated against what is already reserved, and a listing is worthless without real images — which means handling file uploads, not URLs pasted into a text field.",
                "Discovery also has to work from a vague starting point: a place and a rough set of dates, not an exact record.",
            ],
            solution: [
                "A Node and MongoDB backend with JWT-protected booking and host endpoints, consumed from React over Axios.",
                "Multer handles multipart image uploads on the host side, so a listing carries its own media rather than borrowing it.",
                "Destination search and date selection drive one query, so discovery narrows down in a single pass instead of filtering client-side after the fact.",
            ],
            role: [
                "Built the Node API, MongoDB models and JWT-protected routes.",
                "Implemented image upload handling with Multer.",
                "Built the React client — search, discovery, listing detail, booking and profile.",
            ],
            engineering: [
                "Booking requests are validated server-side against existing reservations, so an overlapping range is rejected at the source.",
                "Axios is wrapped in a single client with the auth token attached centrally, keeping token handling out of individual components.",
                "Upload handling is isolated behind its own route and size-limited, so media never travels through the JSON path.",
            ],
            challenges: [
                "Date-range availability is the whole problem in miniature — it has to be checked against the reservation set, not just the requested listing.",
                "Keeping the visual identity clearly distinct from Flat Buddy despite the overlapping rental domain.",
            ],
            outcome:
                "A working booking flow from destination search through listing detail to a validated reservation, with host-side image upload.",
        },
    },
    {
        id: "04",
        slug: "portfolio",
        title: "Portfolio",
        subtitle: "Personal Creative Developer Experience",
        category: "Interface / Motion",
        year: "2025",
        description:
            "A personal portfolio experience built as a responsive creative interface.",
        technologies: [
            "Next.js",
            "Aceternity UI",
            "Responsive Web Development",
        ],
        accent: "#8b5cf6",
        mockup: "portfolio",
        github: "https://github.com/Ram0011/Portfolio_gsap",
        live: "https://ramprakashs-portfolio.vercel.app/",
        caseStudy: {
            overview:
                "A personal portfolio built with Next.js and Aceternity UI — the meta project, where the deliverable is the presentation itself.",
            problem: [
                "A portfolio has an unusual constraint: it is judged on how it feels, but it still has to load fast and read clearly on a phone.",
                "Motion is the point and also the risk — the same effects that make it memorable are what make it slow.",
            ],
            solution: [
                "Next.js for structure and delivery, with Aceternity UI components as the motion vocabulary.",
                "Responsive from the layout up rather than as a set of breakpoint patches, so the mobile version keeps the same identity instead of becoming a shrunken desktop.",
            ],
            role: [
                "Designed and built the entire experience — layout, motion and responsive behaviour.",
            ],
            engineering: [
                "Component-level motion so effects are scoped and removable rather than global.",
                "Layout driven by fluid type and spacing scales, which keeps breakpoint-specific overrides to a minimum.",
            ],
            challenges: [
                "Deciding what to leave out — the hardest constraint in a project with no external requirements.",
            ],
            outcome:
                "A responsive personal portfolio that presents the work as a designed experience rather than a list.",
        },
    },
];

export const getProject = (slug) => PROJECTS.find((p) => p.slug === slug);

/**
 * System architecture — rendered as animated SVG, never an image.
 * Layers flow top-to-bottom; edges are drawn by index.
 */
export const ARCHITECTURE = {
    index: "03",
    label: "Systems",
    headline: "What's under the interface",
    intro: "The same shape shows up in most of what I build: a client that knows nothing about storage, a boundary that authenticates and routes, services that own one concern each, and persistence underneath. Here is that request path.",
    layers: [
        {
            id: "client",
            title: "Client",
            nodes: [{ id: "web", label: "React Client", meta: "SPA" }],
        },
        {
            id: "edge",
            title: "API Layer",
            nodes: [
                {
                    id: "api",
                    label: "REST API Gateway",
                    meta: "Express / Spring Boot",
                },
            ],
        },
        {
            id: "services",
            title: "Services",
            nodes: [
                { id: "auth", label: "Auth", meta: "JWT · RBAC" },
                { id: "product", label: "Product", meta: "Catalogue" },
                { id: "order", label: "Order", meta: "Workflow" },
            ],
        },
        {
            id: "data",
            title: "Persistence",
            nodes: [
                { id: "db", label: "Database", meta: "MySQL · MongoDB" },
                { id: "cache", label: "Cache", meta: "Read path" },
            ],
        },
    ],
    steps: [
        {
            label: "Client issues a request",
            detail: "React sends an authenticated HTTP call.",
        },
        {
            label: "API layer verifies",
            detail: "Token is validated, role is resolved, request is routed.",
        },
        {
            label: "Service handles",
            detail: "One service owns the concern and the business rules for it.",
        },
        {
            label: "Persistence responds",
            detail: "Reads hit cache where possible, writes go to the database.",
        },
        {
            label: "Response returns",
            detail: "The shaped payload travels back out through the same boundary.",
        },
    ],
};
