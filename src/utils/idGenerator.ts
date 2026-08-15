const ID_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid ambiguity

export function generatePassId(): string {
  const bytes = new Uint32Array(4);
  crypto.getRandomValues(bytes);
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += ID_CHARS[bytes[i] % ID_CHARS.length];
  }
  return `HHGOA26-${suffix}`;
}
