import cert1 from "@/assets/image.png.asset.json";
import cert2 from "@/assets/image-2.png.asset.json";
import cert3 from "@/assets/image-3.png.asset.json";
import cert4 from "@/assets/image-4.png.asset.json";
import cert5 from "@/assets/image-5.png.asset.json";
import cert6 from "@/assets/image-6.png.asset.json";
import cert7 from "@/assets/image-7.png.asset.json";
import cert8 from "@/assets/image-8.png.asset.json";
import cert10 from "@/assets/image-10.png.asset.json";
import shotRealEstate from "@/assets/srisairealestate.png.asset.json";
import shotSalon from "@/assets/smartsalon-two.png.asset.json";
import shotWedding from "@/assets/smart-wedding-reminder.png.asset.json";

export const PROFILE = {
  name: "Nellaballi Kishan Kumar",
  role: "AI & Data Science Student · Full-Stack Developer · AI Agent Builder",
  email: "nelaballikishanreddy@gmail.com",
  phone: "+91 9182420713",
  location: "Chennai, India",
  github: "https://github.com/kishan574547",
  leetcode: "https://leetcode.com/u/kishan574547/",
  linkedin: "https://www.linkedin.com/in/nkishan574/",
} as const;

export const ROLES = [
  "Full-Stack Developer",
  "AI Agent Builder",
  "Data Science Enthusiast",
  "Python · React · FastAPI",
];

export const TECH: { group: string; items: string[] }[] = [
  {
    group: "Languages",
    items: ["Python", "Java", "C", "C++", "JavaScript", "TypeScript", "HTML", "CSS"],
  },
  {
    group: "AI & Development",
    items: ["React", "FastAPI", "Flask", "Node.js", "Tailwind CSS", "Vite"],
  },
  {
    group: "Data & ML",
    items: ["Pandas", "NumPy", "Matplotlib", "OpenCV", "Scikit-learn", "Tableau"],
  },
  { group: "Databases", items: ["PostgreSQL", "MySQL", "MongoDB", "Supabase"] },
  {
    group: "Tools & Cloud",
    items: ["Git", "GitHub", "Docker", "Kubernetes", "AWS", "VS Code", "Linux"],
  },
];

export const FEATURED = {
  name: "RedoraAI",
  tagline: "Personal AI Executive Assistant",
  live: "https://redora-ai.vercel.app/",
  repo: "https://github.com/kishan574547/RedoraAI-",
  problem:
    "Students and professionals juggle tasks, goals, habits, documents and career prep across a dozen disconnected apps — context is lost every time you switch.",
  solution:
    "A single AI executive assistant where specialised agents read your long-term memory, pick the right tool and take the action for you — one conversation instead of ten tabs.",
  aiFeatures: [
    "Multi-agent routing with tool selection",
    "Persistent long-term memory across sessions",
    "Goals, tasks and habit tracking with AI planning",
    "ATS resume checker & PDF toolkit",
    "In-browser code sandbox + GPA calculator",
    "Kaggle dataset integration",
  ],
  workflow: ["User", "AI", "Agent", "Tool / Memory", "Action"],
  stack: [
    "Python",
    "FastAPI",
    "React",
    "TypeScript",
    "Vite",
    "Tailwind CSS",
    "PostgreSQL",
    "SQLAlchemy",
    "Alembic",
    "OpenRouter",
  ],
  achievements: [
    {
      title: "Multi-agent architecture",
      detail:
        "Designed an orchestration layer where an LLM router delegates to specialised agents backed by persistent memory.",
    },
    {
      title: "9+ integrated tools",
      detail:
        "ATS checker, PDF utilities, code sandbox, GPA calculator, Kaggle data and habit/goal engines in one product.",
    },
    {
      title: "Shipped solo, end to end",
      detail:
        "Database schema, FastAPI backend, migrations and the full React/TypeScript frontend built and deployed alone.",
    },
  ],
};

export type Project = {
  name: string;
  blurb: string;
  image: string;
  tech: string[];
  live?: string;
  repo?: string;
};

