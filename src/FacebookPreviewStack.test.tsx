// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { FacebookPreviewStack } from "./FacebookPreviewStack";
import { VideoHero } from "./VideoExamples";
import { VideoPlaybackProvider } from "./LoopVideo";
import { facebookUrl, videoExamples, youtubeUrl } from "./videoData";

const reveal = vi.hoisted(() => ({ phase: "complete" }));
vi.mock("./useHeroReveal", () => ({ useHeroReveal: () => reveal.phase }));

let reduced = false;
let hidden = false;
let observers: { target: Element; callback: IntersectionObserverCallback }[] =
  [];
beforeEach(() => {
  reduced = false;
  reveal.phase = "complete";
  hidden = false;
  observers = [];
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
  vi.stubGlobal("matchMedia", () => ({
    matches: reduced,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      callback: IntersectionObserverCallback;
      constructor(callback: IntersectionObserverCallback) {
        this.callback = callback;
      }
      observe(target: Element) {
        observers.push({ target, callback: this.callback });
        this.callback(
          [
            {
              target,
              isIntersecting: true,
              intersectionRatio: 1,
            } as IntersectionObserverEntry,
          ],
          this as unknown as IntersectionObserver,
        );
      }
      disconnect() {}
    },
  );
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() =>
    Promise.resolve(),
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function renderPreviews() {
  return render(
    <VideoPlaybackProvider>
      <FacebookPreviewStack example={videoExamples[0]} />
    </VideoPlaybackProvider>,
  );
}

it("links only Facebook, TikTok and MSN to the verified source", () => {
  const { container } = renderPreviews();
  const links = screen.getAllByRole("link", {
    name: /Open source Facebook post/,
  });
  expect(links).toHaveLength(3);
  links.forEach((link) =>
    expect(link.getAttribute("href")).toBe(facebookUrl(videoExamples[0])),
  );
  expect(screen.queryByRole("link", { name: /Spotify preview/ })).toBeNull();
  expect(
    screen.queryByRole("link", { name: /Prime Video preview/ }),
  ).toBeNull();
  expect(container.querySelectorAll(".platform-preview-back")).toHaveLength(0);
  expect(
    screen.queryByRole("button", { name: /Show Facebook highlight/ }),
  ).toBeNull();
  const msn = screen.getByLabelText("Guga Foods MSN format preview");
  expect(msn.parentElement?.style.aspectRatio).toBe("16 / 9");
  expect(msn.getAttribute("src")).toBe("/assets/video/guga-preview-msn.mp4");
});

it("plays the five muted previews without a separate pause button", () => {
  const { container } = renderPreviews();
  const videos = [...container.querySelectorAll("video")];
  const tools = container.querySelector(".preview-team-tools")!;
  expect(tools.getAttribute("data-running")).toBe("true");
  expect(videos).toHaveLength(5);
  videos.forEach((video) => {
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.autoplay).toBe(true);
  });
  expect(
    screen.queryByRole("button", { name: /platform previews/ }),
  ).toBeNull();
});

it("stops the previews and editing animation offscreen and in a hidden tab", () => {
  const { container } = renderPreviews();
  const tools = container.querySelector(".preview-team-tools")!;
  act(() => {
    observers.forEach(({ target, callback }) =>
      callback(
        [
          {
            target,
            isIntersecting: false,
            intersectionRatio: 0,
          } as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      ),
    );
  });
  expect(tools.getAttribute("data-running")).toBe("false");
  container
    .querySelectorAll("video")
    .forEach((video) => expect(video.autoplay).toBe(false));
  act(() => {
    observers.forEach(({ target, callback }) =>
      callback(
        [
          {
            target,
            isIntersecting: true,
            intersectionRatio: 1,
          } as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      ),
    );
  });
  expect(tools.getAttribute("data-running")).toBe("true");
  hidden = true;
  act(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(tools.getAttribute("data-running")).toBe("false");
  container
    .querySelectorAll("video")
    .forEach((video) => expect(video.autoplay).toBe(false));
});

it("shows still previews and no ambient animation with reduced motion", () => {
  reduced = true;
  const { container } = renderPreviews();
  expect(
    container
      .querySelector(".preview-team-tools")
      ?.getAttribute("data-running"),
  ).toBe("false");
  expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  expect(container.querySelector("animate")).toBeNull();
});

it("uses a local original clip linked to YouTube instead of loading an embed", () => {
  const { container } = render(
    <VideoPlaybackProvider>
      <VideoHero />
    </VideoPlaybackProvider>,
  );
  expect(container.querySelector("iframe")).toBeNull();
  expect(
    screen
      .getByLabelText("Guga Foods original video preview")
      .getAttribute("src"),
  ).toBe("/assets/video/guga-youtube-1.mp4");
  expect(
    screen
      .getByRole("link", {
        name: "Watch Guga Foods’s original video on YouTube (new tab)",
      })
      .getAttribute("href"),
  ).toBe(youtubeUrl(videoExamples[0]));
  expect(screen.getByText("Our team")).toBeTruthy();
  expect(container.querySelector(".hero-platform-count")?.textContent).toBe(
    "On Over 30 Platforms",
  );
  expect(container.querySelectorAll("video")).toHaveLength(6);
});

it("does not start any clip or expose links before the entrance begins", () => {
  reveal.phase = "pending";
  const { container } = render(
    <VideoPlaybackProvider>
      <VideoHero />
    </VideoPlaybackProvider>,
  );
  expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  expect(
    container.querySelector(".hero-source-reveal")?.hasAttribute("inert"),
  ).toBe(true);
  expect(
    container.querySelector(".platform-preview-fan")?.hasAttribute("inert"),
  ).toBe(true);
});
