"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";

const key = "purespot:motion-preference:v1";
const eventName = "purespot:motion-preference";
let sessionPreference: boolean | undefined;
function subscribe(listener: () => void) {
  window.addEventListener(eventName, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(eventName, listener);
    window.removeEventListener("storage", listener);
  };
}
function snapshot() {
  try { return localStorage.getItem(key) === "reduced"; } catch { return sessionPreference ?? false; }
}
export function useExperienceMotion() {
  const preference = useSyncExternalStore(subscribe, snapshot, () => false);
  const system = useReducedMotion();
  return Boolean(preference || system);
}
export function setReducedExperienceMotion(reduced: boolean) {
  sessionPreference = reduced;
  try { localStorage.setItem(key, reduced ? "reduced" : "full"); } catch { /* Session preference still updates. */ }
  document.documentElement.dataset.motion = reduced ? "reduced" : "full";
  window.dispatchEvent(new Event(eventName));
}
