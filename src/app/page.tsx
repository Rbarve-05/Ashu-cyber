"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, FileText, Fingerprint, MapPinned, Printer, GraduationCap, Search, Menu, MessageCircle, ShieldCheck, Clock3, CheckCircle2, X, ScanLine, ClipboardList, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { motion, useReducedMotion } from "motion/react";

const fallbackServices = [
  { number: "01", slug: "pan-identity", title: "PAN & Identity", description: "Assistance with PAN applications, corrections and identity-related documentation.", icon: Fingerprint, tag: "IDENTITY" },
  { number: "02", slug: "land-property", title: "Land & Property", description: "Help accessing land records, 7/12 extracts and property documentation.", icon: MapPinned, tag: "DOCUMENTS" },
  { number: "03", slug: "online-applications", title: "Online Applications", description: "Support with eligible government forms, registrations and online applications.", icon: FileText, tag: "ONLINE" },
  { number: "04", slug: "print-xerox", title: "Print & Xerox", description: "Photocopying, colour printing, scanning and document preparation.", icon: Printer, tag: "PRINT" },
  { number: "05", slug: "education-jobs", title: "Education & Jobs", description: "Assistance with admissions, scholarships, examinations and job applications.", icon: GraduationCap, tag: "STUDENT" },
  { number: "06", slug: "other-services", title: "Other Digital Services", description: "Tell us what you need and our team will confirm whether we can help.", icon: Search, tag: "MORE" },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [services, setServices] = useState(fallbackServices);

  useEffect(() => {
    let active = true;

    async function loadServices() {
      const { data, error } = await supabase
        .from("services")
        .select("slug, name, short_description, is_active, sort_order")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (error) {
        console.error("Could not load services from Supabase:", error.message);
        return;
      }

      if (!active || !data?.length) return;

      const iconBySlug: Record<string, typeof Fingerprint> = {
        "pan-identity": Fingerprint,
        "land-property": MapPinned,
        "online-applications": FileText,
        "print-xerox": Printer,
        "education-jobs": GraduationCap,
        "other-services": Search,
      };
      const tagBySlug: Record<string, string> = {
        "pan-identity": "IDENTITY",
        "land-property": "DOCUMENTS",
        "online-applications": "ONLINE",
        "print-xerox": "PRINT",
        "education-jobs": "STUDENT",
        "other-services": "MORE",
      };

      setServices(data.map((service, index) => ({
        number: String(index + 1).padStart(2, "0"),
        slug: service.slug,
        title: service.name?.en || service.name?.mr || service.name?.hi || "Digital service",
        description: service.short_description?.en || service.short_description?.mr || service.short_description?.hi || "",
        icon: iconBySlug[service.slug] || FileText,
        tag: tagBySlug[service.slug] || "SERVICE",
      })));
    }

    loadServices();
    return () => { active = false; };
  }, []);
  const reduceMotion = useReducedMotion();
  const reveal = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 36 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.18 },
        transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
      };
  return (
    <main>
      <header className="navbar">
        <Link href="/" className="brand" aria-label="Ashu Cyber home"><span className="brand-mark">A<span>.</span></span><span className="brand-name">ASHU<span className="brand-light">CYBER</span></span></Link>
        <nav className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}>
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a><a href="#about" onClick={() => setMenuOpen(false)}>Our approach</a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>
        <div className="nav-right"><span className="language-label">EN</span><a className="nav-cta" href="#contact">Get assistance <ArrowUpRight size={16} /></a><button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"}>{menuOpen ? <X size={23} /> : <Menu size={23} />}</button></div>
      </header>

      <section className="hero">
        <motion.div className="hero-content" initial={reduceMotion ? false : { opacity: 0, y: 42 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
          <div className="eyebrow"><span className="status-dot" /> YOUR LOCAL DIGITAL SERVICE CENTRE</div>
          <h1>Important work.<br /><span>Made easier.</span></h1>
          <p className="hero-description">Forms, documents and everyday digital tasks can get complicated. Get clear, helpful assistance with the work that matters.</p>
          <div className="hero-actions"><motion.a href="#services" className="button-primary" whileHover={reduceMotion ? undefined : { y: -4, scale: 1.035 }} whileTap={reduceMotion ? undefined : { scale: 0.97 }}>Browse services <ArrowUpRight size={18} /></motion.a><motion.a href="#contact" className="button-secondary" whileHover={reduceMotion ? undefined : { y: -4 }} whileTap={reduceMotion ? undefined : { scale: 0.97 }}>Speak with us <ArrowDownRight size={18} /></motion.a></div>
          <div className="hero-trust"><ShieldCheck size={17} /><span>Personal guidance, with the next step made clear.</span></div>
        </motion.div>
        <motion.div {...(reduceMotion ? {} : { initial: { opacity: 0, scale: 0.96, y: 24 }, animate: { opacity: 1, scale: 1, y: 0 }, transition: { duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] } })} className="hero-visual" aria-label="A preview of Ashu Cyber service categories">
          <div className="visual-topline"><span>THE ASHU CYBER DESK</span><span>EST. / DIGITAL HELP</span></div>
          <div className="desk-heading"><span className="desk-kicker">A LITTLE LESS PAPERWORK.</span><strong>A clearer way<br />to get things done.</strong></div>
          <div className="desk-list">
            <div className="desk-row"><span className="desk-row-icon"><FileText size={17}/></span><span><b>Online applications</b><small>Forms & registrations</small></span><ChevronRight size={16}/></div>
            <div className="desk-row"><span className="desk-row-icon"><ScanLine size={17}/></span><span><b>Document services</b><small>Print, scan & copies</small></span><ChevronRight size={16}/></div>
            <div className="desk-row"><span className="desk-row-icon"><ClipboardList size={17}/></span><span><b>Records & certificates</b><small>Guidance with documents</small></span><ChevronRight size={16}/></div>
          </div>
          <div className="visual-bottomline"><span>ONE LOCAL DESK. MANY EVERYDAY TASKS.</span><span className="visual-index">01 / 03</span></div><div className="visual-stamp">A<span>.</span></div>
        </motion.div>
      </section>

      <motion.section {...reveal} className="quick-info" aria-label="Our service commitments">
        <div className="quick-item"><ShieldCheck size={19} /><span>Helpful local assistance</span></div><div className="quick-item"><Clock3 size={19} /><span>Clear next steps</span></div><div className="quick-item"><CheckCircle2 size={19} /><span>Multiple service categories</span></div><div className="quick-item"><MessageCircle size={19} /><span>Personal support</span></div>
      </motion.section>

      <motion.section className="services-section" id="services">
        <motion.div className="section-heading" {...reveal}><div><div className="eyebrow"><span className="status-dot" /> SERVICES / 01—06</div><h2>One desk.<br /><span>Many solutions.</span></h2></div><div className="section-intro"><p>From essential paperwork to everyday printing, find the kind of help you need. Select a category to explore the details.</p><span className="intro-rule" /></div></motion.div>
        <div className="services-grid">{services.map((service) => { const Icon = service.icon; return <motion.div key={service.slug} {...(reduceMotion ? {} : { initial: { opacity: 0, y: 14, scale: 0.995 }, whileInView: { opacity: 1, y: 0, scale: 1 }, viewport: { once: true, amount: 0.12 }, transition: { duration: 0.85, delay: (Number(service.number) - 1) * 0.055, ease: [0.16, 1, 0.3, 1] }, whileHover: { y: -3 }, whileTap: { scale: 0.995 } })}><Link href={`/services/${service.slug}`} className="service-card"><div className="service-top"><span>{service.number} <i>/ 06</i></span><span className="service-tag">{service.tag}</span></div><div className="service-icon"><Icon size={22} strokeWidth={1.6} /></div><h3>{service.title}</h3><p>{service.description}</p><div className="service-link"><span>Explore category</span><ArrowUpRight size={17} /></div></Link></motion.div>; })}</div>
      </motion.section>

      <motion.section {...reveal} className="about-section" id="about">
        <div className="about-label"><span className="status-dot" /> THE ASHU CYBER APPROACH</div>
        <div className="about-content"><p className="about-overline">GOOD SERVICE STARTS WITH CLARITY.</p><h2>Less confusion.<br /><span>More confidence.</span></h2><p>Not sure which form to fill or which documents to carry? Start with a conversation. We aim to explain the process, help you prepare, and make your next step easier.</p><a href="#contact" className="about-link">Talk to our team <ArrowUpRight size={18} /></a></div>
        <div className="about-decoration" aria-hidden="true">A<span>.</span></div><div className="about-side-note">LOCAL SUPPORT<br/>FOR EVERYDAY DIGITAL WORK</div>
      </motion.section>

      <motion.section {...reveal} className="contact-section" id="contact">
        <div><div className="eyebrow"><span className="status-dot" /> START WITH A CONVERSATION</div><h2>Let&apos;s get your<br /><span>work moving.</span></h2><p>Tell us what you need. We can help confirm whether the service is available and explain the documents and charges involved.</p></div>
        <div className="contact-actions"><a href="#services" className="button-primary"><MessageCircle size={17} /> Explore available services</a><span className="contact-note">Phone, WhatsApp and shop address will be published once confirmed by the owner.</span></div>
      </motion.section>
      <footer className="footer"><Link href="/" className="brand"><span className="brand-mark">A<span>.</span></span><span className="brand-name">ASHU<span className="brand-light">CYBER</span></span></Link><span>Digital assistance, with a human touch.</span><span>© 2026 Ashu Cyber</span></footer>
    </main>
  );
}
