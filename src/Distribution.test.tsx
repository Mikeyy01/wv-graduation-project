import { MemoryRouter } from "react-router-dom";
// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Distribution } from "./Distribution";

const motion = vi.hoisted(() => ({
  timeline: vi.fn(),
  set: vi.fn(),
  to: vi.fn(),
}));
vi.mock("gsap", () => ({ default: motion }));
let reduced = false;
let hidden = false;
let width = 1200;
let onPreference: () => void;
let onIntersection: (entries: Partial<IntersectionObserverEntry>[]) => void;
let onResize: () => void;
const timelines: {
  to: ReturnType<typeof vi.fn>;
  fromTo: ReturnType<typeof vi.fn>;
  paused: ReturnType<typeof vi.fn>;
  kill: ReturnType<typeof vi.fn>;
  time: ReturnType<typeof vi.fn>;
  complete: () => void;
}[] = [];

beforeEach(() => {
  reduced = false;
  hidden = false;
  width = 1200;
  timelines.length = 0;
  sessionStorage.clear();
  // jsdom has no SVG path geometry; provide it for paused-resize positioning.
  Object.defineProperties(SVGElement.prototype, {
    getTotalLength: { configurable: true, value: () => 600 },
    getPointAtLength: {
      configurable: true,
      value: (distance: number) => ({ x: distance, y: 180 }),
    },
  });
  vi.useFakeTimers();
  motion.to.mockReturnValue({ kill: vi.fn() });
  motion.timeline.mockImplementation((options: { onComplete: () => void }) => {
    const timeline = {
      set: vi.fn().mockReturnThis(),
      to: vi.fn().mockReturnThis(),
      fromTo: vi.fn().mockReturnThis(),
      call: vi.fn().mockReturnThis(),
      paused: vi.fn(),
      kill: vi.fn(),
      time: vi.fn().mockReturnValue(0),
      timeScale: vi.fn().mockReturnThis(),
      complete: options.onComplete,
    };
    timelines.push(timeline);
    return timeline;
  });
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    () => ({
      width,
      height: 440,
      top: 0,
      bottom: 440,
      left: 0,
      right: width,
      x: 0,
      y: 0,
      toJSON() {
        return this;
      },
    }),
  );
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return query.includes("prefers-reduced-motion") && reduced;
    },
    addEventListener: (_: string, callback: () => void) => {
      onPreference = callback;
    },
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof onIntersection) {
        onIntersection = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: typeof onResize) {
        onResize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(SVGElement.prototype, "getTotalLength");
  Reflect.deleteProperty(SVGElement.prototype, "getPointAtLength");
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
const visible = (value: boolean, ratio = 0.6) =>
  act(() =>
    onIntersection([
      { isIntersecting: value, intersectionRatio: value ? ratio : 0 },
    ]),
  );

describe("Distribution reveal and continuous pipeline", () => {
  it("shows all content immediately with reduced motion", () => {
    reduced = true;
    render(<MemoryRouter><Distribution /></MemoryRouter>);
    expect(screen.getByText("Your YouTube Library")).toBeTruthy();
    expect(screen.getByText("Find the story & recut")).toBeTruthy();
    expect(
      screen.getByRole("list", { name: "Publishing destinations" }).children
        .length,
    ).toBe(13);
    expect(
      screen.queryByRole("button", { name: /distribution animation/ }),
    ).toBeNull();
    expect(motion.timeline).not.toHaveBeenCalled();
  });

  it("waits until the diagram enters view and preserves a manual pause through scrolling", () => {
    render(<MemoryRouter><Distribution /></MemoryRouter>);
    visible(true, 0.05);
    expect(timelines[0].paused).toHaveBeenLastCalledWith(true);
    visible(true);
    expect(timelines[0].paused).toHaveBeenLastCalledWith(false);
    fireEvent.click(
      screen.getByRole("button", { name: "Pause distribution animation" }),
    );
    visible(false);
    visible(true);
    fireEvent.scroll(window);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(timelines[0].paused).toHaveBeenLastCalledWith(true);
    fireEvent.click(
      screen.getByRole("button", { name: "Play distribution animation" }),
    );
    expect(timelines[0].paused).toHaveBeenLastCalledWith(false);
  });

  it("keeps its progress across a real resize without restarting on duplicate notifications", () => {
    render(<MemoryRouter><Distribution /></MemoryRouter>);
    visible(true);
    timelines[0].time.mockReturnValue(3.2);
    act(() => {
      onResize();
      vi.advanceTimersByTime(25);
    });
    expect(motion.timeline).toHaveBeenCalledTimes(1);
    width = 600;
    act(() => {
      onResize();
      vi.advanceTimersByTime(25);
    });
    expect(timelines[0].kill).toHaveBeenCalled();
    expect(timelines[1].time).toHaveBeenCalledWith(3.2, true);
    expect(timelines[1].paused).toHaveBeenLastCalledWith(false);
  });

  it("keeps the tree open while scrolling, but reveals again on a new page visit", () => {
    const view = render(<MemoryRouter><Distribution /></MemoryRouter>);
    visible(true);
    act(() => timelines[0].complete());
    expect(
      screen.getByRole("button", { name: "Replay introduction" }),
    ).toBeTruthy();
    expect(motion.timeline).toHaveBeenLastCalledWith(
      expect.objectContaining({ repeat: -1, paused: true }),
    );
    expect(
      document.querySelector(".pipeline-map")?.getAttribute("data-phase"),
    ).toBe("looping");
    expect(timelines[1].paused).toHaveBeenLastCalledWith(false);
    visible(false);
    expect(timelines[1].paused).toHaveBeenLastCalledWith(true);
    visible(true);
    expect(timelines[1].paused).toHaveBeenLastCalledWith(false);
    expect(motion.timeline).toHaveBeenCalledTimes(2);
    view.unmount();
    render(<MemoryRouter><Distribution /></MemoryRouter>);
    expect(motion.timeline).toHaveBeenCalledTimes(3);
    expect(motion.timeline).toHaveBeenLastCalledWith(
      expect.objectContaining({ onComplete: expect.any(Function) }),
    );
    expect(
      screen.getByRole("button", { name: "Show full diagram" }),
    ).toBeTruthy();
    visible(true);
    act(() => timelines[2].complete());
    fireEvent.click(
      screen.getByRole("button", { name: "Replay introduction" }),
    );
    expect(motion.timeline).toHaveBeenCalledTimes(5);
    expect(motion.timeline).toHaveBeenLastCalledWith(
      expect.objectContaining({ onComplete: expect.any(Function) }),
    );
    expect(
      screen.getByRole("button", { name: "Pause distribution animation" }),
    ).toBeTruthy();
  });

  it("does not skip the reveal because an earlier visit stored a seen flag", () => {
    sessionStorage.setItem("wildvision-distribution-intro-v5", "seen");
    render(<MemoryRouter><Distribution /></MemoryRouter>);
    expect(
      screen.getByRole("button", { name: "Show full diagram" }),
    ).toBeTruthy();
    expect(
      document.querySelector(".pipeline-map")?.getAttribute("data-phase"),
    ).toBe("library");
    expect(motion.timeline).toHaveBeenLastCalledWith(
      expect.objectContaining({ onComplete: expect.any(Function) }),
    );
  });

  it("settles the layout before drawing branches and sending the video frames", () => {
    render(<MemoryRouter><Distribution /></MemoryRouter>);
    const library = document.querySelector(".pipeline-library");
    const team = document.querySelector(".pipeline-team");
    const videos = document.querySelectorAll(".pipeline-video");
    const paths = document.querySelectorAll(".pipeline-path");
    const platforms = document.querySelectorAll(".pipeline-platform");
    const timeline = timelines[0];
    const libraryMove = timeline.to.mock.calls.find(
      ([target, vars]) => target === library && vars.x !== undefined,
    )!;
    const sourceDeparture = timeline.to.mock.calls.find(
      ([target, vars]) =>
        Array.isArray(target) && target[0] === videos[0] && vars.opacity === 1,
    )!;
    expect(sourceDeparture[2]).toBeGreaterThanOrEqual(
      libraryMove[2] + libraryMove[1].duration,
    );

    const finalMove = timeline.to.mock.calls.find(
      ([target, vars]) =>
        Array.isArray(target) &&
        target[0] === library &&
        target[1] === team &&
        vars.x === 0,
    )!;
    platforms.forEach((platform, index) => {
      const branch = timeline.fromTo.mock.calls.find(
        ([target]) => target === paths[index + 1],
      )!;
      const entrance = timeline.fromTo.mock.calls.find(
        ([target]) => target === platform,
      )!;
      const departure = timeline.to.mock.calls.find(
        ([target, vars]) =>
          Array.isArray(target) &&
          target[0] === videos[index + 1] &&
          vars.opacity === 1,
      )!;
      expect(branch[3]).toBeGreaterThanOrEqual(
        finalMove[2] + finalMove[1].duration - 0.0001,
      );
      expect(departure[2]).toBeGreaterThanOrEqual(
        entrance[3] + entrance[2].duration - 0.0001,
      );
    });
  });

  it("lets visitors skip straight to the complete diagram without losing keyboard focus", () => {
    render(<MemoryRouter><Distribution /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "Show full diagram" }));
    const pause = screen.getByRole("button", {
      name: "Pause distribution animation",
    });
    expect(document.activeElement).toBe(pause);
    expect(
      screen.queryByRole("button", { name: "Show full diagram" }),
    ).toBeNull();
    expect(
      document.querySelector(".pipeline-map")?.getAttribute("data-phase"),
    ).toBe("looping");
  });

  it("fades the diagram in once on entering view, independently of the motion pause", () => {
    render(<MemoryRouter><Distribution /></MemoryRouter>);
    const figure = screen.getByRole("figure");
    expect(motion.set).toHaveBeenCalledWith(figure, { opacity: 0 });
    visible(true, 0.05);
    expect(motion.to).not.toHaveBeenCalled();
    fireEvent.scroll(window);
    visible(true);
    expect(motion.to).toHaveBeenCalledWith(
      figure,
      expect.objectContaining({ opacity: 1, duration: 0.7 }),
    );
    expect(timelines[0].paused).toHaveBeenLastCalledWith(true);
    visible(false);
    visible(true);
    expect(motion.to).toHaveBeenCalledTimes(1);
  });

  it("preserves a paused loop through scrolling, a hidden tab and resizing", () => {
    render(<MemoryRouter><Distribution /></MemoryRouter>);
    visible(true);
    fireEvent.click(
      screen.getByRole("button", { name: "Pause distribution animation" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Show full diagram" }));
    expect(timelines[1].paused).toHaveBeenLastCalledWith(true);
    timelines[1].time.mockReturnValue(2.4);
    fireEvent.scroll(window);
    hidden = true;
    fireEvent(document, new Event("visibilitychange"));
    hidden = false;
    width = 600;
    act(() => {
      onResize();
      vi.advanceTimersByTime(200);
    });
    expect(timelines[2].time).toHaveBeenCalledWith(2.4, true);
    expect(timelines[2].paused).toHaveBeenLastCalledWith(true);
    fireEvent.click(
      screen.getByRole("button", { name: "Play distribution animation" }),
    );
    expect(timelines[2].paused).toHaveBeenLastCalledWith(false);
  });

  it("pauses while hidden and finishes safely if reduced motion is enabled mid-sequence", () => {
    render(<MemoryRouter><Distribution /></MemoryRouter>);
    visible(true);
    hidden = true;
    fireEvent(document, new Event("visibilitychange"));
    expect(timelines[0].paused).toHaveBeenLastCalledWith(true);
    hidden = false;
    fireEvent(document, new Event("visibilitychange"));
    expect(timelines[0].paused).toHaveBeenLastCalledWith(false);
    reduced = true;
    act(() => onPreference());
    expect(timelines[0].kill).toHaveBeenCalled();
    expect(screen.getByText("Animation off · reduced motion")).toBeTruthy();
    expect(
      document.querySelector(".pipeline-map")?.getAttribute("data-phase"),
    ).toBe("complete");
  });
});
