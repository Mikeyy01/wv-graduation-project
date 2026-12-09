import { useLayoutEffect, useRef, type CSSProperties } from "react";

// Original WildVision geometry and stroke order from Lazar's design handoff.
// Source: design-for-michael/src/site/components/WolfMark.tsx (7cb2372).
export const WOLF_STROKES = [
  "M40 40Q95 92 127 92Q159 92 214 40",
  "M40 40V135",
  "M214 40V135",
  "M40 40L127 214",
  "M214 40L127 214",
  "M88 79L40 135",
  "M166 79L214 135",
  "M88 79L127 113",
  "M166 79L127 113",
  "M127 92V214",
  "M40 135L111.5 183",
  "M214 135L142.5 183",
] as const;

export function WolfMark({
  className = "",
  draw = true,
  ready = true,
  strokeWidth = 5.6,
}: {
  className?: string;
  draw?: boolean;
  ready?: boolean;
  strokeWidth?: number;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const drawn = useRef(false);

  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (
      drawn.current ||
      !draw ||
      reduced.matches ||
      !("IntersectionObserver" in window)
    ) {
      svg.dataset.draw = "complete";
      return;
    }

    svg.dataset.draw = "armed";
    let observer: IntersectionObserver | undefined;
    const reveal = () => {
      drawn.current = true;
      svg.dataset.draw = "in";
      observer?.disconnect();
    };
    const onPreference = () => {
      if (reduced.matches) {
        drawn.current = true;
        svg.dataset.draw = "complete";
        observer?.disconnect();
      }
    };
    // The homepage badge waits for the team stage of the existing reveal.
    if (ready) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) reveal();
        },
        { rootMargin: "0px 0px -24px 0px" },
      );
      observer.observe(svg);
    }
    reduced.addEventListener("change", onPreference);
    return () => {
      observer?.disconnect();
      reduced.removeEventListener("change", onPreference);
    };
  }, [draw, ready]);

  return (
    <svg
      ref={ref}
      className={`wolf-mark ${className}`.trim()}
      viewBox="34 34 186 186"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {WOLF_STROKES.map((d, index) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          style={{ "--stroke": index } as CSSProperties}
        />
      ))}
    </svg>
  );
}
