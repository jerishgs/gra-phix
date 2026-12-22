import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-5 py-32 md:px-8">
      <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-accent">404</p>
      <h1 className="font-display text-4xl font-bold md:text-6xl">This page could not be found.</h1>
      <p className="text-lg text-muted">The link may be out of date, or the page may have moved.</p>
      <Link href="/" className="rounded-full bg-ink px-6 py-3 font-semibold text-white">Back to home</Link>
    </section>
  );
}
