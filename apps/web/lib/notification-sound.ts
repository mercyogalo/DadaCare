let context: AudioContext | null = null;

function audio() {
  if (typeof window === "undefined") return null;
  context = context ?? new AudioContext();
  return context;
}

export async function unlockNotificationSound() {
  const ctx = audio();
  if (!ctx) return;
  if (ctx.state === "suspended") await ctx.resume();
}

export function playNotificationSound() {
  const ctx = audio();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(880, now);
  oscillator.frequency.setValueAtTime(1174, now + 0.12);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.4);
}
