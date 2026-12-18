"use client";

import { FormEvent, useState } from "react";
import { ArrowUpRight, CheckCircle2, LoaderCircle } from "lucide-react";

type Props = { serviceSlug: string; serviceTitle: string };

export default function ServiceRequestForm({ serviceSlug, serviceTitle }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = event.currentTarget;
    const body = new FormData(form);
    body.set("serviceSlug", serviceSlug);
    try {
      const response = await fetch("/api/service-requests", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn't submit your request.");
      setReference(result.referenceId);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (reference) return (
    <div className="apply-box" role="status">
      <CheckCircle2 size={28} color="#c3f45b" />
      <h3>Request received</h3><p>Your reference ID is:</p>
      <strong style={{ display: "block", fontSize: "1.15rem", margin: "12px 0" }}>{reference}</strong>
      <p>Keep this ID safe. Ashu Cyber will contact you to confirm the next steps. Payment has not been collected.</p>
      <button className="button-primary" type="button" onClick={() => setReference("")}>Submit another request</button>
    </div>
  );

  return (
    <form className="apply-box" onSubmit={submit}>
      <h3>Request this service</h3><p>Submit your details. No account required.</p>
      <label className="request-label">Full name<input className="request-input" name="customerName" required minLength={2} maxLength={100} autoComplete="name" /></label>
      <label className="request-label">Mobile number<input className="request-input" name="customerPhone" required inputMode="tel" pattern="[0-9+() -]{8,20}" maxLength={20} autoComplete="tel" /></label>
      <label className="request-label">Email (optional)<input className="request-input" name="customerEmail" type="email" maxLength={254} autoComplete="email" /></label>
      <label className="request-label">What do you need help with?<textarea className="request-input" name="customerMessage" rows={3} maxLength={1500} placeholder={"Tell us about your " + serviceTitle.toLowerCase() + " request..."} /></label>
      <label className="request-label">Supporting documents (optional)<span className="request-hint">PDF, JPG or PNG. Maximum 10 MB per file; up to 5 files.</span><input className="request-input" name="documents" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple /></label>
      <label className="request-label">Payment preference<select className="request-input" name="paymentPreference" defaultValue="pay_at_shop"><option value="pay_at_shop">Pay at the shop</option><option value="upi_at_shop">UPI at the shop</option><option value="online">Online payment (arranged after confirmation)</option></select></label>
      {error && <p role="alert" className="request-error">{error}</p>}
      <button className="button-primary" type="submit" disabled={busy}>{busy ? <><LoaderCircle size={17} /> Submitting...</> : <>Submit request <ArrowUpRight size={17} /></>}</button>
      <p className="request-hint">Do not upload Aadhaar OTPs, passwords or documents the shop hasn't requested.</p>
    </form>
  );
}
