import { useState } from "react";
import { Routes, Route, Link, useParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { Header, Footer, CTA, ButtonLink, CreatorGrid, FAQList, Responsibilities, PlatformLogo, PlatformBadge, asset } from "./components";
import { platforms, creatorCases } from "./data";
import { platformDetails } from "./platformDetails";
import { PlatformPopupProvider, usePlatformPopup } from "./PlatformPopup";


import { VideoHero, RealVideoComparison, VideoPlaybackProvider } from "./VideoExamples";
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
      <section className="dark-section brand-surface">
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

      <div className="brand-surface">
        <BrandWaves variant="vertical" className="brand-waves--edge" />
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
        <section className="wrap faq-preview">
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
