"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PawPrint } from "lucide-react";
import { celebrate } from "@/lib/celebrate";
import {
  SiteSoundControl,
  useSiteSound,
} from "@/components/experience/SiteSound";
export function useArcadeFeedback() {
  const sound = useSiteSound(),
    [wins, setWins] = useState(0);
  return {
    enabled: sound.enabled,
    volume: sound.volume,
    wins,
    click: () => sound.cue("tap"),
    spin: () => sound.cue("mix"),
    win: () => {
      sound.silence();
      sound.cue("win");
      setWins((n) => n + 1);
      void celebrate();
    },
    stop: sound.silence,
    controls: <SiteSoundControl compact />,
  };
}
export function PawCompanion({ wins = 0 }: { wins?: number }) {
  const reduce = useReducedMotion();
  return (
    <div className="paw-companion" aria-hidden="true">
      <motion.div
        key={wins}
        animate={
          reduce
            ? {}
            : wins
              ? { y: [0, -12, 0, -5, 0], rotate: [0, 8, -5, 0] }
              : { y: [0, -5, 0] }
        }
        transition={
          wins
            ? { duration: 0.9 }
            : { duration: 3, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <PawPrint size={62} strokeWidth={1.25} />
      </motion.div>
      <span />
    </div>
  );
}
