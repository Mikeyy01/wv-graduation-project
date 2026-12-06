import { useEffect, useRef } from "react";

/** Original contour assets, with a quiet transform-only drift. */
export function BrandWaves({
  variant = "flow",
  tone = "light",
  className = "",
}: {
  variant?: "flow" | "vertical";
  tone?: "light" | "dark" | "orange";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = ref.current;
    if (!layer || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    let scrolling = false;
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      layer.dataset.running = String(
        inView && !document.hidden && !reduced.matches && !scrolling,
      );
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = !!entry?.isIntersecting;
      update();
    });
    observer.observe(layer);
    const onScroll = () => {
      if (!inView) return;
      scrolling = true;
      update();
      clearTimeout(timer);
      timer = setTimeout(() => {
        scrolling = false;
        update();
      }, 220);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`brand-waves brand-waves--${variant} brand-waves--${tone} ${className}`.trim()}
      data-running="false"
      aria-hidden="true"
    >
      <span className="brand-waves-art" />
    </div>
  );
}
