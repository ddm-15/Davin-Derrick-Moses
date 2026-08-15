import { useRef, useState } from "react";
import type { DragEvent } from "react";

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  error: string | null;
  onBack: () => void;
}

export default function UploadZone({ onFileSelected, error, onBack }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
    e.target.value = "";
  }

  return (
    <div className="hh-fade-up mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-center px-6 py-16">
      <button
        onClick={onBack}
        className="mb-6 w-fit font-mono text-xs tracking-widest text-hh-cream-200/60 uppercase transition-colors hover:text-hh-yellow-300"
      >
        ← Back
      </button>

      <h2 className="font-display text-2xl font-black text-hh-cream-100 sm:text-3xl">
        Upload your photo
      </h2>
      <p className="mt-2 text-sm text-hh-cream-200/70">
        Portrait, landscape, or square — we'll help you frame it next.
      </p>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`mt-8 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed px-6 py-14 text-center transition-all ${
          isDragging
            ? "hh-pulse-ring scale-[1.01] border-hh-yellow-400 bg-hh-yellow-400/10"
            : "border-hh-yellow-400/40 bg-hh-green-900/40 hover:border-hh-yellow-400/70 hover:bg-hh-green-900/60"
        }`}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-hh-yellow-400/15 text-3xl">
          🌴
        </div>
        <p className="font-mono text-sm font-semibold text-hh-cream-100">
          Drag & drop, or tap to choose
        </p>
        <p className="font-mono text-xs text-hh-cream-200/50">JPG, PNG, HEIC · up to 20MB</p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/heic,image/heif,image/webp"
        className="hidden"
        onChange={handleInputChange}
      />

      <button
        onClick={() => cameraInputRef.current?.click()}
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-hh-cream-100/20 bg-transparent px-5 py-3 font-mono text-xs font-semibold tracking-widest text-hh-cream-100 uppercase transition-colors hover:border-hh-pink-500/60 hover:text-hh-pink-500"
      >
        📷 Take a Photo
      </button>
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={handleInputChange}
      />

      {error && (
        <p className="mt-5 rounded-xl border border-hh-pink-500/40 bg-hh-pink-500/10 px-4 py-3 text-center font-mono text-xs text-hh-pink-500">
          {error}
        </p>
      )}
    </div>
  );
}
