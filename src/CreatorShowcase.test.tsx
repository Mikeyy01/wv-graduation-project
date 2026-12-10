// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CreatorShowcase } from "./CreatorShowcase";
import { VideoPlaybackProvider } from "./LoopVideo";
let notify: (entries: Partial<IntersectionObserverEntry>[]) => void;
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: typeof notify) {
        notify = cb;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function show() {
  render(
    <MemoryRouter>
      <VideoPlaybackProvider>
        <CreatorShowcase />
      </VideoPlaybackProvider>
    </MemoryRouter>,
  );
  act(() => notify([{ isIntersecting: true }]));
}
it("provides ten accessible creator links and the requested Trevor destination", () => {
  show();
  expect(screen.getAllByRole("link", { name: /Full Case Study/ }).length).toBe(
    10,
  );
  expect(
    screen
      .getByRole("link", { name: "Trevor Noah — Full Case Study" })
      .getAttribute("href"),
  ).toBe("/our-work/guga-foods");
});
it("holds the row for card hover and offers previous and next navigation", () => {
  show();
  const section = document.querySelector(".creator-showcase")!;
  expect(section.getAttribute("data-moving")).toBe("true");
  const c = screen.getByRole("link", { name: "Guga Foods — Full Case Study" });
  fireEvent.pointerEnter(c);
  expect(section.getAttribute("data-moving")).toBe("false");
  fireEvent.pointerLeave(c);
  expect(section.getAttribute("data-moving")).toBe("true");
  expect(screen.queryByRole("button", { name: "Pause creator carousel" })).toBeNull();
  expect(screen.getByRole("button", { name: "Previous creators" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Next creators" })).toBeTruthy();
});