export const PROJECTS: Project[] = [
  {
    name: "AI Knowledge Agent Platform",
    blurb:
      "Enterprise multi-tenant RAG platform with isolated vector retrieval, SentenceTransformer embeddings, Google Gemini intelligence, and grounded document citations.",
    image: "/ai-knowledge-agent.png",
    tech: [
      "FastAPI",
      "React",
      "TypeScript",
      "PostgreSQL",
      "pgvector",
      "Gemini AI",
      "Supabase",
      "Tailwind CSS",
    ],
    live: "https://rag-ai-agents-platform.vercel.app",
    repo: "https://github.com/kishan574547/AI-Knowledge-Agent-Platform",
  },
  {
    name: "Sri Sai Real Estate",
    blurb:
      "Real-estate platform with an admin portal to add, edit and delete listings, backed by a database and a searchable public catalogue.",
    image: "/srisairealestate.png",
    tech: ["Node.js", "Express", "MongoDB", "JavaScript"],
    live: "https://srisairealestate.vercel.app/",
    repo: "https://github.com/kishan574547/srisaireal-estate",
  },
  {
    name: "Smart Salon",
    blurb:
      "Salon booking site where customers pick a service and book instantly — EmailJS confirms the appointment to both customer and owner.",
    image: "/smartsalon-two.png",
    tech: ["HTML", "CSS", "JavaScript", "EmailJS"],
    live: "https://smartsalon-two.vercel.app/",
    repo: "https://github.com/kishan574547/smartsalon",
  },
  {
    name: "Pothole Detection System",
    blurb:
      "Real-time computer vision system that detects, localizes, and assesses pothole severity using YOLOv4-Tiny, OpenCV DNN, and FastAPI.",
    image: "/pothole-detection-system.png",
    tech: ["FastAPI", "OpenCV", "Python", "React", "Docker"],
    live: "https://pothole-detection-system-five.vercel.app/",
    repo: "https://github.com/kishan574547/pothole_detection_system",
  },
];

export const DATA_PROJECTS = {
  name: "Data Analytics & ML Work",
  blurb: "Applied analytics projects from coursework and internships.",
  items: [
    {
      title: "Exploratory Data Analysis on Healthcare Risk",
      detail:
        "Advanced Matplotlib visualisations over healthcare options to uncover risk patterns; built predictive-risk exploration and reporting.",
      year: "2026",
    },
    {
      title: "Fraud Detection Framework",
      detail:
        "Machine-learning workflow reaching ~91% accuracy on verification datasets, presented through an analytics dashboard.",
      year: "2025",
    },
  ],
  tech: ["Python", "Pandas", "NumPy", "Matplotlib", "Scikit-learn", "Tableau"],
};

export type Certificate = {
  title: string;
  issuer: string;
  date: string;
  image: string;
};

export const CERTIFICATES: Certificate[] = [
  {
    title: "Oracle Cloud Infrastructure 2025 Certified Generative AI Professional",
    issuer: "Oracle University",
    date: "Aug 2025",
    image: "/certificates/oracle-generative-ai-2025.png",
  },
  {
    title: "Introduction to Internet of Things — Elite (75%)",
    issuer: "NPTEL · IIT Kharagpur",
    date: "Jul–Oct 2025",
    image: "/certificates/iot-nptel-iit.png",
  },
  {
    title: "Cloud Security Essentials for Executives",
    issuer: "AWS Training & Certification",
    date: "Nov 2025",
    image: "/certificates/aws-cloud-security.png",
  },
  {
    title: "GenAI Powered Data Analytics Job Simulation",
    issuer: "Tata · Forage",
    date: "Mar 2026",
    image: "/certificates/tata-genai-data-analytics.png",
  },
  {
    title: "Data Analytics Job Simulation",
    issuer: "Deloitte · Forage",
    date: "Feb 2026",
    image: "/certificates/deloitte-data-analytics.png",
  },
  {
    title: "Best Student Award 2025 — International Global Awards",
    issuer: "Wisdom Path Foundation",
    date: "Aug 2025",
    image: "/certificates/wisdom-path-best-student.png",
  },
  {
    title: "Introduction to Generative AI",
    issuer: "Google Cloud / Coursera",
    date: "2025",
    image: "/certificates/intro-to-generative-ai.png",
  },
  {
    title: "Software Engineering Basics",
    issuer: "Mindluster",
    date: "Mar 2026",
    image: "/certificates/mindluster-software-eng.png",
  },
  {
    title: "GenAI Assurance — National Level Workshop",
    issuer: "UPZY Pencilbitz",
    date: "Dec 2025",
    image: "/certificates/genai-assurance-upzy.png",
  },
  {
    title: "Full Stack Foundation: 7-Day AI-Powered Web Development Workshop",
    issuer: "Edutu Skill Academy",
    date: "2025",
    image: "/certificates/edutu-fullstack-workshop.png",
  },
  {
    title: "DevOps Training & Certification",
    issuer: "Simplilearn",
    date: "2025",
    image: "/certificates/devops-simplilearn.png",
  },
  {
    title: "Artificial Intelligence National Webinar",
    issuer: "AI Academic Series",
    date: "2025",
    image: "/certificates/webinar-ai-certificate.png",
  },
];

export const STATS = [
  { value: 5, suffix: "+", label: "Projects shipped" },
  { value: 12, suffix: "", label: "Certifications" },
  { value: 9.24, suffix: "/10", label: "CGPA", decimals: 2 },
  { value: 1, suffix: "", label: "Best Student Award" },
];
