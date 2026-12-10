// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VideoPlaybackProvider, LoopClip } from "./LoopVideo";
let reduced = false,
  hidden = false;
let intersection: (entries: Partial<IntersectionObserverEntry>[]) => void;
const label = "Guga Foods YouTube preview";
function renderVideo(showControls = false) {
  render(
    <VideoPlaybackProvider>
      <LoopClip file="guga-youtube-1" label={label} ratio="16 / 9" showControls={showControls} />
    </VideoPlaybackProvider>,
  );
}
function visible(value: boolean) {
  act(() =>
    intersection([{ isIntersecting: value, intersectionRatio: value ? 1 : 0 }]),
  );
}
beforeEach(() => {
  reduced = false;
  hidden = false;
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
  vi.stubGlobal("matchMedia", () => ({
    matches: reduced,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof intersection) {
        intersection = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    this.dispatchEvent(new Event("pause"));
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe("Local video playback", () => {
  it("starts in-view media muted and looping, then pauses offscreen", () => {
    renderVideo();
    const media = screen.getByLabelText(label) as HTMLVideoElement;
    expect(media.play).not.toHaveBeenCalled();
    expect(media.hasAttribute("src")).toBe(false);
    visible(true);
    expect(media.getAttribute("src")).toBe("/assets/video/guga-youtube-1.mp4");
    expect(media.play).toHaveBeenCalled();
    expect(media.muted).toBe(true);
    expect(media.loop).toBe(true);
    expect(screen.queryByRole("button", { name: /Pause|Play/ })).toBeNull();
    const calls = vi.mocked(media.pause).mock.calls.length;
    visible(false);
    expect(vi.mocked(media.pause).mock.calls.length).toBeGreaterThan(calls);
  });
  it("preserves an explicitly enabled user pause when scrolling away and back", () => {
    renderVideo(true);
    visible(true);
    fireEvent.click(screen.getByRole("button", { name: `Pause ${label}` }));
    const media = screen.getByLabelText(label) as HTMLVideoElement;
    const calls = vi.mocked(media.play).mock.calls.length;
    visible(false);
    visible(true);
    expect(vi.mocked(media.play).mock.calls.length).toBe(calls);
  });
  it("keeps reduced-motion playback manual", () => {
    reduced = true;
    renderVideo(true);
    visible(true);
    const media = screen.getByLabelText(label) as HTMLVideoElement;
    expect(media.play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: `Play ${label}` }));
    expect(media.play).toHaveBeenCalled();
  });
  it("pauses when the browser tab becomes hidden", () => {
    renderVideo();
    visible(true);
    const media = screen.getByLabelText(label) as HTMLVideoElement;
    const calls = vi.mocked(media.pause).mock.calls.length;
    hidden = true;
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(vi.mocked(media.pause).mock.calls.length).toBeGreaterThan(calls);
  });
  it("pauses a clip moved behind the stack and preserves its manual pause", () => {
    const renderClip = (active: boolean) => (
      <VideoPlaybackProvider>
        <LoopClip
          file="guga-facebook-1"
          label={label}
          ratio="1 / 1"
          active={active}
          showControls
        />
      </VideoPlaybackProvider>
    );
    const view = render(renderClip(true));
    visible(true);
    fireEvent.click(screen.getByRole("button", { name: `Pause ${label}` }));
    const media = screen.getByLabelText(label) as HTMLVideoElement;
    const playCalls = vi.mocked(media.play).mock.calls.length;
    view.rerender(renderClip(false));
    expect(media.getAttribute("aria-hidden")).toBe("true");
    expect(screen.queryByRole("button", { name: `Play ${label}` })).toBeNull();
    view.rerender(renderClip(true));
    expect(vi.mocked(media.play).mock.calls.length).toBe(playCalls);
    expect(screen.getByRole("button", { name: `Play ${label}` })).toBeTruthy();
  });
});
