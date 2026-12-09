import { allTechnologies } from "@/config/technology";
import { cn } from "@/lib/cn";
import { TechIcon } from "./technology-grid";

/** Infinite scrolling strip of the technologies we build with. */
export function TechMarquee({ className }: { className?: string }) {
  const items = [...allTechnologies, ...allTechnologies];
  return (
    <div className={cn("relative flex overflow-hidden mask-fade-x", className)}>
      <ul className="flex w-max shrink-0 animate-marquee items-center gap-12 pr-12 hover:[animation-play-state:paused]">
        {items.map((tech, i) => (
          <li
            key={`${tech.name}-${i}`}
            aria-hidden={i >= allTechnologies.length}
            className="flex items-center gap-3 text-fg-muted transition-colors duration-300 hover:text-fg"
          >
            <TechIcon icon={tech.icon} className="size-5" />
            <span className="text-sm font-medium whitespace-nowrap">{tech.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
