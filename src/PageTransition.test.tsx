// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  MemoryRouter,
  Route,
  Routes,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { PageTransition } from "./PageTransition";

const motion = vi.hoisted(() => ({ set: vi.fn(), timeline: vi.fn() }));
vi.mock("gsap", () => ({ gsap: motion }));
let reduced = false;
let preferenceChanged: () => void;
const animations: {
  cover: () => void;
  finish: () => void;
  kill: ReturnType<typeof vi.fn>;
}[] = [];

beforeEach(() => {
  reduced = false;
  animations.length = 0;
  vi.stubGlobal("matchMedia", () => ({
    get matches() {
      return reduced;
    },
    addEventListener: (_: string, callback: () => void) => {
      preferenceChanged = callback;
    },
    removeEventListener: vi.fn(),
  }));
  motion.timeline.mockImplementation(
    ({ onComplete }: { onComplete: () => void }) => {
      const animation = { cover: () => {}, finish: onComplete, kill: vi.fn() };
      animations.push(animation);
      return {
        to: vi.fn().mockReturnThis(),
        call(callback: () => void) {
          animation.cover = callback;
          return this;
        },
        kill: animation.kill,
      };
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function ContactPage() {
  const [params, setParams] = useSearchParams();
  return (
    <>
      <h1>Contact</h1>
      <input aria-label="Your name" />
      <p>{params.get("type") === "call" ? "Call request" : "Inquiry"}</p>
      <button onClick={() => setParams({ type: "call" })}>Choose a call</button>
    </>
  );
}

function TestApp() {
  const navigate = useNavigate();
  return (
    <>
      <button onClick={() => navigate("/contact")}>Open contact</button>
      <button onClick={() => navigate("/about")}>Open about</button>
      <button onClick={() => navigate(-1)}>Back</button>
      <PageTransition>
        {(location) => (
          <Routes location={location}>
            <Route path="/" element={<h1>Home</h1>} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<h1>About</h1>} />
          </Routes>
        )}
      </PageTransition>
    </>
  );
}

function setup(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <TestApp />
    </MemoryRouter>,
  );
}

describe("Orange page transition", () => {
  it("keeps the previous page until covered and leaves the destination visible", () => {
    setup();
    expect(animations).toHaveLength(0);
    fireEvent.click(screen.getByText("Open contact"));
    expect(screen.getByRole("heading", { name: "Home" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Contact" })).toBeNull();
    act(() => animations[0].cover());
    expect(screen.getByRole("heading", { name: "Contact" })).toBeTruthy();
    act(() => animations[0].finish());
    expect(screen.getByRole("heading", { name: "Contact" })).toBeTruthy();
    expect(animations).toHaveLength(1);
  });

  it("updates contact options without a wipe or resetting typed details", () => {
    setup("/contact");
    fireEvent.change(screen.getByLabelText("Your name"), {
      target: { value: "Michael" },
    });
    fireEvent.click(screen.getByText("Choose a call"));
    expect(screen.getByText("Call request")).toBeTruthy();
    expect((screen.getByLabelText("Your name") as HTMLInputElement).value).toBe(
      "Michael",
    );
    expect(animations).toHaveLength(0);
  });

  it("uses the latest destination and handles Back during the reveal", () => {
    setup();
    fireEvent.click(screen.getByText("Open contact"));
    fireEvent.click(screen.getByText("Open about"));
    act(() => animations[0].cover());
    expect(screen.getByRole("heading", { name: "About" })).toBeTruthy();
    fireEvent.click(screen.getByText("Back"));
    act(() => animations[0].finish());
    expect(animations).toHaveLength(2);
    act(() => animations[1].cover());
    act(() => animations[1].finish());
    expect(screen.getByRole("heading", { name: "Contact" })).toBeTruthy();
  });

  it("switches pages immediately with reduced motion", () => {
    reduced = true;
    setup();
    fireEvent.click(screen.getByText("Open contact"));
    expect(screen.getByRole("heading", { name: "Contact" })).toBeTruthy();
    expect(animations).toHaveLength(0);
  });

  it("finishes navigation if reduced motion is enabled during the wipe", () => {
    setup();
    fireEvent.click(screen.getByText("Open contact"));
    act(() => {
      reduced = true;
      preferenceChanged();
    });
    expect(animations[0].kill).toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "Contact" })).toBeTruthy();
    fireEvent.click(screen.getByText("Open about"));
    expect(screen.getByRole("heading", { name: "About" })).toBeTruthy();
    expect(animations).toHaveLength(1);
  });
});
