import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="not-found">
      <span className="brand-mark">A.</span>
      <p className="eyebrow">404 / PAGE NOT FOUND</p>
      <h1>This page doesn&apos;t exist.</h1>
      <p>The service or page you&apos;re looking for may have moved.</p>
      <Link href="/" className="button-primary"><ArrowLeft size={17} /> Back to homepage</Link>
    </main>
  );
}
