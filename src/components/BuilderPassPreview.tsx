import { forwardRef, useEffect, useRef } from "react";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  renderBuilderPass,
  type BuilderPassData,
} from "../utils/canvasRenderer";

interface BuilderPassPreviewProps {
  data: BuilderPassData;
  className?: string;
}

const BuilderPassPreview = forwardRef<HTMLCanvasElement, BuilderPassPreviewProps>(
  ({ data, className }, ref) => {
    const internalRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
      const canvas = internalRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      let cancelled = false;
      renderBuilderPass(ctx, data).then(() => {
        if (cancelled) return;
      });
      return () => {
        cancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
      data.name,
      data.role,
      data.builderTitle,
      data.passId,
      data.photo,
      data.transform.zoom,
      data.transform.panX,
      data.transform.panY,
    ]);

    return (
      <div
        className={`hh-reveal-scale mx-auto w-full max-w-[420px] overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)] ${className ?? ""}`}
      >
        <canvas
          ref={(node) => {
            internalRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="block h-auto w-full"
          aria-label="HH Goa 2026 Builder Pass preview"
        />
      </div>
    );
  },
);

BuilderPassPreview.displayName = "BuilderPassPreview";

export default BuilderPassPreview;
