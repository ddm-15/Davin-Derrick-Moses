interface HeroProps {
  onStart: () => void;
}

export default function Hero({ onStart }: HeroProps) {
  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-hh-yellow-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-hh-pink-500/10 blur-3xl" />

      <div className="hh-fade-up relative z-10 flex flex-col items-center">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-hh-yellow-400/40 bg-hh-green-900/60 px-4 py-1.5 font-mono text-[11px] tracking-[0.25em] text-hh-yellow-300 uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-hh-yellow-400" />
          Hacker House · Goa 2026
        </span>

        <h1 className="max-w-xl font-display text-4xl leading-[1.05] font-black tracking-tight text-hh-cream-100 sm:text-5xl">
          Create your <span className="text-hh-yellow-400">HH Goa 2026</span> Builder Pass
        </h1>

        <p className="mt-5 max-w-md text-sm leading-relaxed text-hh-cream-200/80 sm:text-base">
          Upload your photo and generate your official HH Goa 2026 Builder Pass. Ready to
          download and share on X in seconds.
        </p>

        <button
          onClick={onStart}
          className="group relative mt-9 inline-flex items-center gap-2 rounded-full bg-hh-yellow-400 px-8 py-4 font-mono text-sm font-bold tracking-[0.1em] text-hh-green-950 uppercase shadow-[0_10px_30px_-8px_rgba(255,201,60,0.55)] transition-transform active:scale-95 hover:-translate-y-0.5"
        >
          Create My Pass
          <span aria-hidden className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </button>

        <p className="mt-6 max-w-xs font-mono text-[11px] leading-relaxed text-hh-cream-200/50">
          No login. No signup. Your photo is processed locally in your browser.
        </p>
      </div>

      <div className="hh-bob absolute bottom-8 hidden font-mono text-[11px] tracking-[0.2em] text-hh-cream-200/30 uppercase sm:block">
        Goa, India · 28–31 Oct 2026
      </div>
    </div>
  );
}
