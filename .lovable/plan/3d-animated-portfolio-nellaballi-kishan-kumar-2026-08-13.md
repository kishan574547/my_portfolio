# 3D Animated Portfolio — Nellaballi Kishan Kumar

A single-page, recruiter-ready portfolio with a WebGL hero and 3D motion throughout.

## Look and feel

- Palette: Midnight Indigo — deep navy base (#0a0a1a / #141432), indigo accent (#4f46e5) with a lighter glow tone for gradients.
- Typography: Space Grotesk (headings) + DM Sans (body).
- Motion: light WebGL hero (floating geometry / particle field reacting to cursor), CSS 3D tilt cards, scroll-reveal, magnetic buttons, animated counters. Reduced-motion respected; mobile falls back to a lighter static hero.

## Sections

1. **Hero** — name, "AI & Data Science Student • Full-Stack Developer • AI Agent Builder", rotating typewriter roles, CTA buttons (View Projects, Download Resume, Contact), 3D animated background.
2. **About** — summary from the resume/README, quick facts card (B.Tech AI & DS, Saveetha School of Engineering, Chennai, CGPA 9.14/10, expected May 2028).
3. **Tech Stack** — categorized 3D tilt chips: Languages (Python, Java, C, C++, JS, TS, HTML, CSS), AI/Dev (React, FastAPI, Flask, Node, Tailwind), Data (Pandas, NumPy, Matplotlib, OpenCV), Databases (Postgres, MySQL, MongoDB, Supabase), Tools/Cloud (Git, GitHub, Docker, Kubernetes, AWS, VS Code, Postman, Linux, Tableau).
4. **Featured Project — RedoraAI** — a full-width spotlight block, visually dominant over everything else: large tilted 3D preview of the live app, then Problem → Solution → AI capabilities laid out in three columns, multi-agent workflow strip (`User → AI → Agent → Tool/Memory → Action`), full tech stack row (Python, FastAPI, React, TypeScript, Vite, Tailwind, Postgres, SQLAlchemy, Alembic, OpenRouter), 2–3 highlighted achievements (multi-agent architecture with long-term memory, 9+ integrated tools including ATS checker / PDF tools / code sandbox / Kaggle, end-to-end full-stack build shipped solo), and two prominent buttons: **Live Demo** (redora-ai.vercel.app) and **GitHub** (repo).
5. **Other Projects** — smaller 3D tilt cards below the featured block, clearly secondary in size and weight:
   - Sri Sai Real Estate — property platform (live + repo)
   - Smart Salon — booking + EmailJS (live)
   - Smart Wedding Reminder — reminder app (live)
   - Data Analytics work from the resume (EDA on healthcare risk, fraud detection ML dashboard) as a combined card

6. **Certifications** — grid of the 10 uploaded certificates as flip/tilt cards (NPTEL Elite IoT 75%, AWS Cloud Security Essentials, AWS Generative AI, Deloitte Forage, Tata Forage GenAI, UPZY Pencilbitz workshop, Mindluster Software Engineering, Edutu Skill Academy, Oracle Cloud Infrastructure 2025 Generative AI Certified Professional, Wisdom Path Foundation Best Student Award 2025). Certificate images uploaded as assets, clickable to view full size in a lightbox.
7. **Achievements / stats** — animated counters (projects shipped, certifications, CGPA, award).
8. **Contact** — working contact form that emails **nelaballikishanreddy@gmail.com**, plus direct links: email, phone, LinkedIn, GitHub (github.com/kishan574547), LeetCode (leetcode.com/u/kishan574547/).
9. **Footer** — minimal, with social links and back-to-top.

## Profile links

- GitHub and LeetCode appear as proper labeled icon buttons in the hero, the contact section, and the footer — GitHub → `https://github.com/kishan574547`, LeetCode → `https://leetcode.com/u/kishan574547/`, LinkedIn → `https://www.linkedin.com/in/nkishan574/`. All open in a new tab with `rel="noopener noreferrer"` and accessible labels.
- No LeetCode stats, badges, or solved-count widgets anywhere — link only, until the profile has activity worth showing.


## Technical notes

- Built on the existing TanStack Start + Tailwind v4 setup; `/` is rewritten as the portfolio (single page with in-page anchors, plus a `/certificates` lightbox route not needed — lightbox is a modal).
- 3D hero via `three` + `@react-three/fiber` / `drei`, dynamically imported and rendered client-only so SSR is unaffected. Scroll and card animations via `motion`.
- Certificate images and the resume PDF stored as Lovable assets and referenced by URL.
- Contact form: Lovable Cloud enabled so the form posts through a server function that sends mail via Lovable's managed email to your Gmail, and stores submissions so nothing is lost. This needs an email sender domain you own; until one is set up, the form still saves messages and shows your email address as a direct fallback.
- SEO: unique title/description/OG tags, JSON-LD `Person` schema, semantic headings, alt text on every certificate.

## What I need from you (optional, later)

- Your resume PDF file (the image was uploaded; a PDF makes the download button real).
- A profile photo, if you want one in the hero/about.
