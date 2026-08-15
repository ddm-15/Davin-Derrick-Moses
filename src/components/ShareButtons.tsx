const SHARE_TEXT =
  "Just got my HH Goa 2026 Builder Pass 🌴⚡\nBuilding, shipping and meeting builders in Goa.\n#FrameInGoa";

interface ShareButtonsProps {
  downloadUrl: string;
}

export default function ShareButtons({ downloadUrl }: ShareButtonsProps) {
  function handleShareToX() {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <a
          href={downloadUrl}
          download="HH-Goa-2026-Builder-Pass.png"
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-hh-yellow-400 px-6 py-3.5 font-mono text-xs font-bold tracking-[0.12em] text-hh-green-950 uppercase shadow-[0_10px_24px_-8px_rgba(255,201,60,0.5)] transition-transform active:scale-95 hover:-translate-y-0.5"
        >
          ⬇ Download Pass
        </a>
        <button
          onClick={handleShareToX}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-hh-pink-500 px-6 py-3.5 font-mono text-xs font-bold tracking-[0.12em] text-white uppercase shadow-[0_10px_24px_-8px_rgba(255,61,129,0.5)] transition-transform active:scale-95 hover:-translate-y-0.5"
        >
          𝕏 Share to X
        </button>
      </div>
      <p className="text-center font-mono text-[10px] leading-relaxed text-hh-cream-200/50">
        X doesn't let websites attach images directly — download your pass first, then attach it
        to the tweet before posting.
      </p>
    </div>
  );
}
