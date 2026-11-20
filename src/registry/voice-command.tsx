"use client";

import { useEffect, useRef, useState } from "react";

export interface VoiceCommand {
  /** Phrases that trigger the action. Matching ignores case, spaces, accents and punctuation. */
  phrases: string[];
  action: () => void;
}

export interface UseVoiceCommandsOptions {
  /** BCP 47 language tag passed to the recogniser. */
  lang?: string;
}

// Minimal typing for the Web Speech API, which TypeScript's DOM lib does not ship.
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => Recognition;

const getRecognition = (): RecognitionCtor | undefined => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

/** "Mangekyō  Sharingan!" -> "mangekyosharingan". Recognisers often split or join words, so spaces are dropped. */
export const normalizePhrase = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9぀-ヿ一-龯]/g, "");

/** Returns the first command whose phrase appears anywhere in the transcript. */
export function matchCommand<T extends Pick<VoiceCommand, "phrases">>(transcript: string, commands: T[]) {
  const heard = normalizePhrase(transcript);
  return commands.find((c) => c.phrases.some((p) => heard.includes(normalizePhrase(p))));
}

/**
 * Listens continuously and fires a command's action when one of its phrases is heard.
 * Each spoken result fires at most once, so a phrase isn't repeated while the recogniser refines it.
 */
export function useVoiceCommands(commands: VoiceCommand[], { lang = "en-US" }: UseVoiceCommandsOptions = {}) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);

  const cmds = useRef(commands);
  cmds.current = commands;
  const rec = useRef<Recognition | null>(null);
  const wanted = useRef(false);
  const firedAt = useRef(-1);

  useEffect(() => setSupported(!!getRecognition()), []);

  const start = () => {
    const Ctor = getRecognition();
    if (!Ctor || rec.current) return;
    const r = new Ctor();
    r.lang = lang;
    r.continuous = true;
    r.interimResults = true; // react on partial results, so the effect starts as the word lands
    firedAt.current = -1;

    r.onresult = (e) => {
      const i = e.results.length - 1;
      const text = e.results[i][0].transcript;
      setTranscript(text);
      if (i === firedAt.current) return;
      const hit = matchCommand(text, cmds.current);
      if (hit) {
        firedAt.current = i;
        hit.action();
      }
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        wanted.current = false;
        setError("Microphone access was blocked.");
      } else if (e.error === "network") {
        wanted.current = false;
        setError("Speech recognition needs an internet connection.");
      }
      // "no-speech" and "aborted" are routine: onend restarts the session.
    };
    // Browsers end sessions after silence; keep listening until stop() is called.
    r.onend = () => {
      rec.current = null;
      if (wanted.current) start();
      else setListening(false);
    };

    wanted.current = true;
    rec.current = r;
    setError(null);
    r.start();
    setListening(true);
  };

  const stop = () => {
    wanted.current = false;
    rec.current?.stop();
  };

  useEffect(
    () => () => {
      wanted.current = false;
      rec.current?.abort();
    },
    [],
  );

  return { supported, listening, transcript, error, start, stop, toggle: () => (listening ? stop() : start()) };
}
