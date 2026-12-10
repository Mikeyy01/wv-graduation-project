import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLocation } from "react-router-dom";
import type { Location } from "react-router-dom";
import { gsap } from "gsap";
import { WolfMark } from "./WolfMark";
import "./page-transition.css";

/** A continuous wipe, with the handoff's clipped signal effect confined to the mark. */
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
      delete cover.dataset.running;
      gsap.set(panel, { clipPath: "inset(0 100% 0 0)" });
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
      gsap.set(panel, { clipPath: "inset(0 100% 0 0)" });
      // Restart the short mark animation even when navigation was queued.
      void panel.offsetWidth;
      cover.dataset.running = "true";
      timeline = gsap.timeline({
        onComplete: () => {
          timeline = null;
          clearCover();
          advance();
        },
      });
      timeline
        .to(panel, {
          clipPath: "inset(0 0% 0 0)",
          duration: 0.27,
          ease: "power3.inOut",
        })
        .call(() => showLatest(true))
        .to(
          panel,
          {
            clipPath: "inset(0 0% 0 100%)",
            duration: 0.31,
            ease: "power3.inOut",
          },
          "+=0.065",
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
        <div className="page-transition-curtain" ref={curtain}>
          <div className="transition-brand">
            <WolfMark className="transition-brand-main" draw={false} />
            <WolfMark className="transition-brand-echo transition-brand-echo--light" draw={false} />
            <WolfMark className="transition-brand-echo transition-brand-echo--ink" draw={false} />
            <span className="transition-signal" />
          </div>
        </div>
      </div>
    </>
  );
}
