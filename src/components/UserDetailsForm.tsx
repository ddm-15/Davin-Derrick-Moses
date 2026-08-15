interface UserDetailsFormProps {
  name: string;
  role: string;
  builderTitle: string;
  onNameChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onShuffleTitle: () => void;
}

export default function UserDetailsForm({
  name,
  role,
  builderTitle,
  onNameChange,
  onRoleChange,
  onShuffleTitle,
}: UserDetailsFormProps) {
  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="font-mono text-[10px] tracking-[0.15em] text-hh-cream-200/60 uppercase">
          Name
        </span>
        <input
          type="text"
          value={name}
          maxLength={40}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Logesh Moorthy"
          className="rounded-xl border border-hh-cream-100/15 bg-hh-green-950/60 px-4 py-3 font-display text-lg font-bold text-hh-cream-100 placeholder:text-hh-cream-200/30 outline-none focus:border-hh-yellow-400"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="font-mono text-[10px] tracking-[0.15em] text-hh-cream-200/60 uppercase">
          Stack / Role
        </span>
        <input
          type="text"
          value={role}
          maxLength={40}
          onChange={(e) => onRoleChange(e.target.value)}
          placeholder="Full Stack Developer"
          className="rounded-xl border border-hh-cream-100/15 bg-hh-green-950/60 px-4 py-3 font-mono text-sm text-hh-cream-100 placeholder:text-hh-cream-200/30 outline-none focus:border-hh-yellow-400"
        />
      </label>

      <div className="flex items-center justify-between rounded-xl border border-hh-pink-500/30 bg-hh-pink-500/5 px-4 py-3">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10px] tracking-[0.15em] text-hh-cream-200/60 uppercase">
            Builder Title
          </span>
          <span className="font-rounded text-sm font-semibold text-hh-pink-500">{builderTitle}</span>
        </div>
        <button
          onClick={onShuffleTitle}
          aria-label="Shuffle builder title"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-hh-pink-500/40 text-base text-hh-pink-500 transition-transform hover:rotate-180 hover:bg-hh-pink-500/10"
        >
          🎲
        </button>
      </div>
    </div>
  );
}
