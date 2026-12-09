"use client";

import {
  Component,
  lazy,
  type ReactNode,
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { LogoMark } from "@/components/brand/logo";
import { usePrefersReducedMotion } from "@/components/motion/smooth-scroll";

/** Static stand-in shown while WebGL loads, or if it's unavailable. */
function ChipFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center [perspective:1200px]">
      <div className="relative size-56 [transform:rotateX(58deg)_rotateZ(45deg)] sm:size-64">
        <div className="absolute inset-0 rounded-3xl border border-line-strong bg-card shadow-[0_0_120px_-10px_var(--glow-purple)]" />
        <div className="absolute inset-5 rounded-2xl border-2 border-brand-violet/80 shadow-[0_0_40px_var(--glow-violet),inset_0_0_30px_var(--glow-violet)]" />
        <div className="absolute inset-0 flex [transform:rotateZ(-45deg)] items-center justify-center">
          <LogoMark className="h-14 drop-shadow-[0_0_18px_var(--glow-purple)]" />
        </div>
      </div>
    </div>
  );
}

// Loaded on demand in the browser, so three.js stays out of the initial bundle.
const ChipScene = lazy(() => import("./chip-scene"));

const noopSubscribe = () => () => {};
/** False on the server and during hydration, true once running in the browser. */
function useIsClient() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <ChipFallback /> : this.props.children;
  }
}

export function Hero3D({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const reduced = usePrefersReducedMotion();
  const isClient = useIsClient();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), {
      rootMargin: "100px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden className={className}>
      {/* WebGL only exists in the browser: the server renders the static chip, then the 3D scene takes over. */}
      {isClient ? (
        <Suspense fallback={<ChipFallback />}>
          <WebGLBoundary>
            <ChipScene active={active} animate={!reduced} />
          </WebGLBoundary>
        </Suspense>
      ) : (
        <ChipFallback />
      )}
    </div>
  );
}
