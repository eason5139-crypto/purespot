"use client";
export type CompanionReaction =
  "pet" | "cart" | "task" | "survey" | "win" | "stretch";
export const COMPANION_EVENT = "purespot:companion";
export const WARDROBE_EVENT = "purespot:wardrobe";
export function reactWithP(kind: CompanionReaction) {
  if (typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent(COMPANION_EVENT, { detail: { kind } }),
    );
}
