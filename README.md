# Nellaballi Kishan Kumar - 3D Animated Portfolio

A modern, interactive 3D portfolio website for **Nellaballi Kishan Kumar** — AI & Data Science Student, Full-Stack Developer, and AI Agent Builder.

![Portfolio Preview](./public/redora-dashboard.png)

---

## 🚀 Overview

This portfolio showcases full-stack web applications, AI agent architectures, machine learning projects, and professional certifications with interactive 3D visuals powered by Three.js and React Three Fiber.

### ✨ Key Features

- **Interactive 3D Hero Scene**: Dynamic particle systems, floating geometric objects, custom lighting, and smooth camera controls powered by Three.js (`@react-three/fiber`).
- **Featured Flagship Project**: Highlights **RedoraAI** — a personal multi-agent AI executive assistant with persistent memory, PDF tools, ATS resume checker, and Kaggle integrations.
- **Project Showcase**: Full-stack web applications (Sri Sai Real Estate, Smart Salon, Smart Wedding Reminder) and Data Analytics/ML projects.
- **Certifications Showcase**: Grid of verified certifications from Oracle University, AWS, NPTEL (IIT Kharagpur), Deloitte, Tata, and more.
- **Theme Customizer**: Dynamic UI themes with instant visual updates.
- **Performance & Animations**: Micro-animations using Motion (Framer Motion), custom cursor interactions, smooth preloader, and fully responsive layouts.

---

## 🛠️ Tech Stack

- **Framework & Core**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [TanStack Start / React Router](https://tanstack.com/)
- **3D Graphics**: [Three.js](https://threejs.org/), [@react-three/fiber](https://r3f.docs.pmnd.rs/), [@react-three/drei](https://github.com/pmndrs/drei)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/), [Radix UI Primitives](https://www.radix-ui.com/), [Lucide Icons](https://lucide.dev/)
- **Animations**: [Motion](https://motion.dev/)
- **Build Tooling**: [Vite](https://vitejs.dev/), [ESLint](https://eslint.org/), [Prettier](https://prettier.io/)

---

## 📁 Repository Structure

```text
├── src/
│   ├── assets/              # Asset files, images, and JSON metadata
│   ├── components/
│   │   ├── portfolio/       # Portfolio specific components (Hero, 3D Scene, About, Projects, Certifications, Contact, Theme Customizer)
│   │   └── ui/              # Reusable UI components (Radix/Shadcn primitives)
│   ├── data/
│   │   └── portfolio.ts     # Centralized profile data, projects, stats, and certificates
│   ├── hooks/               # Custom React hooks
│   ├── routes/              # TanStack Start route configurations
│   ├── server.ts            # Server entry
│   └── styles.css           # Global Tailwind CSS and theme variables
├── public/
│   ├── certificates/        # Verification certificates images
│   └── favicon.svg          # Portfolio favicon
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

## 💻 Getting Started Locally

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) (v18+ recommended) and `npm` installed.

### Installation & Run

1. **Clone the repository**:

   ```bash
   git clone https://github.com/kishan574547/my_portfolio.git
   cd my_portfolio
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Start the development server**:

   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`.

---

## 📜 Available Scripts

- `npm run dev` – Starts Vite development server
- `npm run build` – Builds production distribution
- `npm run preview` – Locally previews production build
- `npm run lint` – Runs ESLint code checks
- `npm run format` – Formats code with Prettier

---

## 👤 Author

**Nellaballi Kishan Kumar**

- **Location**: Chennai, India
- **GitHub**: [@kishan574547](https://github.com/kishan574547)
- **LinkedIn**: [nkishan574](https://www.linkedin.com/in/nkishan574/)
- **LeetCode**: [kishan574547](https://leetcode.com/u/kishan574547/)
