import type { PhotoTransform } from "../utils/imageUtils";
import { DEFAULT_TRANSFORM } from "../utils/imageUtils";

interface PhotoEditorProps {
  transform: PhotoTransform;
  onChange: (transform: PhotoTransform) => void;
  onChangePhoto: () => void;
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-mono text-[10px] tracking-[0.15em] text-hh-cream-200/60 uppercase">
        {label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="hh-range h-2 w-full cursor-pointer appearance-none rounded-full bg-hh-green-700 accent-hh-yellow-400"
      />
    </label>
  );
}

export default function PhotoEditor({ transform, onChange, onChangePhoto }: PhotoEditorProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-hh-cream-100/10 bg-hh-green-900/50 p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-semibold tracking-[0.15em] text-hh-cream-100 uppercase">
          Adjust Photo
        </span>
        <button
          onClick={onChangePhoto}
          className="font-mono text-[10px] tracking-widest text-hh-yellow-300 uppercase hover:text-hh-yellow-400"
        >
          Change Photo
        </button>
      </div>

      <SliderRow
        label="Zoom"
        value={transform.zoom}
        min={1}
        max={3}
        step={0.01}
        onChange={(zoom) => onChange({ ...transform, zoom })}
      />
      <SliderRow
        label="Horizontal Position"
        value={transform.panX}
        min={-1}
        max={1}
        step={0.01}
        onChange={(panX) => onChange({ ...transform, panX })}
      />
      <SliderRow
        label="Vertical Position"
        value={transform.panY}
        min={-1}
        max={1}
        step={0.01}
        onChange={(panY) => onChange({ ...transform, panY })}
      />

      <button
        onClick={() => onChange(DEFAULT_TRANSFORM)}
        className="mt-1 self-start font-mono text-[10px] tracking-widest text-hh-cream-200/60 uppercase hover:text-hh-pink-500"
      >
        ↺ Reset
      </button>
    </div>
  );
}
