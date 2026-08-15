import ShareButtons from "./ShareButtons";

interface ResultScreenProps {
  imageUrl: string;
  onCreateAnother: () => void;
}

export default function ResultScreen({ imageUrl, onCreateAnother }: ResultScreenProps) {
  return (
    <div className="hh-fade-up mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center px-6 py-14 text-center">
      <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-hh-yellow-400/40 bg-hh-green-900/60 px-4 py-1.5 font-mono text-[11px] tracking-[0.2em] text-hh-yellow-300 uppercase">
        ✓ Pass Ready
      </span>
      <h2 className="font-display text-2xl font-black text-hh-cream-100 sm:text-3xl">
        Your HH Goa 2026 Builder Pass is ready.
      </h2>

      <div className="hh-reveal-scale mt-7 w-full max-w-[420px] overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)]">
        <img src={imageUrl} alt="Your HH Goa 2026 Builder Pass" className="block h-auto w-full" />
      </div>

      <div className="mt-7 w-full">
        <ShareButtons downloadUrl={imageUrl} />
      </div>

      <button
        onClick={onCreateAnother}
        className="mt-6 font-mono text-xs tracking-[0.15em] text-hh-cream-200/60 uppercase transition-colors hover:text-hh-cream-100"
      >
        ↺ Create Another
      </button>
    </div>
  );
}
