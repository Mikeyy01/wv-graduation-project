import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLocation } from "react-router-dom";
import type { Location } from "react-router-dom";
import { gsap } from "gsap";
import "./page-transition.css";

/** Keep the old page visible until the orange wipe covers the viewport. */
export function PageTransition({
  children,
}: {
  children: (location: Location) => React.ReactNode;
}) {
  const location = useLocation();
  const [displayed, setDisplayed] = useState(location);
  const pending = useRef(location);
  const shown = useRef(location);
  const overlay = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const start = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const cover = overlay.current!;
    const panel = curtain.current!;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timeline: gsap.core.Timeline | null = null;

    function showLatest(synchronous = false) {
      const next = pending.current;
      if (shown.current === next) return;
      shown.current = next;
      if (synchronous) flushSync(() => setDisplayed(next));
      else setDisplayed(next);
    }

    function clearCover() {
      gsap.set(cover, { visibility: "hidden", pointerEvents: "none" });
      gsap.set(panel, { x: 0, xPercent: -100 });
    }

    function advance() {
      // History changes during a wipe are queued; the latest destination wins.
      if (timeline) return;
      if (
        preference.matches ||
        shown.current.pathname === pending.current.pathname
      ) {
        showLatest();
        return;
      }

      gsap.set(cover, { visibility: "visible", pointerEvents: "auto" });
      gsap.set(panel, { x: 0, xPercent: -100 });
      timeline = gsap.timeline({
        onComplete: () => {
          timeline = null;
          clearCover();
          advance();
        },
      });
      timeline
        .to(panel, { xPercent: 0, duration: 0.38, ease: "power3.inOut" })
        .call(() => showLatest(true))
        .to(
          panel,
          { xPercent: 100, duration: 0.42, ease: "power3.inOut" },
          "+=0.06",
        );
    }

    function preferenceChanged() {
      if (!preference.matches) return;
      timeline?.kill();
      timeline = null;
      clearCover();
      showLatest();
    }

    start.current = advance;
    preference.addEventListener("change", preferenceChanged);
    return () => {
      timeline?.kill();
      start.current = () => {};
      preference.removeEventListener("change", preferenceChanged);
      clearCover();
    };
  }, []);

  useLayoutEffect(() => {
    pending.current = location;
    start.current();
  }, [location]);

  return (
    <>
      {children(displayed)}
      <div className="page-transition" ref={overlay} aria-hidden="true">
        <div className="page-transition-curtain" ref={curtain} />
      </div>
    </>
  );
}
