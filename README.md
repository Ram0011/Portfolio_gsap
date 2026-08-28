# Ramprakash A. Ramtekkar — Portfolio

> A production-oriented personal portfolio for a Full Stack Software Engineer, designed as an editorial, motion-led web experience rather than a conventional résumé website.

![Status](https://img.shields.io/badge/status-active-8b5cf6)
![React](https://img.shields.io/badge/React-19-61DAFB)
![Vite](https://img.shields.io/badge/Vite-7-646CFF)
![Tailwind%20CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4)
![GSAP](https://img.shields.io/badge/GSAP-3-88CE02)

## Overview

This project is the personal portfolio of **Ramprakash A. Ramtekkar**, a Full Stack Software Engineer.

The site is intentionally built around three principles:

1. **Engineering credibility** — communicate frontend, backend, API, database and architecture experience.
2. **Editorial design** — use typography, spacing, composition and hierarchy instead of generic dashboard-style cards.
3. **Motion with restraint** — use GSAP, Lenis and CSS transforms to create a responsive, cinematic experience without introducing a WebGL dependency.

The application is a **client-side React application** with project case studies, responsive layouts, accessibility considerations, lazy-loaded sections and an animated systems-architecture presentation.

---

## Table of Contents

- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Application Flow](#application-flow)
- [Project Structure](#project-structure)
- [Routes](#routes)
- [Core Modules](#core-modules)
- [Animation System](#animation-system)
- [Performance Strategy](#performance-strategy)
- [Accessibility](#accessibility)
- [Responsive Strategy](#responsive-strategy)
- [SEO and Metadata](#seo-and-metadata)
- [Content Architecture](#content-architecture)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Production Build](#production-build)
- [Deployment](#deployment)
- [Customization](#customization)
- [Adding a Project](#adding-a-project)
- [Engineering Decisions](#engineering-decisions)
- [Known Limitations and Pre-Deployment Checks](#known-limitations-and-pre-deployment-checks)
- [Troubleshooting](#troubleshooting)
- [Code Quality Guidelines](#code-quality-guidelines)
- [License](#license)

---

## Key Features

### Portfolio Experience

- Full-screen editorial hero section.
- Personal introduction and engineering manifesto.
- Capabilities grouped by:
  - Frontend
  - Backend
  - Data
  - Architecture
  - Tools
- Interactive technology stack presentation.
- Selected project showcase.
- Dedicated project case-study routes.
- Professional experience section.
- Education and certifications sections.
- Engineering philosophy section.
- Experimental "Lab" section.
- Contact section and footer.
- Custom 404 page.

### Motion and Interaction

- GSAP-powered entrance and scroll animations.
- GSAP ScrollTrigger for scroll-driven sequences.
- Lenis smooth scrolling.
- Custom cursor system for desktop pointer devices.
- Cursor labels and interaction states.
- Page transition overlay.
- Animated preloader.
- Pointer-reactive developer workstation scene.
- Animated architecture SVG.
- Text reveal and masked-content animations.
- Hover-driven visual treatments.
- Motion-aware fallbacks for users who prefer reduced motion.

### Engineering

- React 19 component architecture.
- Vite-based development and production build.
- React Router for client-side routing.
- Tailwind CSS v4 through the Vite plugin.
- Code splitting with `React.lazy()` and `Suspense`.
- Dedicated data modules instead of hard-coding portfolio content inside UI components.
- Shared design tokens.
- Reusable primitive components.
- Centralized cursor state using React Context.
- SSR-safe media-query utilities.
- No backend dependency for the portfolio itself.

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| UI | React 19 | Component-based application UI |
| Build | Vite 7 | Development server and production bundling |
| Routing | React Router 7 | SPA routing and project case-study URLs |
| Styling | Tailwind CSS 4 | Utility-first styling and design system |
| Styling integration | `@tailwindcss/vite` | Tailwind integration with Vite |
| Animation | GSAP 3 | Timelines, transforms and interaction animation |
| Scroll | Lenis | Smooth scrolling |
| Scroll animation | GSAP ScrollTrigger | Scroll-linked animation |
| Text animation | SplitType | Text splitting for animated typography |
| Icons | Lucide React | Accessible iconography |
| Language | JavaScript / JSX | Application source |
| Package manager | npm | Dependency management |

### Runtime Dependencies

```json
{
  "gsap": "^3.15.0",
  "lenis": "^1.3.26",
  "lucide-react": "^0.545.0",
  "react": "^19.2.8",
  "react-dom": "^19.2.8",
  "react-router-dom": "^7.18.2",
  "split-type": "^0.3.4"
}
```

### Development Dependencies

```json
{
  "@tailwindcss/vite": "^4.3.3",
  "@vitejs/plugin-react": "^5.2.0",
  "tailwindcss": "^4.3.3",
  "vite": "^7.3.6"
}
```

---

## Architecture

The portfolio follows a **presentation-layer architecture** where the React application owns rendering, interaction and navigation, while portfolio content is kept in dedicated data modules.

```mermaid
flowchart TD
    A[Browser] --> B[React Application]
    B --> C[React Router]

    C --> D[Home Page]
    C --> E[Project Details]
    C --> F[404 Page]

    D --> G[Reusable Components]
    E --> G
    F --> G

    G --> H[Static Data Modules]
    G --> I[Animation Modules]
    G --> J[Shared Hooks]
    G --> K[Context Providers]
    G --> L[Design Tokens]

    I --> M[GSAP]
    I --> N[ScrollTrigger]
    J --> O[Lenis]
    K --> P[Cursor State]

    B --> Q[Static Assets]
    B --> R[Browser APIs]
```

### Architectural Layers

#### 1. Application Layer

Responsible for:

- Route definitions.
- Global providers.
- Page transitions.
- Preloader state.
- Smooth scrolling initialization.
- Route-level lazy loading.

Primary file:

```text
src/App.jsx
```

#### 2. Page Layer

Responsible for composing complete routes from smaller UI modules.

```text
src/pages/
├── Home.jsx
├── ProjectDetails.jsx
└── NotFound.jsx
```

#### 3. Component Layer

Contains reusable visual and interactive sections.

```text
src/components/
```

Components are intentionally focused on presentation and interaction rather than becoming repositories for portfolio data.

#### 4. Data Layer

Portfolio content is separated from the UI.

```text
src/data/
├── constants.js
├── experience.js
├── projects.js
└── technologies.js
```

This allows content updates without restructuring the component tree.

#### 5. Animation Layer

Animation logic is separated from content and presentation where practical.

```text
src/animations/
├── architectureAnimations.js
├── cursorAnimations.js
├── heroAnimations.js
├── projectAnimations.js
└── scrollAnimations.js
```

#### 6. Shared Hooks

```text
src/hooks/
├── useLenis.js
├── useMediaQuery.js
└── useReducedMotion.js
```

These hooks isolate browser and interaction concerns from individual components.

---

## Application Flow

```mermaid
sequenceDiagram
    participant U as User
    participant R as React
    participant P as Router
    participant A as Animation Layer
    participant D as Static Data

    U->>R: Open portfolio
    R->>R: Initialize global providers
    R->>A: Initialize scroll / interaction systems
    R->>P: Resolve route

    alt Home route
        P->>R: Render Home
        R->>D: Read portfolio content
        R->>A: Initialize section animations
    else Project route
        P->>R: Load ProjectDetails chunk
        R->>D: Resolve project by slug
        R->>A: Initialize project animations
    else Unknown route
        P->>R: Render NotFound
    end
```

---

## Project Structure

```text
.
├── public/
│   ├── favicon.svg
│   └── og-image.svg
│
├── src/
│   ├── animations/
│   │   ├── architectureAnimations.js
│   │   ├── cursorAnimations.js
│   │   ├── heroAnimations.js
│   │   ├── projectAnimations.js
│   │   └── scrollAnimations.js
│   │
│   ├── components/
│   │   ├── About.jsx
│   │   ├── Architecture.jsx
│   │   ├── Capabilities.jsx
│   │   ├── Certifications.jsx
│   │   ├── Contact.jsx
│   │   ├── CustomCursor.jsx
│   │   ├── Education.jsx
│   │   ├── Experience.jsx
│   │   ├── Footer.jsx
│   │   ├── Hero.jsx
│   │   ├── HeroBackground.jsx
│   │   ├── Lab.jsx
│   │   ├── Manifesto.jsx
│   │   ├── Navbar.jsx
│   │   ├── PageTransition.jsx
│   │   ├── Philosophy.jsx
│   │   ├── Preloader.jsx
│   │   ├── Primitives.jsx
│   │   ├── ProjectCard.jsx
│   │   ├── ProjectMockup.jsx
│   │   ├── Projects.jsx
│   │   ├── TechStack.jsx
│   │   └── Workstation.jsx
│   │
│   ├── context/
│   │   └── CursorContext.jsx
│   │
│   ├── data/
│   │   ├── constants.js
│   │   ├── experience.js
│   │   ├── projects.js
│   │   └── technologies.js
│   │
│   ├── hooks/
│   │   ├── useLenis.js
│   │   ├── useMediaQuery.js
│   │   └── useReducedMotion.js
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── NotFound.jsx
│   │   └── ProjectDetails.jsx
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── styles/
│       └── index.css
│
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

---

## Routes

| Route | Component | Purpose |
|---|---|---|
| `/` | `Home` | Main portfolio experience |
| `/work/:slug` | `ProjectDetails` | Individual project case study |
| `*` | `NotFound` | Fallback for unknown routes |

### Current Project Slugs

- `/work/flat-buddy`
- `/work/shop`
- `/work/airbnb-clone`
- `/work/portfolio`

Project routes are resolved dynamically through:

```js
getProject(slug)
```

in:

```text
src/data/projects.js
```

---

## Core Modules

### `App.jsx`

Acts as the application shell.

Responsibilities include:

- Global cursor provider.
- Smooth-scroll initialization.
- Preloader lifecycle.
- Page transitions.
- Route handling.
- Route-level lazy loading.
- Scroll reset when navigating between pages.

The project deliberately lazy-loads the heavier project-detail and 404 routes so the initial landing page does not need to download everything immediately.

---

### `Home.jsx`

Composes the main portfolio.

The hero and early content are prioritized, while below-the-fold sections are dynamically imported.

This prevents architecture diagrams, project case studies and secondary sections from unnecessarily blocking the first render.

---

### `ProjectDetails.jsx`

Provides a reusable case-study template.

Each project supplies structured content such as:

```text
overview
problem
solution
role
engineering
challenges
outcome
technologies
```

The route resolves the project using its slug rather than duplicating a page component for every project.

---

### `NotFound.jsx`

Provides a branded 404 experience consistent with the main visual system instead of falling back to a browser-level error page.

---

## Animation System

Motion is treated as an engineering subsystem rather than scattered one-off effects.

### GSAP

GSAP is used for:

- Hero entrance sequences.
- Element reveals.
- Project interactions.
- Cursor movement.
- Architecture animations.
- Scroll-linked transitions.
- Page transitions.

### ScrollTrigger

`ScrollTrigger` coordinates animations with document scroll position.

This is especially important for:

- Pinned sections.
- Progressive reveals.
- Horizontal movement.
- Architecture visualization.
- Long-form editorial sections.

### Lenis

Lenis provides smooth scrolling while synchronizing with GSAP's ticker.

The implementation intentionally avoids maintaining separate animation loops for Lenis and ScrollTrigger.

Conceptually:

```text
GSAP ticker
     │
     ├── Lenis RAF
     │
     └── ScrollTrigger updates
```

This keeps the scroll animation system coordinated around one request-animation-frame loop.

### Reduced Motion

The project checks:

```css
prefers-reduced-motion: reduce
```

through `useReducedMotion()`.

When reduced motion is requested:

- Lenis is disabled.
- Motion-heavy GSAP behaviour is skipped where applicable.
- Native scrolling is preserved.

This is preferable to simply making every animation slower: users requesting reduced motion should receive a fundamentally less animated experience.

---

## Performance Strategy

Performance is considered at the architecture level.

### Route-Level Code Splitting

Project details and the 404 route are dynamically imported:

```js
const ProjectDetails = lazy(() => import('./pages/ProjectDetails.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))
```

### Below-the-Fold Code Splitting

Secondary sections on the home page are also lazy-loaded.

This keeps the initial JavaScript payload focused on the first viewport and core navigation.

### Manual Vendor Chunking

`vite.config.js` defines separate chunks for:

```text
react
gsap
```

This can improve browser caching because large third-party dependencies are separated from application code.

### CSS Minification

The production build uses Lightning CSS through Vite's build configuration.

### No WebGL Dependency

The developer workstation visual is built using:

- DOM
- CSS
- transforms
- gradients
- GSAP

rather than shipping a 3D/WebGL runtime.

This keeps the visual effect controllable and avoids introducing an unnecessary rendering dependency.

### Animation Scope

Animations are generally attached to the component or section that owns them rather than implemented as one global timeline.

This reduces coupling and makes individual effects easier to remove or modify.

---

## Accessibility

Accessibility is treated as part of the interaction model.

Implemented considerations include:

- Semantic HTML where appropriate.
- `aria-labelledby` on major sections.
- A keyboard-accessible skip link.
- Focus-aware cursor states.
- `aria-live` status for route loading.
- Reduced-motion support.
- Interactive controls remain keyboard reachable.
- Decorative visuals can be marked with `aria-hidden`.
- The custom cursor is not required to understand or operate the site.

### Important Principle

The custom cursor is an enhancement, not an input mechanism.

The application must remain usable with:

- Keyboard navigation.
- Touch devices.
- Assistive technologies.
- Reduced-motion preferences.

---

## Responsive Strategy

The UI uses a responsive-first approach instead of maintaining independent desktop and mobile designs.

### Desktop Enhancements

Pointer-driven effects are restricted to capable devices using:

```text
(min-width: 1024px)
and (hover: hover)
and (pointer: fine)
```

This prevents desktop-only interaction patterns from being unnecessarily applied to touch devices.

### Mobile

On mobile:

- Native scrolling remains available.
- Pointer-heavy effects are reduced or disabled.
- Layout uses fluid typography and spacing.
- Content remains available without relying on hover.
- Components collapse naturally through responsive layout rules.

---

## Design System

The primary design tokens live in:

```text
src/styles/index.css
```

### Surfaces

```text
--color-bg-primary
--color-bg-secondary
--color-bg-card
--color-bg-elevated
```

### Typography

```text
--color-text-primary
--color-text-secondary
--color-text-tertiary
```

### Accent

The primary accent is an electric purple family:

```text
--color-accent
--color-accent-deep
--color-accent-dim
```

### Fonts

The current system uses:

- Space Grotesk — display typography.
- Inter — body typography.
- JetBrains Mono — technical labels and metadata.

### Fluid Typography

Display sizes use `clamp()` so typography scales continuously between viewport sizes instead of jumping between a small number of breakpoints.

---

## SEO and Metadata

`index.html` includes foundational SEO metadata:

- Document title.
- Meta description.
- Author metadata.
- Canonical URL.
- Open Graph metadata.
- Twitter card metadata.
- Favicon.
- Theme color.
- Schema.org structured data.

The structured data describes the portfolio owner as a `Person` and includes professional and educational information.

### Pre-Deployment SEO Checklist

Before publishing:

- Verify the canonical domain.
- Verify `og:url`.
- Verify the Open Graph image.
- Verify GitHub and LinkedIn URLs.
- Verify the structured-data `sameAs` values.
- Verify the displayed email address.
- Add a sitemap if the site is expected to be indexed broadly.
- Add `robots.txt` where appropriate.

---

## Content Architecture

Portfolio content is intentionally centralized.

### `constants.js`

Contains:

- Personal identity.
- Contact information.
- Social links.
- Navigation.
- Manifesto.
- About content.
- Philosophy.
- Lab experiments.

### `experience.js`

Contains:

- Professional experience.
- Responsibilities.
- Technology stack.
- ZPBDMS spotlight content.

### `projects.js`

Contains:

- Project metadata.
- Project descriptions.
- Technology lists.
- GitHub/demo URLs.
- Case studies.
- Systems architecture data.

### `technologies.js`

Contains:

- Capability categories.
- Technology groups.
- Visual glyph metadata.

### Why This Structure?

UI components should answer:

> "How should this content be rendered?"

Data modules should answer:

> "What content should be rendered?"

Keeping those responsibilities separate makes the portfolio easier to maintain and update.

---

## Getting Started

### Prerequisites

Recommended environment:

- Node.js 20+.
- npm 10+.
- Modern Chromium, Firefox or Safari browser.

Check your environment:

```bash
node --version
npm --version
```

### Installation

Clone the repository and install dependencies:

```bash
git clone <YOUR_REPOSITORY_URL>
cd <PROJECT_DIRECTORY>
npm install
```

### Development

Start the Vite development server:

```bash
npm run dev
```

The default development URL is:

```text
http://localhost:5173
```

Vite also respects the `PORT` environment variable when provided.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates an optimized production build |
| `npm run preview` | Serves the production build locally |

Example:

```bash
npm run build
npm run preview
```

---

## Production Build

Run:

```bash
npm run build
```

The optimized output is generated in:

```text
dist/
```

The build should be treated as a static frontend artifact and can be deployed to any hosting provider capable of serving a Vite SPA.

---

## Deployment

The application does not currently require a backend server or database.

It can be deployed to platforms such as:

- Vercel
- Netlify
- Cloudflare Pages
- AWS S3 + CloudFront
- Any static web server configured for SPA fallback

### SPA Rewrite Requirement

Because React Router handles client-side routes, production hosting must serve `index.html` for application routes that are not physical files.

For example:

```text
/work/flat-buddy
```

must resolve to the React application rather than returning a server-level 404.

### Vercel

A typical deployment flow is:

```bash
npm install
npm run build
```

Vercel can automatically detect Vite projects.

If configuring manually, ensure the output directory is:

```text
dist
```

and SPA routing is configured so `/work/*` routes resolve correctly.

---

## Customization

The most common portfolio changes should not require editing components.

### Update Personal Information

Edit:

```text
src/data/constants.js
```

### Update Experience

Edit:

```text
src/data/experience.js
```

### Update Projects

Edit:

```text
src/data/projects.js
```

### Update Technologies

Edit:

```text
src/data/technologies.js
```

### Update Visual Tokens

Edit:

```text
src/styles/index.css
```

### Update SEO

Edit:

```text
index.html
```

---

## Adding a Project

Projects are data-driven.

Add a new object to:

```text
src/data/projects.js
```

A project should follow the existing structure:

```js
{
  id: "05",
  slug: "project-slug",
  title: "Project Name",
  subtitle: "Short project description",
  category: "Category",
  year: "2026",
  description: "Short overview.",
  technologies: [
    "React",
    "Node.js",
    "MongoDB"
  ],
  accent: "#8b5cf6",
  mockup: "commerce",
  github: "https://github.com/...",
  live: "https://...",
  caseStudy: {
    overview: "...",
    problem: [
      "..."
    ],
    solution: [
      "..."
    ],
    role: [
      "..."
    ],
    engineering: [
      "..."
    ],
    challenges: [
      "..."
    ],
    outcome: "..."
  }
}
```

The route becomes:

```text
/work/project-slug
```

automatically through the existing dynamic route.

### Project URL Rules

Use URL-safe slugs:

```text
flat-buddy
expense-tracker
ecommerce-platform
```

Avoid:

```text
Flat Buddy
flat_buddy
flat buddy
```

---

## Engineering Decisions

### Why React?

React provides a strong component model for a highly interactive single-page experience and makes the portfolio content easy to compose from reusable sections.

### Why Vite?

Vite provides fast local development, modern ES module handling and a straightforward production build pipeline without the overhead of a full framework when server-side rendering is not required.

### Why Tailwind CSS?

Tailwind is used for rapid composition while the project's custom CSS layer defines the visual language and reusable design tokens.

### Why GSAP?

CSS transitions are excellent for simple state changes, but this portfolio contains coordinated timelines, scroll-linked movement and complex transforms. GSAP provides explicit timeline control for those cases.

### Why Lenis?

Native scrolling is functionally sufficient, but the design uses long editorial transitions where controlled smooth scrolling improves the perceived continuity of the experience.

Lenis is disabled under reduced-motion preferences.

### Why React Router?

Project case studies require addressable URLs while keeping the overall experience as a client-side application.

### Why Static Data?

This portfolio does not need a CMS or database to serve its current content.

Keeping content in source-controlled modules provides:

- Version history.
- Typeable/structured data.
- Simple deployment.
- No runtime database dependency.
- No API latency.
- Easy local editing.

A CMS can be introduced later if non-developers need to update content.

---

## Known Limitations and Pre-Deployment Checks

This repository is intentionally frontend-focused. The following items should be verified before treating a deployment as final.

### 1. Social Links

The source contains GitHub and LinkedIn profile URLs in the portfolio data and structured metadata.

Verify that every URL points to the intended public profile before deployment.

### 2. Canonical Domain

`index.html` currently contains:

```text
https://ramprakash.dev/
```

Change this if the final production domain differs.

### 3. Project Links

Every project should have its real repository/demo URL configured.

Do not publish placeholder URLs.

### 4. Email

Verify the public contact email before deployment.

### 5. Structured Data

Validate the generated Person structured data using an appropriate schema/structured-data validator.

### 6. Accessibility Audit

Run a final keyboard and screen-reader pass, especially after changing animation-heavy sections.

### 7. Performance Audit

Run Lighthouse or another performance profiler against the production build rather than the Vite development server.

### 8. Browser Testing

Test at minimum:

- Chrome/Edge desktop.
- Firefox desktop.
- Safari desktop where available.
- iOS Safari.
- Android Chrome.

### 9. SPA Routing

Confirm that directly opening:

```text
/work/flat-buddy
```

works after deployment.

---

## Troubleshooting

### `npm install` fails

Verify the Node.js version:

```bash
node --version
```

Use a current LTS release compatible with the Vite version in `package.json`.

Then retry:

```bash
rm -rf node_modules
npm install
```

On Windows PowerShell:

```powershell
Remove-Item -Recurse -Force node_modules
npm install
```

### Animations are not working

Check:

1. Browser console for GSAP errors.
2. Whether `prefers-reduced-motion` is enabled.
3. Whether the element exists before the animation initializes.
4. Whether the relevant section is lazy-loaded.
5. Whether ScrollTrigger needs to be refreshed after dynamic content mounts.

The home page explicitly refreshes ScrollTrigger after lazy-loaded content changes document height.

### Project route shows 404 after deployment

This usually means the hosting provider is not configured for SPA fallback.

Configure the host so unknown frontend routes serve:

```text
index.html
```

instead of a server-generated 404.

### Custom cursor does not appear

The custom cursor intentionally targets capable desktop pointer environments. Touch devices and devices without hover capability should not depend on it.

### Smooth scrolling does not activate

Check:

- `prefers-reduced-motion`.
- Browser support.
- Lenis initialization.
- GSAP ticker registration.

Native scrolling is the intended fallback.

---

## Code Quality Guidelines

When extending the project:

### Prefer Small Components

Avoid creating large components that own:

- Layout.
- Data.
- Animation.
- Routing.
- Business logic.

Split responsibilities where a component becomes difficult to reason about.

### Keep Content Out of JSX Where Practical

Prefer:

```js
PROJECTS
EXPERIENCE
TECH_GROUPS
```

over large blocks of hard-coded content inside visual components.

### Keep Animation Scoped

Animation setup should live close to the component or animation module that owns the visual effect.

Always clean up:

- Event listeners.
- GSAP tweens/timelines where necessary.
- ScrollTrigger instances.
- Lenis instances.

### Respect Reduced Motion

Do not add a new large animation without considering:

```text
prefers-reduced-motion: reduce
```

### Avoid Hover-Only Functionality

Hover may enhance an interaction, but it should not be the only way to access information or operate a control.

### Avoid Unnecessary Dependencies

Before adding a package, ask:

1. Can the requirement be solved with existing dependencies?
2. Does the dependency materially improve the product?
3. What is its bundle/runtime cost?
4. Does it work with the project's accessibility and responsive strategy?

---

## Security Considerations

The portfolio currently has no authentication, server-side API or persistent user data.

Security considerations therefore primarily concern the frontend and deployment surface:

- Do not place API secrets in client-side source code.
- Do not commit private credentials.
- Do not expose private repository URLs unintentionally.
- Keep third-party dependencies updated.
- Validate external links before publishing.
- If APIs are introduced later, move secrets to server-side infrastructure.
- Treat client-side route guards as presentation controls, not authorization boundaries.

---

## Future Improvements

Potential future iterations include:

- TypeScript migration.
- Automated linting and formatting.
- Unit/component tests.
- End-to-end testing with Playwright.
- Automated accessibility testing.
- Lighthouse CI.
- Content validation schemas.
- Image optimization pipeline.
- Sitemap and robots generation.
- RSS/changelog section.
- CMS-backed content if the portfolio becomes frequently updated.
- Analytics with a privacy-conscious provider.
- Automated deployment previews.
- CI checks for build, accessibility and broken links.

These are intentionally not required for the current static portfolio architecture.

---

## Repository Snapshot

The current repository is a Vite + React single-page portfolio with dedicated animation, component, data, hook, context and page layers. It contains no application backend, database migrations or runtime API configuration.

---

## License

Unless a separate license file is added, the source code and portfolio content should be treated as **all rights reserved**.

The portfolio's personal content, identity, project descriptions, branding and visual assets should not be reused without permission.

If this repository is intended to be open source, add an explicit license such as MIT and update this section accordingly.

---

## Author

**Ramprakash A. Ramtekkar**

Full Stack Software Engineer

- Pune, Maharashtra
- React.js
- Node.js
- Express.js
- Spring Boot
- MySQL
- MongoDB
- REST APIs
- Microservices

---

## Project Philosophy

> **I build software systems, not just interfaces.**

The portfolio is designed to communicate the same idea through its implementation: the interface is the visible layer, but the engineering underneath it — architecture, performance, accessibility, data, routing and maintainability — is what makes the experience work.
