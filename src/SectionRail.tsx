import { useLayoutEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import "./section-rail.css";

type Section = { label: string; element: HTMLElement };

/** Adapted from the IT team's SectionRail; all destinations are visible immediately. */
export function SectionRail({ pathname }: { pathname: string }) {
  const [sections, setSections] = useState<Section[]>([]);
  const [active, setActive] = useState<HTMLElement | null>(null);
  const [tone, setTone] = useState("cream");

  useLayoutEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const targets = [...main.querySelectorAll<HTMLElement>(
      "[data-section-label], :scope > section, :scope > div > section",
    )].filter(element => !element.parentElement?.closest("[data-section-label]"));
    const opener = main.querySelector<HTMLElement>("section");
    const entries = targets.flatMap(element => {
      if (element === opener || element.matches(".page-intro, .case-intro, .not-found")) return [];
      const text = element.dataset.sectionLabel || element.querySelector("h2")?.innerText;
      if (!text) return [];
      const label = text.replace(/\s+/g, " ").trim().replace(/[.!?]$/, "");
      return [{ label: label.length > 32 ? `${label.slice(0, 30).trimEnd()}…` : label, element }];
    });
    setSections(entries);
    setActive(null);
    setTone("cream");

    const observer = new IntersectionObserver(changes => {
      for (const entry of changes) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        setActive(element === opener ? null : element);
        setTone(element.closest(".dark-section") ? "ink" : "cream");
      }
    }, { rootMargin: "-42% 0px -56% 0px", threshold: 0 });
    if (opener) observer.observe(opener);
    entries.forEach(({ element }) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  function go(target: HTMLElement | number) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const header = document.querySelector("header")?.getBoundingClientRect().height ?? 89;
    const smoother = ScrollSmoother.get();
    if (smoother) smoother.scrollTo(target, !reduced, `top ${header + 16}px`);
    else window.scrollTo({
      top: typeof target === "number" ? target : target.getBoundingClientRect().top + scrollY - header - 16,
      behavior: reduced ? "instant" : "smooth",
    });
  }

  return (
    <nav className="section-rail" data-tone={tone} aria-label="Page sections">
      <button type="button" className="section-rail-top" onClick={() => go(0)} aria-label="Back to top">
        <ArrowUp size={15} aria-hidden="true" />
        <span className="section-rail-label">Back to top</span>
      </button>
      {sections.length > 0 && <ol className="section-rail-list">
        {sections.map(({ label, element }, index) => (
          <li key={`${pathname}-${index}`}>
            <button type="button" onClick={() => go(element)} aria-label={`Jump to ${label}`} aria-current={element === active ? "location" : undefined}>
              <span className="section-rail-dot" aria-hidden="true" />
              <span className="section-rail-label">{label}</span>
            </button>
          </li>
        ))}
      </ol>}
    </nav>
  );
}
