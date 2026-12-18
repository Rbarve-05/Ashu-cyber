import Link from "next/link";
import ServiceRequestForm from "@/components/service-request-form";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock3, FileText, MessageCircle, ShieldCheck } from "lucide-react";

const services: Record<string, {
  title: string;
  description: string;
  details: string;
  documents: string[];
  offerings: string[];
  processing: string;
}> = {
  "pan-identity": {
    title: "PAN & Identity",
    description: "Assistance with PAN applications and identity-related documentation.",
    details: "Get guidance with eligible PAN-related applications, corrections and documentation. The team can explain the application steps and documents relevant to your case.",
    documents: ["Relevant identity proof", "Address proof, where required", "Photograph, where required", "Additional documents based on the application"],
    offerings: ["New PAN application assistance", "PAN correction assistance", "PAN document support"],
    processing: "Depends on the official processing authority",
  },
  "land-property": {
    title: "Land & Property",
    description: "Assistance with land records and property documentation.",
    details: "Get help accessing available land records and preparing property-related documentation. Availability and requirements depend on the specific record and issuing authority.",
    documents: ["Relevant land or property details", "Owner information, where required", "Previous document, if applicable"],
    offerings: ["7/12 extract assistance", "8A extract assistance", "Land record downloads", "Property document support"],
    processing: "Depends on the record and issuing authority",
  },
  "online-applications": {
    title: "Online Applications",
    description: "Help with online forms, registrations and applications.",
    details: "Get support with filling eligible online applications and checking that the information and supporting documents are ready for submission.",
    documents: ["Identity details", "Educational documents, if required", "Photograph and signature, if required", "Application-specific documents"],
    offerings: ["Government form assistance", "Online registrations", "Examination applications", "Recruitment applications"],
    processing: "Depends on the application and its deadline",
  },
  "print-xerox": {
    title: "Print & Xerox",
    description: "Everyday printing, photocopying and document services.",
    details: "Get documents printed, copied, scanned and prepared for submission. Confirm paper size, quantity and finishing requirements with the shop.",
    documents: ["Original document or digital file", "Printing and copy instructions"],
    offerings: ["Black and white photocopy", "Colour printing", "Document scanning", "Document formatting"],
    processing: "Usually handled at the shop; confirm at enquiry",
  },
  "education-jobs": {
    title: "Education & Jobs",
    description: "Assistance with educational and employment applications.",
    details: "Get help with eligible admission, scholarship, examination and job application processes. Deadlines and eligibility are determined by the relevant institution or authority.",
    documents: ["Educational certificates", "Identity proof", "Photograph, if required", "Application-specific documents"],
    offerings: ["Admission applications", "Scholarship forms", "Examination registrations", "Job applications"],
    processing: "Depends on the application and official schedule",
  },
  "other-services": {
    title: "Other Digital Services",
    description: "Need help with something else? Talk to our team.",
    details: "Tell the team what digital service or documentation assistance you need. Ashu Cyber will confirm whether the service is available before you proceed.",
    documents: ["Requirements will be confirmed after your enquiry"],
    offerings: ["General digital assistance", "Document-related enquiries", "Other services confirmed by the shop"],
    processing: "Confirmed after enquiry",
  },
};

export function generateStaticParams() {
  return Object.keys(services).map((slug) => ({ slug }));
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = services[slug];
  if (!service) notFound();

  return (
    <main className="service-detail">
      <header className="navbar">
        <Link href="/" className="brand"><span className="brand-mark">A.</span><span>ASHU<span className="brand-light">CYBER</span></span></Link>
        <Link href="/#services" className="back-link"><ArrowLeft size={16} /> All services</Link>
      </header>

      <section className="detail-hero">
        <div className="detail-hero-copy">
          <div className="eyebrow"><span className="status-dot" /> ASHU CYBER / SERVICES</div>
          <h1>{service.title}</h1>
          <p>{service.description}</p>
          <a href="#apply" className="service-enquire-button">Enquire about this service <ArrowUpRight size={16} /></a>
        </div>
        <div className={`service-visual service-visual-${slug}`} aria-label={`${service.title} service overview`}>
          <div className="service-visual-top">
            <span>ASHU CYBER</span>
            <span>IN FOCUS&nbsp; / &nbsp;0{Object.keys(services).indexOf(slug) + 1}</span>
          </div>
          <div className="service-visual-main">
            <span className="service-visual-kicker">SERVICE DESK</span>
            <div className="service-visual-word">{({
              "pan-identity": "PAN",
              "land-property": "LAND",
              "online-applications": "FORMS",
              "print-xerox": "PRINT",
              "education-jobs": "NEXT",
              "other-services": "HELP",
            } as Record<string, string>)[slug]}</div>
            <div className="service-visual-rule" />
            <p>{({
              "pan-identity": "Identity & documentation support",
              "land-property": "Records, details & property paperwork",
              "online-applications": "Applications, registrations & forms",
              "print-xerox": "Print, copy, scan & prepare",
              "education-jobs": "Learning, admissions & opportunities",
              "other-services": "Tell us what you need help with",
            } as Record<string, string>)[slug]}</p>
          </div>
          <div className="service-visual-bottom">
            <span>WHAT WE CAN HELP WITH</span>
            <div>{service.offerings.slice(0, 3).map((item) => <span key={item}>{item}</span>)}</div>
          </div>
        </div>
      </section>

      <section id="apply" className="request-section">
        <div className="request-section-heading">
          <span className="detail-label">START A REQUEST</span>
          <h2>Let's get it <span>done.</span></h2>
          <p>Share your details and the Ashu Cyber team will contact you about the next steps.</p>
        </div>
        <ServiceRequestForm serviceSlug={slug} serviceTitle={service.title} />
      </section>

      <section className="detail-content">
        <div className="detail-main">
          <span className="detail-label">ABOUT THIS SERVICE</span>
          <h2>How can we <span>help you?</span></h2>
          <p className="detail-description">{service.details}</p>

          <div className="detail-block">
            <h3>Available assistance</h3>
            {service.offerings.map((item) => <div className="detail-list-item" key={item}><CheckCircle2 size={18} />{item}</div>)}
          </div>

          <div className="detail-block">
            <h3>Documents you may need</h3>
            <p className="detail-hint">Exact requirements depend on your application. Do not send sensitive documents until the shop confirms the process and secure submission method.</p>
            {service.documents.map((item) => <div className="detail-list-item" key={item}><FileText size={17} />{item}</div>)}
          </div>
        </div>

        <aside className="detail-sidebar">
          <div className="sidebar-icon"><Clock3 size={23} /></div>
          <span className="detail-label">PROCESSING ESTIMATE</span>
          <h3>{service.processing}</h3>
          <div className="sidebar-divider" />
          <ShieldCheck size={21} color="#c3f45b" />
          <p>Requirements, availability and charges will be confirmed before work begins.</p>

        </aside>
      </section>

      <footer className="detail-footer" id="contact">
        <div><h2>Need assistance?</h2><p>Speak with Ashu Cyber about this service.</p></div>
        <Link href="/#contact" className="button-primary">Contact us <MessageCircle size={17} /></Link>
      </footer>
    </main>
  );
}
