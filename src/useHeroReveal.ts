import { useLayoutEffect, useState } from "react";
import type { RefObject } from "react";
import { gsap } from "gsap";

export type HeroRevealPhase =
  "pending" | "source" | "team" | "platforms" | "complete";

/** A single entrance, followed by the existing ambient motion. Never rewinds on scroll. */
export function useHeroReveal(root: RefObject<HTMLDivElement | null>) {
  const [phase, setPhase] = useState<HeroRevealPhase>("pending");

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const region = element;
    const source = region.querySelector<HTMLElement>(".hero-source-reveal")!;
    const team = region.querySelector<HTMLElement>(".preview-team-label")!;
    const tools = region.querySelector<HTMLElement>(".preview-team-tools")!;
    const caption = region.querySelector<HTMLElement>(".hero-platform-count");
    const number = caption?.querySelector<HTMLElement>(".hero-platform-number");
    const plus = caption?.querySelector<HTMLElement>(".hero-platform-plus");
    const count = { value: 0 };
    const writeCount = (value: number) => {
      const text = String(Math.max(0, Math.min(30, Math.floor(value))));
      if (number && number.textContent !== text) number.textContent = text;
    };
    const cards = [
      ...region.querySelectorAll<HTMLElement>(".platform-preview-front"),
    ];
    const badges = [
      ...region.querySelectorAll<HTMLElement>(".preview-platform-mark"),
    ];
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const elements = [
      source,
      team,
      tools,
      ...cards,
      ...badges,
      ...(caption ? [caption] : []),
      ...(plus ? [plus] : []),
    ];
    let timeline: gsap.core.Timeline | null = null;
    let started = false;
    let complete = false;
    let onScreen = false;
    let previousWidth = region.getBoundingClientRect().width;
    const paths = () => [
      ...region.querySelectorAll<SVGPathElement>(
        ".preview-funnel-lines > path",
      ),
    ];

    function finish() {
      if (complete) return;
      complete = true;
      timeline?.kill();
      writeCount(30);
      gsap.set(elements, { clearProps: "opacity,visibility,transform" });
      gsap.set(paths(), {
        clearProps: "opacity,visibility,strokeDasharray,strokeDashoffset",
      });
      setPhase("complete");
    }

    function begin() {
      if (started || complete || document.hidden) return;
      if (preference.matches) {
        finish();
        return;
      }
      started = true;
      setPhase("source");
      const allPaths = paths();
      const [stem, ...branches] = allPaths;
      gsap.set(allPaths, {
        autoAlpha: 0,
        strokeDasharray: 1,
        strokeDashoffset: 1,
      });
      const sourceY = Math.max(
        0,
        (region.offsetHeight - source.offsetHeight) / 2,
      );
      timeline = gsap.timeline({ onComplete: finish }).timeScale(1.25);
      timeline
        .to(
          source,
          {
            autoAlpha: 1,
            y: sourceY,
            scale: 1,
            duration: 0.7,
            ease: "power2.out",
          },
          0,
        )
        .to(source, { y: 0, duration: 1.05, ease: "power3.inOut" }, 0.9);
      if (stem)
        timeline.to(
          stem,
          {
            autoAlpha: 1,
            strokeDashoffset: 0,
            duration: 0.55,
            ease: "power2.inOut",
          },
          1.65,
        );
      timeline
        .to(
          team,
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.65,
            ease: "back.out(1.15)",
          },
          1.95,
        )
        .call(() => setPhase("team"), [], 2.15)
        .to(tools, { autoAlpha: 1, duration: 0.3 }, 2.15)
        .call(() => setPhase("platforms"), [], 2.95);

      // Start with the main edit, then unfold the neighboring cards outward.
      [2, 1, 3, 0, 4].forEach((index, order) => {
        const at = 2.7 + order * 0.14;
        if (branches[index])
          timeline!.to(
            branches[index],
            {
              autoAlpha: index === 0 || index === 4 ? 0.28 : 1,
              strokeDashoffset: 0,
              duration: 0.65,
              ease: "power2.inOut",
            },
            at,
          );
        timeline!
          .to(
            cards[index],
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              duration: 0.85,
              ease: "back.out(.75)",
            },
            at + 0.38,
          )
          .to(
            badges[index],
            { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(1.2)" },
            at + 0.4,
          );
      });
      if (caption) {
        timeline.to(
          caption,
          { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" },
          4.5,
        );
        if (number)
          timeline.to(
            count,
            {
              value: 30,
              duration: 1.15,
              ease: "power2.out",
              onUpdate: () => writeCount(count.value),
              onComplete: () => writeCount(30),
            },
            4.5,
          );
        if (plus)
          timeline.to(
            plus,
            { autoAlpha: 1, x: 0, duration: 0.22, ease: "power2.out" },
            5.65,
          );
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === source && !started) {
            onScreen = entry.isIntersecting && entry.intersectionRatio >= 0.25;
            if (onScreen) begin();
          } else if (entry.target === region && started && !complete) {
            onScreen = entry.isIntersecting;
            timeline?.paused(!onScreen || document.hidden);
          }
        });
      },
      { threshold: [0, 0.25], rootMargin: "0px 0px -24px 0px" },
    );

    function focusOrVisibility() {
      if (complete) return;
      if (!started && !document.hidden) {
        const bounds = source.getBoundingClientRect();
        onScreen = bounds.top < innerHeight - 80 && bounds.bottom > 80;
        if (onScreen) begin();
      } else timeline?.paused(document.hidden || !onScreen);
    }
    const focusContent = () => {
      if (started) finish();
      else begin();
    };
    const preferenceChanged = () => {
      if (preference.matches) finish();
    };
    const resize = new ResizeObserver(() => {
      const width = region.getBoundingClientRect().width;
      if (started && !complete && Math.abs(width - previousWidth) > 2) finish();
      previousWidth = width;
    });

    if (preference.matches) finish();
    else {
      const sourceY = Math.max(
        0,
        (region.offsetHeight - source.offsetHeight) / 2,
      );
      gsap.set(source, { autoAlpha: 0, y: sourceY + 12, scale: 0.97 });
      gsap.set(team, { autoAlpha: 0, y: 16, scale: 0.82 });
      gsap.set(tools, { autoAlpha: 0 });
      gsap.set(cards, {
        autoAlpha: 0,
        y: -28,
        scale: 0.86,
        x: (index: number) => (index < 2 ? 14 : index > 2 ? -14 : 0),
        rotation: (index: number) => (index < 2 ? 3 : -3),
      });
      gsap.set(badges, { autoAlpha: 0, scale: 0.55 });
      if (caption) gsap.set(caption, { autoAlpha: 0, y: -46 });
      writeCount(0);
      if (plus) gsap.set(plus, { autoAlpha: 0, x: -3 });
      observer.observe(source);
      observer.observe(region);
      resize.observe(region);
    }
    preference.addEventListener("change", preferenceChanged);
    document.addEventListener("visibilitychange", focusOrVisibility);
    window.addEventListener("focus", focusOrVisibility);
    region.addEventListener("focusin", focusContent);
    return () => {
      observer.disconnect();
      resize.disconnect();
      timeline?.kill();
      writeCount(30);
      preference.removeEventListener("change", preferenceChanged);
      document.removeEventListener("visibilitychange", focusOrVisibility);
      window.removeEventListener("focus", focusOrVisibility);
      region.removeEventListener("focusin", focusContent);
      gsap.set(elements, { clearProps: "opacity,visibility,transform" });
      gsap.set(paths(), {
        clearProps: "opacity,visibility,strokeDasharray,strokeDashoffset",
      });
    };
  }, [root]);
  return phase;
}
