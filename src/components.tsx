import { useEffect, useId, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Menu,
  X,
  Mail,
} from "lucide-react";
import { platforms, creatorCases, faqs } from "./data";
import type { CreatorCase } from "./data";
import { WolfMark } from "./WolfMark";
import { BrandWaves } from "./BrandWaves";

export const asset = (name: string) => `/assets/${name}`;
export function PlatformLogo({
  name,
  small = false,
}: {
  name: string;
  small?: boolean;
}) {
  const platform = platforms.find((p) => p.name === name);
  return (
    <span
      className={`platform-logo ${small ? "small" : ""}`}
      data-platform={platform?.slug}
      aria-hidden="true"
    >
      {platform?.asset ? (
        <img src={asset(`platforms/${platform.asset}`)} alt="" />
      ) : name === "X" ? (
        <svg viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l7.8-8.9L.8 2h6.5l4.4 6.7L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z"
          />
        </svg>
      ) : (
        <span className="tv-mark">
          TV<span>+</span>
        </span>
      )}
    </span>
  );
}
export function PlatformBadge({ name }: { name: string }) {
  return (
    <span className="platform-badge">
      <PlatformLogo name={name} small />
      {name}
    </span>
  );
}
export function ButtonLink({
  to,
  children,
  secondary = false,
}: {
  to: string;
  children: React.ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link className={`button ${secondary ? "secondary" : ""}`} to={to}>
      {children}
      <ArrowUpRight size={19} aria-hidden="true" />
    </Link>
  );
}
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="WildVision home">
      <WolfMark />
      <span>WILDVISION</span>
    </Link>
  );
}
const nav = [
  ["/how-it-works", "How it works"],
  ["/our-work", "Our work"],
  ["/platforms", "Platforms"],
  ["/faqs", "FAQs"],
  ["/about", "About us"],
];
export function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname, location.search]);
  // Every header link and history navigation closes the mobile menu.
  return (
    <header
      className="header"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          document.querySelector<HTMLButtonElement>(".menu-button")?.focus();
        }
      }}
    >
      <div className="header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {nav.map(([to, label]) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <a
            className="portal-link"
            href="https://wildvision.one"
            target="_blank"
            rel="noreferrer"
          >
            Creator Portal
            <ArrowUpRight size={14} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <Link to="/contact" className="button small-button">
            Contact us
          </Link>
          <button
            className="menu-button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-menu"
          className="mobile-nav"
          aria-label="Mobile navigation"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              document
                .querySelector<HTMLButtonElement>(".menu-button")
                ?.focus();
            }
          }}
        >
          {[
            ["/", "Home"],
            ...nav,
            ["/agencies", "For managers & agencies"],
          ].map(([to, label]) => (
            <Link
              className={location.pathname === to ? "active" : ""}
              key={to}
              to={to}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <a href="https://wildvision.one" target="_blank" rel="noreferrer">
            Creator Portal (new tab)
          </a>
        </nav>
      )}
    </header>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-top">
        <div>
          <Brand />
          <p>
            Keep creating.
            <br />
            We’ll take your content further.
          </p>
          <a href="mailto:hello@wildvision.io">hello@wildvision.io</a>
        </div>
        <div>
          <h2>Explore</h2>
          {nav.map(([to, label]) => (
            <Link key={to} to={to}>
              {label}
            </Link>
          ))}
        </div>
        <div>
          <h2>Let’s talk</h2>
          <Link to="/contact">Contact us</Link>
          <Link to="/contact?type=call">Request a call</Link>
          <Link to="/agencies">For managers & agencies</Link>
          <a href="https://wildvision.io/blog" target="_blank" rel="noreferrer">
            Blog <ArrowUpRight size={14} />
            <span className="sr-only"> (new tab)</span>
          </a>
        </div>
        <div>
          <h2>Already working with us?</h2>
          <a href="https://wildvision.one" target="_blank" rel="noreferrer">
            Creator Portal <ArrowUpRight size={14} />
            <span className="sr-only"> (new tab)</span>
          </a>
          <a
            href="https://wildvision.io/admin"
            target="_blank"
            rel="noreferrer"
          >
            Team login <ArrowUpRight size={14} />
            <span className="sr-only"> (new tab)</span>
          </a>
          
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} WildVision</span>
        <a
          href="https://wildvision.io/privacy"
          target="_blank"
          rel="noreferrer"
        >
          Privacy policy (new tab)
        </a>
        <a
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "instant" });
            document
              .querySelector<HTMLElement>("main")
              ?.focus({ preventScroll: true });
          }}
        >
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
export function CTA() {
  return (
    <section className="cta brand-surface">
      <BrandWaves variant="vertical" tone="orange" />
      <div className="wrap cta-inner">
        <h2>
          What could your
          <br />
          content do next?
        </h2>
        <div>
          <p>
            Let’s find the next audience for your videos.
          </p>
          <ButtonLink to="/contact" secondary>
            Discuss a partnership
          </ButtonLink>
          <p className="small-copy">
            Prefer a conversation?{" "}
            <Link to="/contact?type=call">Request a call</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}

export function CreatorCard({ creator }: { creator: CreatorCase }) {
  return (
    <Link to={`/our-work/${creator.slug}`} className="creator-card">
      <div className={`creator-image ${creator.portrait ? "portrait" : ""}`}>
        <img src={asset(creator.image)} alt={creator.name} loading="lazy" />
        <span className="case-link-label">
          View case study <ArrowUpRight size={19} />
        </span>
      </div>
      <div className="creator-heading">
        <h3>{creator.name}</h3>
        <ArrowUpRight size={24} aria-hidden="true" />
      </div>
      <p>{creator.topic}</p>
      <div className="creator-route">
        <PlatformBadge name={creator.source} />
        <ArrowRight size={16} aria-hidden="true" />
        <PlatformBadge name={creator.destination} />
      </div>
    </Link>
  );
}
export function CreatorGrid() {
  return (
    <div className="creator-grid">
      {creatorCases.map((c) => (
        <CreatorCard key={c.slug} creator={c} />
      ))}
    </div>
  );
}
function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="faq-item" data-open={open}>
      <h3 className="faq-question">
        <button
          className="faq-trigger"
          type="button"
          id={`${id}-question`}
          aria-expanded={open}
          aria-controls={`${id}-answer`}
          onClick={() => setOpen((value) => !value)}
        >
          {question}
          <ChevronDown size={22} aria-hidden="true" />
        </button>
      </h3>
      <div
        className="faq-answer"
        id={`${id}-answer`}
        aria-labelledby={`${id}-question`}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="faq-answer-inner"><p>{answer}</p></div>
      </div>
    </div>
  );
}

export function FAQList({ limit, group }: { limit?: number; group?: string }) {
  const items = (group ? faqs.filter((f) => f.group === group) : faqs).slice(
    0,
    limit,
  );
  return (
    <div className="faq-list">
      {items.map((item) => (
        <FAQItem key={item.q} question={item.q} answer={item.a} />
      ))}
    </div>
  );
}
export function Responsibilities() {
  return (
    <div className="responsibilities">
      <div>
        <h3>You keep creating.</h3>
        <ul className="check-list">
          {[
            "Share your existing library and priorities.",
            "Agree on platforms, permissions and the editing approach.",
            "Review the work as agreed with the team.",
          ].map((x) => (
            <li key={x}>
              <Check />
              {x}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3>We handle the extra output.</h3>
        <ul className="check-list">
          {[
            "Find and edit suitable moments from your videos.",
            "Prepare the captions, formats and publishing.",
            "Manage the agreed channels and review performance.",
          ].map((x) => (
            <li key={x}>
              <Check />
              {x}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
export function ContactShortcut() {
  return (
    <Link className="text-link" to="/contact">
      <Mail size={18} />
      Ask about your content
      <ArrowRight size={17} />
    </Link>
  );
}
