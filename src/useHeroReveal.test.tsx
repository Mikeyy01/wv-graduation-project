// @vitest-environment jsdom
import { useRef } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useHeroReveal } from "./useHeroReveal";

const motion = vi.hoisted(() => ({ set: vi.fn(), timeline: vi.fn() }));
vi.mock("gsap", () => ({ gsap: motion }));
let reduced = false,
  hidden = false,
  width = 700;
let intersect: IntersectionObserverCallback;
let resize: ResizeObserverCallback;
let preferenceChanged: () => void;
const runs: {
  complete: () => void;
  paused: ReturnType<typeof vi.fn>;
  kill: ReturnType<typeof vi.fn>;
  stages: (() => void)[];
  countTween?: { target: { value: number }; update: () => void };
}[] = [];

function Demo() {
  const root = useRef<HTMLDivElement>(null);
  const phase = useHeroReveal(root);
  return (
    <div ref={root} data-phase={phase} data-testid="reveal">
      <div className="hero-source-reveal">Original video</div>
      <div className="preview-team-label">Our team</div>
      <div className="preview-team-tools" />
      <p className="hero-platform-count">
        On Over{" "}
        <strong>
          <span className="hero-platform-number">30</span>
          <span className="hero-platform-plus">+</span>
        </strong>{" "}
        Platforms
      </p>
      <svg className="preview-funnel-lines">
        {Array.from({ length: 6 }, (_, index) => (
          <path key={index} d="M0 0L10 10" />
        ))}
      </svg>
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index}>
          <div className="platform-preview-front" />
          <span className="preview-platform-mark" />
        </div>
      ))}
    </div>
  );
}
function intersection(target: Element, showing: boolean) {
  act(() =>
    intersect(
      [
        {
          target,
          isIntersecting: showing,
          intersectionRatio: showing ? 1 : 0,
        } as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver,
    ),
  );
}
beforeEach(() => {
  reduced = false;
  hidden = false;
  width = 700;
  runs.length = 0;
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    () => ({
      top: 100,
      bottom: 600,
      left: 0,
      right: width,
      width,
      height: 500,
      x: 0,
      y: 100,
      toJSON() {},
    }),
  );
  vi.stubGlobal("matchMedia", () => ({
    get matches() {
      return reduced;
    },
    addEventListener: (_: string, callback: () => void) => {
      preferenceChanged = callback;
    },
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        intersect = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: ResizeObserverCallback) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  motion.timeline.mockImplementation((options: { onComplete: () => void }) => {
    const run: (typeof runs)[number] = {
      complete: options.onComplete,
      paused: vi.fn(),
      kill: vi.fn(),
      stages: [] as (() => void)[],
    };
    const timeline = {
      ...run,
      to: vi.fn(
        (
          target: { value: number },
          vars: { value?: number; onUpdate?: () => void },
        ) => {
          if (vars.value === 30 && vars.onUpdate)
            run.countTween = { target, update: vars.onUpdate };
          return timeline;
        },
      ),
      timeScale: vi.fn().mockReturnThis(),
      call: vi.fn((callback: () => void) => {
        run.stages.push(callback);
        return timeline;
      }),
    };
    runs.push(run);
    return timeline;
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("reveals source, team and platforms once, without replaying on scroll or focus", () => {
  const view = render(<Demo />);
  const root = view.getByTestId("reveal");
  const source = root.querySelector(".hero-source-reveal")!;
  expect(root.getAttribute("data-phase")).toBe("pending");
  expect(root.querySelector(".hero-platform-number")?.textContent).toBe("0");
  intersection(source, true);
  expect(root.getAttribute("data-phase")).toBe("source");
  act(() => runs[0].stages[0]());
  expect(root.getAttribute("data-phase")).toBe("team");
  act(() => runs[0].stages[1]());
  expect(root.getAttribute("data-phase")).toBe("platforms");
  act(() => {
    runs[0].countTween!.target.value = 13.7;
    runs[0].countTween!.update();
  });
  expect(root.querySelector(".hero-platform-number")?.textContent).toBe("13");
  act(() => runs[0].complete());
  intersection(root, false);
  intersection(root, true);
  intersection(source, true);
  fireEvent.focus(window);
  expect(root.getAttribute("data-phase")).toBe("complete");
  expect(root.querySelector(".hero-platform-number")?.textContent).toBe("30");
  expect(motion.timeline).toHaveBeenCalledTimes(1);
});

it("waits for the first visible focus, then pauses and resumes the same entrance", () => {
  hidden = true;
  const view = render(<Demo />);
  const root = view.getByTestId("reveal");
  intersection(root.querySelector(".hero-source-reveal")!, true);
  expect(motion.timeline).not.toHaveBeenCalled();
  hidden = false;
  fireEvent.focus(window);
  expect(motion.timeline).toHaveBeenCalledTimes(1);
  intersection(root, false);
  expect(runs[0].paused).toHaveBeenLastCalledWith(true);
  intersection(root, true);
  expect(runs[0].paused).toHaveBeenLastCalledWith(false);
  hidden = true;
  fireEvent(document, new Event("visibilitychange"));
  expect(runs[0].paused).toHaveBeenLastCalledWith(true);
  hidden = false;
  fireEvent(document, new Event("visibilitychange"));
  expect(runs[0].paused).toHaveBeenLastCalledWith(false);
  expect(motion.timeline).toHaveBeenCalledTimes(1);
});

it("shows the complete layout immediately for reduced motion", () => {
  reduced = true;
  const view = render(<Demo />);
  expect(view.getByTestId("reveal").getAttribute("data-phase")).toBe(
    "complete",
  );
  expect(motion.timeline).not.toHaveBeenCalled();
  expect(
    view.container.querySelector(".hero-platform-number")?.textContent,
  ).toBe("30");
});

it("settles an interrupted entrance when resizing or enabling reduced motion", () => {
  const view = render(<Demo />);
  const root = view.getByTestId("reveal");
  intersection(root.querySelector(".hero-source-reveal")!, true);
  width = 390;
  act(() => resize([], {} as ResizeObserver));
  expect(root.getAttribute("data-phase")).toBe("complete");
  expect(runs[0].kill).toHaveBeenCalled();
  reduced = true;
  act(() => preferenceChanged());
  expect(motion.timeline).toHaveBeenCalledTimes(1);
});
