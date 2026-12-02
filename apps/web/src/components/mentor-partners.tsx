"use client";

import { useEffect, useRef, useState } from "react";

const partners = ["University of Greenwich", "University of Kent", "Columbia University"];

function PartnerNames({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul aria-hidden={duplicate || undefined} aria-label={duplicate ? undefined : "Mentor partners"} className="partner-group">
      {partners.map((partner) => (
        <li className="partner-name" key={partner}>{partner}</li>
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
            <h2 id="mentor-partners-title">In good company.</h2>
          </div>
        </div>
        <div
          aria-label="Buildemics mentor partners"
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
