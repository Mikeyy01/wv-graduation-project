import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, X } from "lucide-react";
import { PlatformLogo } from "./components";
import { platforms } from "./data";
import { platformDetails } from "./platformDetails";
import { BrandWaves } from "./BrandWaves";

const PlatformPopupContext = createContext<(slug: string) => void>(() => {});
export const usePlatformPopup = () => useContext(PlatformPopupContext);

export function PlatformPopupProvider({ children }: { children: React.ReactNode }) {
  const [slug, setSlug] = useState<string | null>(null);
  return <PlatformPopupContext.Provider value={setSlug}>
    {children}
    {slug && createPortal(<PlatformPopup slug={slug} onClose={() => setSlug(null)} />, document.body)}
  </PlatformPopupContext.Provider>;
}

function PlatformPopup({ slug, onClose }: { slug: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const platform = platforms.find(p => p.slug === slug)!;
  const detail = platformDetails[slug];
  useEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      trigger?.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={ref} className="platform-popup" aria-labelledby="platform-popup-title"
    onCancel={e => { e.preventDefault(); onClose(); }}
    onClick={e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose(); } }}>
    <div className="platform-popup-content brand-surface">
      <BrandWaves />
      <button className="platform-popup-close" aria-label="Close platform details" onClick={onClose} autoFocus><X size={23} /></button>
      <div className="platform-detail-title"><PlatformLogo name={platform.name} /><h2 id="platform-popup-title">{platform.name}</h2></div>
      <p className="platform-popup-intro">{detail.detail}</p>
      <div className="platform-popup-columns">
        <section><h3>Who it suits</h3><ul className="check-list">{detail.fit.map(item => <li key={item}><Check />{item}</li>)}</ul></section>
        <section><h3>What our team does</h3><ol className="platform-process">{detail.points.map(item => <li key={item}>{item}</li>)}</ol></section>
      </div>
      <Link to="/contact" className="button" onClick={onClose}>Discuss {platform.name}<ArrowUpRight size={19} /></Link>
      <p className="small-copy platform-popup-note">Subject to content fit, rights and platform approval.</p>
    </div>
  </dialog>;
}
