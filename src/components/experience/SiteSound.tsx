"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import useSound from "use-sound";
import { Volume2, VolumeX } from "lucide-react";
import { COMPANION_EVENT } from "@/lib/playground";
import { FLY_EVENT } from "@/lib/flyToCart";
const sprite = {
  tap: [0, 90],
  tick: [140, 55],
  mix: [240, 780],
  drop: [1100, 240],
  open: [1400, 260],
  win: [1760, 880],
  scratch: [2740, 150],
  error: [3000, 220],
} satisfies Record<string, [number, number]>;
type Cue = keyof typeof sprite;
type Sound = {
  enabled: boolean;
  volume: number;
  toggle: () => void;
  setVolume: (v: number) => void;
  cue: (name: Cue) => void;
  silence: () => void;
};
const Context = createContext<Sound>({
  enabled: false,
  volume: 0.3,
  toggle: () => {},
  setVolume: () => {},
  cue: () => {},
  silence: () => {},
});
export const useSiteSound = () => useContext(Context);
export function SiteSoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false),
    [volume, setVolume] = useState(0.3);
  const [play, { stop }] = useSound("/audio/arcade-sprite-v2.wav", {
    sprite,
    volume,
    soundEnabled: enabled,
    interrupt: false,
  });
  const latest = useRef({ play, stop, enabled });
  latest.current = { play, stop, enabled };
  const scratchAt = useRef(0);
  useEffect(() => {
    try {
      setEnabled(localStorage.getItem("purespot-sound") === "on");
      const n = Number(localStorage.getItem("purespot-game-volume"));
      if (n >= 0.05 && n <= 0.65) setVolume(n);
    } catch {}
  }, []);
  const cue = useCallback((name: Cue) => {
    if (!latest.current.enabled || document.hidden) return;
    if (name === "scratch") {
      const now = performance.now();
      if (now - scratchAt.current < 115) return;
      scratchAt.current = now;
    }
    latest.current.play({ id: name });
  }, []);
  const silence = useCallback(() => latest.current.stop(), []);
  useEffect(() => {
    const quiet = () => {
      if (document.hidden) latest.current.stop();
    };
    const cart = () => cue("drop");
    const reaction = (e: Event) => {
      const k = (e as CustomEvent).detail?.kind;
      if (k === "pet" || k === "survey") cue(k === "survey" ? "win" : "open");
    };
    document.addEventListener("visibilitychange", quiet);
    window.addEventListener(FLY_EVENT, cart);
    window.addEventListener(COMPANION_EVENT, reaction);
    return () => {
      document.removeEventListener("visibilitychange", quiet);
      window.removeEventListener(FLY_EVENT, cart);
      window.removeEventListener(COMPANION_EVENT, reaction);
      latest.current.stop();
    };
  }, [cue]);
  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem("purespot-sound", next ? "on" : "off");
    } catch {}
    if (next) play({ id: "tap", forceSoundEnabled: true });
    else stop();
  };
  const changeVolume = (v: number) => {
    const n = Math.max(0.05, Math.min(0.65, v));
    setVolume(n);
    try {
      localStorage.setItem("purespot-game-volume", String(n));
    } catch {}
  };
  return (
    <Context.Provider
      value={{ enabled, volume, toggle, setVolume: changeVolume, cue, silence }}
    >
      {children}
    </Context.Provider>
  );
}
export function SiteSoundControl({ compact = false }: { compact?: boolean }) {
  const sound = useSiteSound();
  return (
    <div className={compact ? "game-audio" : "site-sound-control"}>
      <button
        type="button"
        onClick={sound.toggle}
        aria-pressed={sound.enabled}
        aria-label={sound.enabled ? "關閉全站音效" : "開啟全站音效"}
      >
        {sound.enabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
        <span>音效{sound.enabled ? "開" : "關"}</span>
      </button>
      {sound.enabled && (
        <input
          aria-label="全站音量"
          type="range"
          min=".05"
          max=".65"
          step=".05"
          value={sound.volume}
          onChange={(e) => sound.setVolume(Number(e.target.value))}
        />
      )}
    </div>
  );
}
