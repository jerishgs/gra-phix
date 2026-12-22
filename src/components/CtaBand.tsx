import Link from 'next/link';

export default function CtaBand({ title = "Let's Work Together", text = 'Tell us what you are building and we will suggest how we can help.' }: { title?: string; text?: string }) {
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-5 py-20 md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight md:text-5xl">{title}</h2>
          <p className="mt-4 max-w-xl text-white/70">{text}</p>
        </div>
        <Link href="/contact" className="rounded-full bg-accent px-7 py-4 font-semibold transition-transform hover:-translate-y-0.5">
          Start a Project
        </Link>
      </div>
    </section>
  );
}
