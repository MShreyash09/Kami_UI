import { useEffect, useState } from "react";
import { useVoiceCommands } from "../registry/voice-command";

const TOGGLE = "kage:voice-toggle";
/** Lets any button on the site toggle the dock's mic, so only one recogniser ever runs. */
export const toggleVoice = () => window.dispatchEvent(new Event(TOGGLE));

export function MicIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
    </svg>
  );
}

export interface Spell {
  slug: string;
  say?: string;
  phrases?: string[];
}

export function VoiceDock({ spells, onCast }: { spells: Spell[]; onCast: (slug: string) => void }) {
  const [panel, setPanel] = useState(false);
  const [heard, setHeard] = useState<string | null>(null);

  const voice = useVoiceCommands(
    spells.map((s) => ({
      phrases: s.phrases ?? [],
      action: () => {
        setHeard(s.say ?? s.slug);
        onCast(s.slug);
      },
    })),
  );

  const toggle = () => {
    setPanel(true);
    if (voice.supported) voice.toggle();
  };

  useEffect(() => {
    window.addEventListener(TOGGLE, toggle);
    return () => window.removeEventListener(TOGGLE, toggle);
  });

  useEffect(() => {
    if (!heard) return;
    const t = setTimeout(() => setHeard(null), 2500);
    return () => clearTimeout(t);
  }, [heard]);

  const open = panel || voice.listening;

  return (
    <div className="fixed bottom-5 right-5 z-[9000] flex flex-col items-end gap-3">
      {open && (
        <div role="dialog" aria-label="Voice commands" className="w-72 rounded-2xl border border-line bg-ink-2/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-mute">
              {voice.listening ? <span className="text-sakura">● Listening</span> : "詠唱 · Voice"}
            </p>
            <button onClick={() => { voice.stop(); setPanel(false); }} className="text-mute hover:text-paper" aria-label="Close voice panel">
              ✕
            </button>
          </div>

          <p aria-live="polite" className="mt-3 min-h-10 text-sm">
            {heard ? (
              <span className="font-semibold text-gold">⚡ {heard}!</span>
            ) : voice.error ? (
              <span className="text-sakura">{voice.error}</span>
            ) : !voice.supported ? (
              <span className="text-mute">This browser has no speech recognition. Try Chrome, Edge or Safari, or tap a spell below.</span>
            ) : voice.listening ? (
              <span className="italic text-paper/80">{voice.transcript || "Say a spell…"}</span>
            ) : (
              <span className="text-mute">Mic is off. Tap the button to start.</span>
            )}
          </p>

          <ul className="mt-3 space-y-1.5">
            {spells.map((s) => (
              <li key={s.slug}>
                <button
                  onClick={() => onCast(s.slug)}
                  className="w-full rounded-lg border border-line px-3 py-2 text-left font-mono text-xs text-paper/85 transition hover:border-sakura/50 hover:text-paper"
                >
                  “{s.say}”
                </button>
              </li>
            ))}
          </ul>
          {voice.supported && (
            <p className="mt-3 text-[11px] leading-snug text-mute/80">Your browser's speech service transcribes the audio. Nothing is stored here.</p>
          )}
        </div>
      )}

      <button
        onClick={toggle}
        aria-pressed={voice.listening}
        aria-label={voice.listening ? "Stop listening" : "Start voice commands"}
        className={`relative grid size-14 place-items-center rounded-full border transition active:scale-95 ${
          voice.listening
            ? "border-sakura bg-sakura text-white shadow-[0_0_40px_-4px_var(--color-sakura)]"
            : "border-line bg-ink-2 text-paper hover:border-sakura/60"
        }`}
      >
        {voice.listening && <span className="absolute inset-0 animate-ping rounded-full bg-sakura/40" />}
        <MicIcon className="relative size-6" />
      </button>
    </div>
  );
}
