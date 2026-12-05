"use client";
import {
  SiteSoundControl,
  useSiteSound,
} from "@/components/experience/SiteSound";
export function useGameSound() {
  const { cue, silence } = useSiteSound();
  return { cue, silence, controls: <SiteSoundControl compact /> };
}
