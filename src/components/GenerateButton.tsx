interface GenerateButtonProps {
  onGenerate: () => void;
  isGenerating: boolean;
  disabled?: boolean;
}

export default function GenerateButton({ onGenerate, isGenerating, disabled }: GenerateButtonProps) {
  return (
    <button
      onClick={onGenerate}
      disabled={disabled || isGenerating}
      className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-hh-yellow-400 px-8 py-4 font-mono text-sm font-bold tracking-[0.12em] text-hh-green-950 uppercase shadow-[0_10px_30px_-8px_rgba(255,201,60,0.55)] transition-all active:scale-95 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
    >
      {isGenerating ? (
        <span className="hh-shimmer bg-[linear-gradient(90deg,#0b3324_25%,#123f2c_50%,#0b3324_75%)] bg-clip-text text-transparent">
          Building your pass...
        </span>
      ) : (
        <>
          Generate My Pass
          <span aria-hidden>⚡</span>
        </>
      )}
    </button>
  );
}
