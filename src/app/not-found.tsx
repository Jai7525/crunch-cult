import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[75svh] items-center justify-center bg-char px-4 py-20 text-center">
      <div className="mx-auto max-w-lg rounded-2xl border-2 border-cream/20 bg-ash p-8 shadow-[6px_6px_0_#FF6A1A] sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.26em] text-gold">
          CRUNCH CULT
        </p>
        <h1 className="mt-3 font-display text-4xl uppercase tracking-tight text-cream sm:text-5xl">
          404 — This page got eaten.
        </h1>
        <p className="mt-3 text-sm text-cream/80">
          Nothing left on this plate. Head back to the takeaway menu.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-crunch px-6 py-3 font-display text-base uppercase tracking-wide text-char transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Back to the crunch
        </Link>
      </div>
    </main>
  );
}
