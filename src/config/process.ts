import type { LucideIcon } from "lucide-react";
import { Compass, PenTool, Rocket, Wrench } from "lucide-react";

/** How TOPAIMA delivers work. Used on the home and about pages. */
export const processSteps: { title: string; text: string; icon: LucideIcon }[] = [
  {
    title: "Understand",
    icon: Compass,
    text: "We start with the problem, the people affected by it and the outcome that matters, before choosing features or technology.",
  },
  {
    title: "Design",
    icon: PenTool,
    text: "Clear user journeys and consistent interfaces make software easier to adopt and easier to grow.",
  },
  {
    title: "Build",
    icon: Wrench,
    text: "Working software delivered in reviewable stages, with testing and quality assurance built into every one.",
  },
  {
    title: "Launch & evolve",
    icon: Rocket,
    text: "Software is never really finished. We plan for maintenance, feedback and the next version from day one.",
  },
];
