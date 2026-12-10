import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

export function SmoothScroll({
  children,
  pathname,
}: {
  children: React.ReactNode;
  pathname: string;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
      () => {
        const smoother = ScrollSmoother.create({
          wrapper: wrapper.current!,
          content: content.current!,
          smooth: 0.45,
          smoothTouch: false,
          effects: false,
          normalizeScroll: false,
          onFocusIn: (_self, event) => {
            const target = event.target as HTMLElement;
            if (!target.matches(":focus-visible")) return false;
            if (target.closest("#smooth-content")) {
              const rect = target.getBoundingClientRect();
              const header =
                document.querySelector("header")?.getBoundingClientRect()
                  .height ?? 88;
              if (rect.top < header + 16 || rect.bottom > innerHeight - 20) {
                smoother.scrollTo(target, false, `top ${header + 24}px`);
              }
            }
            return false;
          },
        });
        const resize = new ResizeObserver(() => ScrollTrigger.refresh());
        resize.observe(content.current!);
        const anchor = (event: MouseEvent) => {
          const link = (event.target as HTMLElement).closest<HTMLAnchorElement>(
            'a[href="#main"]',
          );
          if (!link || event.metaKey || event.ctrlKey) return;
          event.preventDefault();
          smoother.scrollTo(0, false);
          document
            .querySelector<HTMLElement>("main")
            ?.focus({ preventScroll: true });
        };
        document.addEventListener("click", anchor);
        return () => {
          resize.disconnect();
          document.removeEventListener("click", anchor);
          smoother.kill();
        };
      },
    );
    return () => media.revert();
  }, []);

  useLayoutEffect(() => {
    ScrollTrigger.refresh();
    const smoother = ScrollSmoother.get();
    if (smoother) smoother.scrollTo(0, false);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (!first.current)
      document
        .querySelector<HTMLElement>("main")
        ?.focus({ preventScroll: true });
    first.current = false;
  }, [pathname]);

  return (
    <div id="smooth-wrapper" ref={wrapper}>
      <div id="smooth-content" ref={content}>
        {children}
      </div>
    </div>
  );
}
