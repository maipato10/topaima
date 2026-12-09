import type { LucideIcon } from "lucide-react";
import { Bot, Braces, BrainCircuit, ScanText, Webhook } from "lucide-react";
import type { SimpleIcon } from "simple-icons";
import {
  siClerk,
  siConvex,
  siExpo,
  siJavascript,
  siNextdotjs,
  siReact,
  siTailwindcss,
  siTypescript,
} from "simple-icons";

/**
 * Technologies TOPAIMA actually works with. Only add a technology when it is a
 * genuine, current capability. Brand icons are always rendered in a single
 * brand-token colour (never their vendor colours).
 */
export type TechIcon = { kind: "brand"; icon: SimpleIcon } | { kind: "lucide"; icon: LucideIcon };

export type Technology = {
  name: string;
  icon: TechIcon;
  description: string;
};

export type TechnologyCategory = {
  slug: string;
  title: string;
  summary: string;
  items: Technology[];
};

const react: Technology = {
  name: "React",
  icon: { kind: "brand", icon: siReact },
  description: "Component-based user interfaces for web applications.",
};

export const technologyCategories: TechnologyCategory[] = [
  {
    slug: "frontend",
    title: "Frontend",
    summary: "Fast, accessible and responsive interfaces for the web.",
    items: [
      react,
      {
        name: "Next.js",
        icon: { kind: "brand", icon: siNextdotjs },
        description: "Production React framework for performant, SEO-friendly web apps.",
      },
      {
        name: "TypeScript",
        icon: { kind: "brand", icon: siTypescript },
        description: "Type-safe code that is easier to maintain and extend.",
      },
      {
        name: "JavaScript",
        icon: { kind: "brand", icon: siJavascript },
        description: "The language of the web, across browser and server.",
      },
      {
        name: "Tailwind CSS",
        icon: { kind: "brand", icon: siTailwindcss },
        description: "Consistent, design-token-driven styling.",
      },
    ],
  },
  {
    slug: "mobile",
    title: "Mobile",
    summary: "Native iOS and Android apps from a shared codebase.",
    items: [
      {
        name: "React Native",
        icon: { kind: "brand", icon: siReact },
        description: "Native mobile applications built with React.",
      },
      {
        name: "Expo",
        icon: { kind: "brand", icon: siExpo },
        description: "Tooling for building, testing and shipping React Native apps.",
      },
    ],
  },
  {
    slug: "backend",
    title: "Backend & Integrations",
    summary: "Reliable data, authentication and connections between systems.",
    items: [
      {
        name: "Convex",
        icon: { kind: "brand", icon: siConvex },
        description: "Reactive backend with a real-time database and server functions.",
      },
      {
        name: "REST APIs",
        icon: { kind: "lucide", icon: Webhook },
        description: "Designing and integrating well-structured HTTP APIs.",
      },
      {
        name: "Clerk",
        icon: { kind: "brand", icon: siClerk },
        description: "User authentication and account management.",
      },
    ],
  },
  {
    slug: "ai",
    title: "AI",
    summary: "Practical AI features inside real applications.",
    items: [
      {
        name: "LLM Integration",
        icon: { kind: "lucide", icon: BrainCircuit },
        description: "Connecting applications to large language model APIs.",
      },
      {
        name: "AI Assistants",
        icon: { kind: "lucide", icon: Bot },
        description: "Context-aware assistants embedded in products.",
      },
      {
        name: "Structured AI Outputs",
        icon: { kind: "lucide", icon: Braces },
        description: "Schema-validated responses that software can rely on.",
      },
      {
        name: "Information Extraction",
        icon: { kind: "lucide", icon: ScanText },
        description: "Pulling structured data from messages and documents.",
      },
    ],
  },
];

/** Compact list for the home page technology section. */
export const featuredTechnologies: Technology[] = [
  react,
  technologyCategories[0].items[1], // Next.js
  technologyCategories[1].items[0], // React Native
  technologyCategories[1].items[1], // Expo
  technologyCategories[0].items[2], // TypeScript
  technologyCategories[0].items[3], // JavaScript
  technologyCategories[0].items[4], // Tailwind CSS
  technologyCategories[2].items[0], // Convex
  technologyCategories[2].items[1], // REST APIs
  technologyCategories[2].items[2], // Clerk
  technologyCategories[3].items[0], // LLM Integration
];

/** Every technology, in category order (marquee, orbit). */
export const allTechnologies: Technology[] = technologyCategories.flatMap((category) => category.items);
