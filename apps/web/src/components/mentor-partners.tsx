"use client";

import { useEffect, useRef, useState } from "react";

type PartnerLogo = { name: string; logo: string; compact?: boolean; crop?: boolean };

const partnerLogos: PartnerLogo[] = [
  { name: "University of Illinois Urbana-Champaign", logo: "/partners/illinois-formal.svg" },
  { name: "UC San Diego", logo: "/partners/ucsd.svg" },
  { name: "University of Melbourne", logo: "/partners/melbourne.png", compact: true },
  { name: "Monash University", logo: "/partners/monash.png", compact: true },
  { name: "University of Minnesota", logo: "/partners/minnesota-wordmark.png", crop: true },
  { name: "University of Mannheim", logo: "/partners/mannheim.svg" },
  { name: "Michigan State University", logo: "/partners/msu.jpg" },
  { name: "Georgia State University", logo: "/partners/georgia-state-wordmark.jpg" },
  { name: "University of Greenwich", logo: "/partners/greenwich.png" },
  { name: "University of Kent", logo: "/partners/kent.png" },
  { name: "Columbia University", logo: "/partners/columbia-trademark.webp" },
];

function PartnerNames({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul aria-hidden={duplicate || undefined} aria-label={duplicate ? undefined : "Mentor partners"} className="partner-group">
      {partnerLogos.map((partner) => (
        <li aria-label={partner.name} className="partner-card" key={partner.name}>
          <span className="partner-logo-frame">
            <img alt="" className={`partner-logo-image${partner.compact ? " partner-logo-compact" : ""}${partner.crop ? " partner-logo-crop" : ""}`} decoding="async" height="56" src={partner.logo} width="180" />
          </span>
          <span className="partner-logo-name">{partner.name}</span>
        </li>
      ))}
    </ul>
  );
}

export default function MentorPartners() {
  const tickerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(query.matches);
    updatePreference();
    query.addEventListener("change", updatePreference);
    return () => query.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const ticker = tickerRef.current;
    if (!ticker || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(ticker);
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="mentor-partners-title" className="partner-section">
      <div className="partner-inner">
        <div className="partner-heading">
          <div>
            <p className="eyebrow">MENTOR PARTNERS</p>
            <h2 id="mentor-partners-title">Good questions travel far.</h2>
          </div>
          <span className="partner-count">11 university partners</span>
        </div>
        <div
          aria-label="Buildemics mentor partners, 11 universities"
          className="partner-ticker"
          data-paused={!isVisible || prefersReducedMotion}
          ref={tickerRef}
          role="region"
        >
          <div className="partner-track">
            <PartnerNames />
            <PartnerNames duplicate />
          </div>
        </div>
      </div>
    </section>
  );
}
