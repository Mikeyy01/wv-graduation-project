import { useEffect, useRef, useState } from "react";
import {
  Routes,
  Route,
  Link,
  useSearchParams,
  useParams,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Mail,
  Phone,
  CalendarDays,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import {
  Header,
  Footer,
  CTA,
  ButtonLink,
  CreatorGrid,
  FAQList,
  Responsibilities,
  PlatformLogo,
  PlatformBadge,
  asset,
} from "./components";
import { platforms, creatorCases, faqs } from "./data";
import { platformDetails } from "./platformDetails";
import { PlatformPopupProvider, usePlatformPopup } from "./PlatformPopup";
import { emptyInquiry, validateInquiry } from "./validation";
import type { Inquiry, InquiryErrors } from "./validation";
import {
  VideoHero,
  RealVideoComparison,
  VideoPlaybackProvider,
} from "./VideoExamples";
import { Distribution } from "./Distribution";
import { CaseCharts } from "./CaseCharts";
import { CaseRedistribution } from "./CaseRedistribution";
import { SmoothScroll } from "./SmoothScroll";
import { PageTransition } from "./PageTransition";
import { BrandWaves } from "./BrandWaves";
import { CreatorShowcase } from "./CreatorShowcase";

function Home() {
  return (
    <>
      <section className="hero-section brand-surface">
        <BrandWaves />
        <div className="wrap hero">
          <div className="hero-copy">
            <h1>
              Your content.
              <br />
              New audiences.
              <br />
              <span>More ways to earn.</span>
            </h1>
            <p>
              Our team edits and publishes videos you’ve already made, helping
              you earn from more platforms while you keep creating.
            </p>
            <div className="button-row">
              <ButtonLink to="/contact">Discuss a partnership</ButtonLink>
              <Link to="/how-it-works" className="text-link">
                See how it works
                <ArrowRight size={19} />
              </Link>
            </div>
            <ul className="hero-reassurance">
              <li>
                <Check size={16} />
                Human editing team
              </li>
              <li>
                <Check size={16} />
                No upfront fee
              </li>
              <li>
                <Check size={16} />
                You keep ownership
              </li>
            </ul>
          </div>
          <VideoHero />
        </div>
      </section>
      <section className="dark-section brand-surface distribution-section">
        <BrandWaves tone="dark" className="brand-waves--edge" />
        <div className="wrap section-space">
          <div className="section-heading">
            <h2>
              One library.
              <br />
              More places to be seen.
            </h2>
            <p>
              Your existing videos, edited for each platform.
            </p>
          </div>
          <Distribution />
          <div className="section-bottom">
            
            <Link className="text-link" to="/platforms">
              Explore all platforms
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
      <CreatorShowcase />

      <div className="dark-section brand-surface responsibilities-section">
        <BrandWaves tone="dark" variant="vertical" className="brand-waves--edge" />
        <section className="wrap section-space">
          <div className="section-heading">
            <h2>
              Extra output.
              <br />A clear split of the work.
            </h2>
            <p>
              We handle the extra publishing. You agree on the approvals.
            </p>
          </div>
          <Responsibilities />
          <div className="terms-strip">
            <div>
              <h3>No upfront fee</h3>
              <p>
                We agree on a revenue split before starting.
              </p>
            </div>
            <div>
              <h3>Your content stays yours</h3>
              <p>
                You agree on permissions, approvals and exit terms.
              </p>
            </div>
            <Link className="text-link" to="/faqs">
              Read the FAQs
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </div>
      <div className="brand-surface">
        <BrandWaves className="brand-waves--edge" />
        <section className="wrap faq-preview faq-preview--standalone">
          <h2>
            A few things
            <br />
            you may be wondering.
          </h2>
          <FAQList limit={4} />
        </section>
      </div>
      <CTA />
    </>
  );
}

function HowItWorks() {
  return (
    <>
      <section className="wrap page-intro">
        <h1>
          You make the videos.
          <br />
          <span>We take them further.</span>
        </h1>
        <p>
          Our team edits and distributes the videos you’ve already made.
        </p>
      </section>
      <section className="dark-section brand-surface"><BrandWaves tone="dark" />
        <div className="wrap section-space">
          <Distribution />
        </div>
      </section>
      <section className="wrap section-space">
        <h2>
          From the full story
          <br />
          to the right format.
        </h2>
        <p className="section-lead">
          One video. Several platform-ready edits.
        </p>
        <RealVideoComparison />
      </section>
      <section className="tinted-section brand-surface"><BrandWaves variant="vertical" />
        <div className="wrap section-space">
          <div className="section-heading">
            <h2>
              What working
              <br />
              together looks like.
            </h2>
            
          </div>
          <ol className="process-list">
            <li>
              <h3>Talk through the fit</h3>
              <p>
                Share your channel and goals. We’ll discuss the fit.
              </p>
            </li>
            <li>
              <h3>Agree on the approach</h3>
              <p>
                Confirm the revenue split, rights, access, approvals and a
                realistic publishing schedule.
              </p>
            </li>
            <li>
              <h3>Edit and publish</h3>
              <p>
                The team adapts selected videos and manages publishing on the
                agreed platforms.
              </p>
            </li>
            <li>
              <h3>Review and earn</h3>
              <p>
                Review performance and share revenue under the agreed terms.
              </p>
            </li>
          </ol>
          <Responsibilities />
        </div>
      </section>
      <section className="wrap faq-preview faq-preview--standalone">
        <h2>
          Keep control.
          <br />
          Ask the practical questions.
        </h2>
        <FAQList limit={5} />
      </section>
      <CTA />
    </>
  );
}

function Work() {
  return (
    <>
      <section className="wrap page-intro">
        <h1>
          Same creator.
          <br />
          <span>A new chapter for their content.</span>
        </h1>
        <p>
          See the original content, our edits and the results.
        </p>
      </section>
      <section className="wrap work-section">
        <CreatorGrid />
        <div className="work-explainer">
          <h2>
            A familiar face is only
            <br />
            part of the story.
          </h2>
          <p>
            Explore what our team changed and how the content performed.
          </p>
          <Link className="text-link" to="/how-it-works">
            Understand the process
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <CTA />
    </>
  );
}

function CaseStudy() {
  const { slug } = useParams();
  const c = creatorCases.find((x) => x.slug === slug);
  if (!c) return <NotFound />;
  return (
    <>
      <section className="wrap case-intro">
        <Link className="back-link" to="/our-work">
          ← All creator work
        </Link>
        <div className="case-hero">
          <div>
            <h1>{c.title}</h1>
            <div className="case-identity">
              <span>{c.name}</span>
              <span>{c.topic}</span>
            </div>
            <p>{c.intro}</p>
            <div className="creator-route">
              <PlatformBadge name={c.source} />
              <ArrowRight size={18} />
              <PlatformBadge name={c.destination} />
            </div>
          </div>
          <div className={`case-cover ${c.portrait ? "portrait" : ""}`}>
            <img src={asset(c.image)} alt={c.name} />
          </div>
        </div>
      </section>
      <section className="dark-section brand-surface"><BrandWaves tone="dark" />
        <div className="wrap case-results">
          <h2>The outcome on {c.destination}</h2>
          <p>{c.period}</p>
          <dl className="metrics">
            {c.metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
                <p>{m.baseline}</p>
              </div>
            ))}
          </dl>
          <CaseCharts key={c.slug} creator={c} />
          <p className="result-context">{c.outcome}</p>
          <p className="small-copy">
            Platform-specific results for the period shown. Views do not measure revenue.
          </p>
        </div>
      </section>
      <section className="wrap section-space case-story">
        <div>
          <h2>The starting point</h2>
          <p>{c.challenge}</p>
        </div>
        <div>
          <h2>What our team changed</h2>
          <ul className="check-list">
            {c.steps.map((s) => (
              <li key={s}>
                <Check />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CaseRedistribution key={c.slug} slug={c.slug} />
      <section className="wrap section-space case-story">
        <div>
          <h2>What the creator did</h2>
          <ul className="check-list">
            {c.creatorTasks.map((x) => (
              <li key={x}>
                <Check />
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>What this means for you</h2>
          <p>
            Let’s find the right platforms and approach for your library.
          </p>
          <ButtonLink to="/contact">Talk about your videos</ButtonLink>
        </div>
      </section>
      <CTA />
    </>
  );
}

function Platforms() {
  const openPlatform = usePlatformPopup();
  const [filter, setFilter] = useState("All");
  const shown = platforms.filter(
    (p) => filter === "All" || p.category === filter,
  );
  return (
    <>
      <section className="wrap page-intro">
        <h1>
          There’s more than
          <br />
          <span>one place for your content.</span>
        </h1>
        <p>
          Explore each platform to see what suits your content.
        </p>
      </section>
      <section className="wrap platform-directory">
        <div className="filter-group" aria-label="Filter platforms">
          {["All", "Social & video", "Streaming & TV"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
            >
              {f}
            </button>
          ))}
        </div>
        <p className="sr-only" role="status">
          Showing {shown.length} platforms
        </p>
        <div className="platform-grid">
          {shown.map((p) => (
            <article key={p.name}>
              <button type="button" className="platform-card-link" onClick={() => openPlatform(p.slug)} aria-haspopup="dialog" aria-label={`Explore ${p.name}`}>
              <PlatformLogo name={p.name} />
              <h2>{p.name}<ArrowUpRight size={21} /></h2>
              <p>{platformDetails[p.slug].label}</p>
              </button>
            </article>
          ))}
        </div>
        <div className="platform-note">
          <h2>
            One conversation.
            <br />
            Several possibilities.
          </h2>
          <p>
            Share your channel. We’ll find the right fit.
          </p>
          <ButtonLink to="/contact">Discuss the right platforms</ButtonLink>
        </div>
      </section>
      <CTA />
    </>
  );
}

function FAQs() {
  return (
    <>
      <section className="wrap page-intro">
        <h1>
          Get the details
          <br />
          <span>before you decide.</span>
        </h1>
        
      </section>
      <section className="wrap faq-page">
        {[...new Set(faqs.map((f) => f.group))].map((group) => (
          <div className="faq-group" key={group}>
            <h2>{group}</h2>
            <FAQList group={group} />
          </div>
        ))}
        <div className="question-not-found">
          <h2>Still have a question?</h2>
          
          <ButtonLink to="/contact">Contact us</ButtonLink>
        </div>
      </section>
    </>
  );
}

function About() {
  return (
    <>
      <section className="wrap page-intro">
        <h1>
          People behind
          <br />
          <span>your next platform.</span>
        </h1>
        <p>
          Editors, publishers and partnership specialists helping your existing videos reach new audiences.
        </p>
      </section>
      <section className="wrap team-photo">
        <img
          src={asset("team-belgrade.webp")}
          alt="Members of the WildVision team together in their Belgrade workspace"
        />
      </section>
      <section className="wrap section-space about-story">
        <div>
          <h2>
            A team, not
            <br />
            another tool to manage.
          </h2>
          <p>
            You bring your content and creative direction. We bring the editing
            and distribution work needed to reach additional platforms.
          </p>
          <Link className="text-link" to="/how-it-works">
            See the responsibilities
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <section className="wrap directors-section">
        <h2>Meet the directors.</h2>
        <div className="directors-grid">
          <article className="director-card">
            <img src={asset("alex-chavez-munoz.webp")} alt="Alex Chavez-Munoz" loading="lazy" />
            <h3>Alex Chavez-Munoz</h3><p>Director of Partnerships</p>
            <a className="text-link" href="https://uk.linkedin.com/in/alexchavez-munoz" target="_blank" rel="noreferrer" aria-label="Connect with Alex Chavez-Munoz on LinkedIn (new tab)">LinkedIn <ArrowUpRight size={17} /></a>
          </article>
          <article className="director-card">
            <img src={asset("andrew-ghisoni.webp")} alt="Andrew Ghisoni" loading="lazy" />
            <h3>Andrew Ghisoni</h3><p>Director of Finance & Technology</p>
            <a className="text-link" href="https://linkedin.com/in/ghisoni" target="_blank" rel="noreferrer" aria-label="Connect with Andrew Ghisoni on LinkedIn (new tab)">LinkedIn <ArrowUpRight size={17} /></a>
          </article>
          <article className="director-card">
            <img src={asset("jason-ghisoni.webp")} alt="Jason Ghisoni" loading="lazy" />
            <h3>Jason Ghisoni</h3><p>Director of Operations</p>
            <a className="text-link" href="https://linkedin.com/in/jason-ghisoni" target="_blank" rel="noreferrer" aria-label="Connect with Jason Ghisoni on LinkedIn (new tab)">LinkedIn <ArrowUpRight size={17} /></a>
          </article>
          <article className="director-card">
            <img src={asset("laura-edwards.webp")} alt="Laura Edwards" loading="lazy" />
            <h3>Laura Edwards</h3><p>Director of Commercial</p>
            <a className="text-link" href="https://www.linkedin.com/in/laura-edwards-4b85078/" target="_blank" rel="noreferrer" aria-label="Connect with Laura Edwards on LinkedIn (new tab)">LinkedIn <ArrowUpRight size={17} /></a>
          </article>
        </div>
      </section>
      <CTA />
    </>
  );
}

function Agencies() {
  return (
    <>
      <section className="wrap page-intro">
        <h1>
          More for your creators.
          <br />
          <span>Less extra coordination.</span>
        </h1>
        <p>
          Grow your creators’ reach with one editing and distribution team.
        </p>
      </section>
      <section className="wrap agency-layout">
        <div>
          <h2>
            Start with your roster
            <br />
            and your priorities.
          </h2>
          <ul className="check-list">
            {[
              "Discuss one creator or several creators in the same conversation.",
              "Clarify who owns the content and who can approve edits.",
              "Agree on platform selection, access, reporting and commercial terms.",
            ].map((x) => (
              <li key={x}>
                <Check />
                {x}
              </li>
            ))}
          </ul>
          <ButtonLink to="/contact?role=agency">
            Discuss your creators
          </ButtonLink>
        </div>
        <div className="agency-visual">
          {creatorCases.map((c) => (
            <div key={c.name}>
              <img src={asset(c.image)} alt="" />
              <span>
                {c.name}
                <small>{c.topic}</small>
              </span>
              <Check />
            </div>
          ))}
          <p>A shared plan, with each creator’s direction respected.</p>
        </div>
      </section>
      <CTA />
    </>
  );
}

function Contact() {
  const [params, setParams] = useSearchParams();
  const call = params.get("type") === "call";
  const [values, setValues] = useState<Inquiry>({
    ...emptyInquiry,
    role: params.get("role") === "agency" ? "Agency" : "",
  });
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [complete, setComplete] = useState(false);
  const [pending, setPending] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (complete) confirmationRef.current?.focus();
  }, [complete]);
  function change(name: keyof Inquiry, value: string) {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  }
  function chooseCall(next: boolean) {
    const p = new URLSearchParams(params);
    if (next) p.set("type", "call");
    else p.delete("type");
    setParams(p, { replace: true });
    setErrors({});
    setComplete(false);
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next = validateInquiry(values, call);
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setPending(true);
    window.setTimeout(() => {
      setPending(false);
      setComplete(true);
    }, 450);
  }
  const errorEntries = Object.entries(errors).filter(([, v]) => v);
  const field = (
    name: keyof Inquiry,
    label: string,
    type = "text",
    optional = false,
  ) => (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {optional ? <span> (optional)</span> : <span> (required)</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={!optional}
        autoComplete={
          name === "name" ? "name" : name === "email" ? "email" : "off"
        }
        value={values[name]}
        onChange={(e) => change(name, e.target.value)}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
      />
      {errors[name] && (
        <p id={`${name}-error`} className="field-error">
          {errors[name]}
        </p>
      )}
    </div>
  );
  return (
    <>
      <section className="wrap page-intro contact-intro">
        <h1>
          Let’s see what’s
          <br />
          <span>possible for your content.</span>
        </h1>
        <p>
          Share your channel. We’ll discuss the fit before you commit.
        </p>
      </section>
      <section className="wrap contact-layout">
        <div className="contact-context">
          <h2>Start with a conversation.</h2>
          <ol className="contact-steps">
            <li>
              <span>1</span>
              <div>
                <h3>Share your channel</h3>
                <p>
                  A public link is enough to start. No passwords or account
                  access.
                </p>
              </div>
            </li>
            <li>
              <span>2</span>
              <div>
                <h3>Talk through the fit</h3>
                <p>
                  Discuss platforms, the work involved and what you want to
                  achieve.
                </p>
              </div>
            </li>
            <li>
              <span>3</span>
              <div>
                <h3>Review the terms</h3>
                <p>
                  Agree on rights, approvals and the revenue split before work
                  begins.
                </p>
              </div>
            </li>
          </ol>
          <div className="direct-contact">
            <h3>Prefer to reach out directly?</h3>
            <a href="mailto:hello@wildvision.io">
              <Mail size={20} />
              hello@wildvision.io
            </a>
            <a href="tel:+441202029345">
              <Phone size={20} />
              +44 1202 029345
            </a>
            <Link to="/about">
              Meet the team
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <div className="contact-form-panel">
          {complete ? (
            <div
              className="confirmation"
              ref={confirmationRef}
              tabIndex={-1}
              role="status"
            >
              <CheckCircle2 size={48} />
              <h2>
                {call
                  ? "Your call request is ready."
                  : "Your inquiry is ready."}
              </h2>
              <p>
                {call
                  ? "The team would reply by email to agree on a time. This is a call request, not a confirmed booking."
                  : "The team would review your channel and reply by email to discuss the fit and answer your question."}
              </p>
              <p className="simulation-note">
                This prototype has not sent your details or booked a call.
              </p>
              <button className="button" onClick={() => setComplete(false)}>
                Back to your details
              </button>
            </div>
          ) : (
            <>
              <div
                className="contact-toggle"
                role="group"
                aria-label="Choose how to contact us"
              >
                <button aria-pressed={!call} onClick={() => chooseCall(false)}>
                  <MessageSquare size={18} />
                  Send an inquiry
                </button>
                <button aria-pressed={call} onClick={() => chooseCall(true)}>
                  <CalendarDays size={18} />
                  Request a call
                </button>
              </div>
              <h2>
                {call ? "Find a time to talk." : "Tell us a little about you."}
              </h2>
              <p className="small-copy">
                Required fields are labeled. Please do not include passwords or
                confidential information.
              </p>
              <form onSubmit={submit} noValidate>
                {errorEntries.length > 0 && (
                  <div
                    className="error-summary"
                    tabIndex={-1}
                    ref={summaryRef}
                    role="alert"
                  >
                    <h3>Check these details</h3>
                    <ul>
                      {errorEntries.map(([key, message]) => (
                        <li key={key}>
                          <a
                            href={`#${key}`}
                            onClick={(e) => {
                              e.preventDefault();
                              document.getElementById(key)?.focus();
                            }}
                          >
                            {message}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="form-two">
                  {field("name", "Name")}
                  {field("email", "Email address", "email")}
                </div>
                <div className="field">
                  <label htmlFor="role">
                    I am a… <span>(required)</span>
                  </label>
                  <select
                    id="role"
                    value={values.role}
                    onChange={(e) => change("role", e.target.value)}
                    required
                    aria-invalid={Boolean(errors.role)}
                    aria-describedby={errors.role ? "role-error" : undefined}
                  >
                    <option value="">Choose an option</option>
                    {[
                      "Content creator",
                      "Creator manager",
                      "Agency",
                      "Other",
                    ].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                  {errors.role && (
                    <p id="role-error" className="field-error">
                      {errors.role}
                    </p>
                  )}
                </div>
                {field(
                  "channel",
                  "Public channel or website link",
                  "url",
                  true,
                )}
                {call &&
                  field("availability", "Preferred day / time and time zone")}
                <div className="field">
                  <label htmlFor="message">
                    {call
                      ? "What would you like to discuss?"
                      : "What would you like to know?"}{" "}
                    <span>(optional)</span>
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={values.message}
                    onChange={(e) => change("message", e.target.value)}
                  />
                </div>
                <p className="small-copy privacy-note">
                  <ShieldCheck size={18} />
                  Your contact details are for responding to this inquiry.{" "}
                  <a
                    href="https://wildvision.io/privacy"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Privacy policy (new tab)
                  </a>
                </p>
                <button
                  className="button submit-button"
                  disabled={pending}
                  type="submit"
                >
                  {pending
                    ? "Preparing…"
                    : call
                      ? "Request a call"
                      : "Send inquiry"}
                  <ArrowUpRight size={18} />
                </button>
                {call && (
                  <p className="small-copy">
                    We’ll need to agree on a time before a call is booked.
                  </p>
                )}
              </form>
            </>
          )}
        </div>
      </section>
    </>
  );
}

function NotFound() {
  return (
    <section className="wrap not-found">
      <h1>That page isn’t here.</h1>
      <p>Try the main navigation, or return to the homepage.</p>
      <ButtonLink to="/">Go to the homepage</ButtonLink>
    </section>
  );
}
export default function App() {
  return (
    <PlatformPopupProvider><PageTransition>
      {(location) => (
        <>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Header />
          <SmoothScroll pathname={location.pathname}>
            <VideoPlaybackProvider>
              <main id="main" tabIndex={-1} className="brand-surface">
                {location.pathname !== "/" && <BrandWaves className="page-waves" />}
                <Routes location={location}>
                  <Route path="/" element={<Home />} />
                  <Route path="/how-it-works" element={<HowItWorks />} />
                  <Route path="/our-work" element={<Work />} />
                  <Route path="/our-work/:slug" element={<CaseStudy />} />
                  <Route path="/platforms" element={<Platforms />} />
                  
                  <Route path="/faqs" element={<FAQs />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/agencies" element={<Agencies />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
              <Footer />
            </VideoPlaybackProvider>
          </SmoothScroll>
        </>
      )}
    </PageTransition></PlatformPopupProvider>
  );
}
