import { useEffect, useRef, useState } from "react";
import Hero from "./components/Hero";
import UploadZone from "./components/UploadZone";
import PhotoEditor from "./components/PhotoEditor";
import UserDetailsForm from "./components/UserDetailsForm";
import BuilderPassPreview from "./components/BuilderPassPreview";
import GenerateButton from "./components/GenerateButton";
import ResultScreen from "./components/ResultScreen";
import { generatePassId } from "./utils/idGenerator";
import { generateBuilderTitle } from "./utils/builderTitleGenerator";
import {
  DEFAULT_TRANSFORM,
  loadImageFromFile,
  prepareWorkingImage,
  validateImageFile,
  type PhotoSource,
  type PhotoTransform,
} from "./utils/imageUtils";
import { canvasToPngBlob, renderBuilderPass, type BuilderPassData } from "./utils/canvasRenderer";

type Step = "welcome" | "upload" | "details" | "result";

export default function App() {
  const [step, setStep] = useState<Step>("welcome");

  const [photoSource, setPhotoSource] = useState<PhotoSource | null>(null);
  const [transform, setTransform] = useState<PhotoTransform>(DEFAULT_TRANSFORM);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [titleSalt, setTitleSalt] = useState(0);
  const [builderTitle, setBuilderTitle] = useState(() => generateBuilderTitle(""));
  const [passId] = useState(() => generatePassId());

  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setBuilderTitle(generateBuilderTitle(role, titleSalt));
  }, [role, titleSalt]);

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  async function handleFileSelected(file: File) {
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setUploadError(validation.error ?? "Please upload a JPG, PNG, or supported HEIC image.");
      return;
    }
    try {
      const img = await loadImageFromFile(file);
      const source = prepareWorkingImage(img);
      setPhotoSource(source);
      setTransform(DEFAULT_TRANSFORM);
      setUploadError(null);
      setStep("details");
    } catch {
      setUploadError("Please upload a JPG, PNG, or supported HEIC image.");
    }
  }

  const passData: BuilderPassData = {
    name,
    role,
    builderTitle,
    passId,
    photo: photoSource,
    transform,
  };

  async function handleGenerate() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsGenerating(true);
    setGenError(null);
    try {
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no-context");
      await Promise.all([
        renderBuilderPass(ctx, passData),
        new Promise((resolve) => setTimeout(resolve, 550)),
      ]);
      const blob = await canvasToPngBlob(canvas);
      const url = URL.createObjectURL(blob);
      setResultUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setStep("result");
    } catch {
      setGenError("We couldn't create your pass. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  function handleCreateAnother() {
    setPhotoSource(null);
    setTransform(DEFAULT_TRANSFORM);
    setName("");
    setRole("");
    setTitleSalt(0);
    setGenError(null);
    setUploadError(null);
    setStep("welcome");
  }

  if (step === "welcome") {
    return <Hero onStart={() => setStep("upload")} />;
  }

  if (step === "upload") {
    return (
      <UploadZone
        onFileSelected={handleFileSelected}
        error={uploadError}
        onBack={() => setStep("welcome")}
      />
    );
  }

  if (step === "result" && resultUrl) {
    return <ResultScreen imageUrl={resultUrl} onCreateAnother={handleCreateAnother} />;
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col gap-6 px-5 py-8 pb-28 sm:pb-10">
      <button
        onClick={() => setStep("upload")}
        className="w-fit font-mono text-xs tracking-widest text-hh-cream-200/60 uppercase transition-colors hover:text-hh-yellow-300"
      >
        ← Back
      </button>

      <BuilderPassPreview ref={canvasRef} data={passData} />

      <div className="flex flex-col gap-4 rounded-2xl border border-hh-cream-100/10 bg-hh-green-900/30 p-4">
        <UserDetailsForm
          name={name}
          role={role}
          builderTitle={builderTitle}
          onNameChange={setName}
          onRoleChange={setRole}
          onShuffleTitle={() => setTitleSalt((s) => s + 1)}
        />
        <PhotoEditor
          transform={transform}
          onChange={setTransform}
          onChangePhoto={() => setStep("upload")}
        />
      </div>

      {genError && (
        <p className="rounded-xl border border-hh-pink-500/40 bg-hh-pink-500/10 px-4 py-3 text-center font-mono text-xs text-hh-pink-500">
          {genError}
        </p>
      )}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-hh-cream-100/10 bg-hh-green-950/95 p-4 backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <div className="mx-auto max-w-md">
          <GenerateButton onGenerate={handleGenerate} isGenerating={isGenerating} disabled={!name.trim()} />
        </div>
      </div>
    </div>
  );
}
