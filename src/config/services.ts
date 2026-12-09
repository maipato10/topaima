import type { LucideIcon } from "lucide-react";
import { BrainCircuit, CodeXml, Layers } from "lucide-react";

/**
 * TOPAIMA's core services. Adding a service here adds it to the home page
 * overview, the services page, the footer and the contact form dropdown.
 */
export type Service = {
  /** Used as the URL anchor on /services, e.g. /services#ai-integration */
  slug: string;
  title: string;
  icon: LucideIcon;
  /** One or two sentences used on cards. */
  summary: string;
  /** Longer introduction used on the services page. */
  description: string;
  /** What the service covers. */
  capabilities: { title: string; text: string }[];
  /** Practical notes on how we deliver this service. */
  approach: string[];
};

export const services: Service[] = [
  {
    slug: "saas-product-development",
    title: "SaaS Product Development",
    icon: Layers,
    summary:
      "Building modern subscription-based software products and platforms designed to deliver value, support growth and provide excellent user experiences.",
    description:
      "We design, build and evolve software-as-a-service products, both our own and for businesses launching new platforms. Our focus is on products that solve a clear problem, are pleasant to use and are built on a foundation that can grow with their users.",
    capabilities: [
      {
        title: "Product design and development",
        text: "Shaping the product from idea to working software: defining core features, user journeys and a first release that delivers real value.",
      },
      {
        title: "Subscription-based platforms",
        text: "Account management, plans, access control and the application structure that subscription software depends on.",
      },
      {
        title: "Web applications",
        text: "Fast, responsive web applications built with React and Next.js.",
      },
      {
        title: "Mobile applications",
        text: "Companion or standalone mobile apps built with React Native and Expo, sharing logic with the web product where it makes sense.",
      },
      {
        title: "Features and user experience",
        text: "Thoughtful interfaces, clear flows and consistent design systems that make products easy to adopt.",
      },
      {
        title: "API integrations",
        text: "Connecting products to the services they rely on, including authentication, payments, data and third-party platforms.",
      },
    ],
    approach: [
      "Start with the problem and the people who have it, not the feature list.",
      "Release early, learn from real use and evolve the product continuously.",
      "Testing and quality assurance are built into every release, not added at the end.",
    ],
  },
  {
    slug: "custom-software-development",
    title: "Custom Software Development",
    icon: CodeXml,
    summary:
      "Designing and developing tailored web and mobile applications that address specific business needs, streamline processes and support digital transformation.",
    description:
      "Every business works differently. We build software around the way your organisation actually operates, replacing spreadsheets, manual steps and disconnected tools with applications designed for your specific needs.",
    capabilities: [
      {
        title: "Custom web applications",
        text: "Internal tools, customer portals and business platforms built for the browser.",
      },
      {
        title: "Custom mobile applications",
        text: "iOS and Android applications built with React Native and Expo from a single codebase.",
      },
      {
        title: "Business-specific solutions",
        text: "Software that reflects your processes, terminology and rules rather than forcing you into a generic tool.",
      },
      {
        title: "Application integrations",
        text: "Connecting new software with the systems and services your business already uses.",
      },
      {
        title: "API-driven solutions",
        text: "Well-structured APIs that let your applications, partners and future products share data reliably.",
      },
      {
        title: "Responsive, tailored interfaces",
        text: "Interfaces that work well on desktop, tablet and mobile, designed around the people who use them every day.",
      },
    ],
    approach: [
      "Understand the business process before writing code.",
      "Deliver in clear, reviewable stages so you see progress early.",
      "Testing, documentation and maintainability are part of the delivery.",
    ],
  },
  {
    slug: "ai-integration",
    title: "AI Integration",
    icon: BrainCircuit,
    summary:
      "Integrating AI and large language model capabilities into applications to support intelligent assistants, information extraction and smarter digital experiences.",
    description:
      "We integrate large language models into real applications where they make a practical difference: helping users find answers, turning unstructured messages and documents into structured data, and automating repetitive steps inside a workflow.",
    capabilities: [
      {
        title: "AI and LLM integration",
        text: "Connecting applications to leading large language model APIs in a secure, maintainable way.",
      },
      {
        title: "AI-powered features",
        text: "Summaries, suggestions, classification and drafting built directly into your product's interface.",
      },
      {
        title: "Intelligent assistants",
        text: "Assistants that answer questions and guide users using the context of your application.",
      },
      {
        title: "Structured information extraction",
        text: "Turning free text into structured, typed data that your software can store, validate and act on.",
      },
      {
        title: "Messages and documents",
        text: "Processing information from emails, messages and documents so it can flow into your systems.",
      },
      {
        title: "AI-driven workflows",
        text: "Using AI for well-defined steps inside a larger application workflow, with people in control where it matters.",
      },
    ],
    approach: [
      "Use AI where it solves a real problem, not as decoration.",
      "Validate AI output against schemas and business rules before it is used.",
      "Design for transparency: users should know when AI is involved and be able to correct it.",
    ],
  },
];

export const serviceOptions = [...services.map((s) => s.title), "Other"] as const;
