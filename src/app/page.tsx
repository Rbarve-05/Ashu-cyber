"use client";

import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Fingerprint,
  MapPinned,
  Printer,
  GraduationCap,
  Search,
  Menu,
  MessageCircle,
  ShieldCheck,
  Clock3,
  CheckCircle2,
  Phone,
  X,
} from "lucide-react";
import { useState } from "react";

const services = [
  { number: "01", slug: "pan-identity", title: "PAN & Identity", description: "Assistance with PAN applications, corrections and identity-related documentation.", icon: Fingerprint },
  { number: "02", slug: "land-property", title: "Land & Property", description: "Help accessing land records, 7/12 extracts and property documentation.", icon: MapPinned },
  { number: "03", slug: "online-applications", title: "Online Applications", description: "Support with eligible government forms, registrations and online applications.", icon: FileText },
  { number: "04", slug: "print-xerox", title: "Print & Xerox", description: "Photocopying, colour printing, scanning and document preparation.", icon: Printer },
  { number: "05", slug: "education-jobs", title: "Education & Jobs", description: "Assistance with admissions, scholarships, examinations and job applications.", icon: GraduationCap },
  { number: "06", slug: "other-services", title: "Other Digital Services", description: "Tell us what you need and our team will confirm whether we can help.", icon: Search },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main>
      <header className="navbar">
        <Link href="/" className="brand" aria-label="Ashu Cyber home">
          <span className="brand-mark">A.</span>
          <span>ASHU<span className="brand-light">CYBER</span></span>
        </Link>

        <nav className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}>
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About us</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>

        <div className="nav-right">
          <span className="language-label" title="More languages will be enabled in a later release">EN</span>
          <a className="nav-cta" href="#contact">Get assistance <ArrowUpRight size={16} /></a>
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"}>
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><span className="status-dot" /> YOUR LOCAL DIGITAL SERVICE CENTRE</div>
          <h1>Your work.<br /><span>Made simpler.</span></h1>
          <p className="hero-description">From online applications to important documents, get the digital assistance you need — all in one place.</p>
          <div className="hero-actions">
            <a href="#services" className="button-primary">Explore services <ArrowUpRight size={18} /></a>
            <a href="#contact" className="button-secondary">Talk to us <ArrowDownRight size={18} /></a>
          </div>
          <div className="hero-trust"><ShieldCheck size={17} /><span>Friendly assistance. Simple process. Local support.</span></div>
        </div>

        <div className="hero-visual" aria-label="Ashu Cyber digital services visual">
          <div className="visual-topline"><span>ASHU CYBER / SERVICES</span><span>01 — 06</span></div>
          <div className="visual-center">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="visual-symbol">A<span>.</span></div>
            <div className="floating-tag tag-top"><FileText size={17} /><span>Digital applications</span></div>
            <div className="floating-tag tag-bottom"><Printer size={17} /><span>Print & documentation</span></div>
          </div>
          <div className="visual-bottomline"><span>ONE PLACE. MANY SOLUTIONS.</span><ArrowUpRight size={19} /></div>
        </div>
      </section>

      <section className="quick-info" aria-label="Our service commitments">
        <div className="quick-item"><ShieldCheck size={19} /><span>Helpful local assistance</span></div>
        <div className="quick-item"><Clock3 size={19} /><span>Clear next steps</span></div>
        <div className="quick-item"><CheckCircle2 size={19} /><span>Multiple service categories</span></div>
        <div className="quick-item"><MessageCircle size={19} /><span>Personal support</span></div>
      </section>

      <section className="services-section" id="services">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="status-dot" /> WHAT WE OFFER</div><h2>Everything you need.<br /><span>In one place.</span></h2></div>
          <p>Explore our digital and documentation service categories. Choose a service to see details and what you may need.</p>
        </div>
        <div className="services-grid">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <Link href={`/services/${service.slug}`} className="service-card" key={service.slug}>
                <div className="service-top"><span>{service.number} / 06</span><ArrowUpRight size={19} /></div>
                <div className="service-icon"><Icon size={23} /></div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <div className="service-link">Explore service <ArrowRight size={15} /></div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-label"><span className="status-dot" /> WHY ASHU CYBER</div>
        <div className="about-content">
          <h2>Less confusion.<br /><span>More convenience.</span></h2>
          <p>We aim to make everyday digital tasks easier with accessible assistance for applications, documentation and printing. Visit us and let us help you understand the next steps.</p>
          <a href="#contact" className="about-link">Get in touch <ArrowUpRight size={18} /></a>
        </div>
        <div className="about-decoration" aria-hidden="true">A<span>.</span></div>
      </section>

      <section className="contact-section" id="contact">
        <div>
          <div className="eyebrow"><span className="status-dot" /> LET&apos;S GET STARTED</div>
          <h2>Need a hand<br />with something?</h2>
          <p>Reach out to Ashu Cyber to confirm service availability, requirements and charges.</p>
        </div>
        <div className="contact-actions">
          <a href="mailto:" className="button-primary"><MessageCircle size={17} /> Contact the centre</a>
          <span className="contact-note">Shop phone, WhatsApp and address will be added after confirmation from the owner.</span>
        </div>
      </section>

      <footer className="footer">
        <Link href="/" className="brand"><span className="brand-mark">A.</span><span>ASHU<span className="brand-light">CYBER</span></span></Link>
        <span>Digital services, made simpler.</span>
        <span>© 2026 Ashu Cyber</span>
      </footer>
    </main>
  );
}
