"use client";

/** Adapted from React Bits Spring Check by David Haz.
 * MIT + Commons Clause; see THIRD_PARTY_NOTICES.md.
 * Uses the existing Framer Motion and Lucide icon family, with controlled state. */
import { useEffect, useRef, type ReactNode } from "react";
import { animate, useMotionValue, useMotionValueEvent } from "framer-motion";
import { Check } from "lucide-react";
import { useExperienceMotion } from "@/lib/experienceMotion";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const readings = (t: number) => ({
  fill: `scale(${Math.max(t, 0)})`,
  box: `scale(${1 + .35 * Math.max(0, t - 1)})`,
  tick: clamp01(t),
});
export function SpringCheck({ checked, onChange, children, disabled = false, className = "", label }: {
  checked: boolean; onChange: (checked: boolean) => void; children: ReactNode;
  disabled?: boolean; className?: string; label?: string;
}) {
  const reduced = useExperienceMotion();
  const value = useMotionValue(checked ? 1 : 0);
  const box = useRef<HTMLSpanElement>(null), fill = useRef<HTMLSpanElement>(null), tick = useRef<HTMLSpanElement>(null);
  useMotionValueEvent(value, "change", t => {
    const next = readings(t);
    if (box.current) box.current.style.transform = next.box;
    if (fill.current) fill.current.style.transform = next.fill;
    if (tick.current) tick.current.style.opacity = String(next.tick);
  });
  useEffect(() => {
    if (reduced) { value.set(checked ? 1 : 0); return; }
    const control = animate(value, checked ? 1 : 0, { type: "spring", visualDuration: .2, bounce: .2 });
    return () => control.stop();
  }, [checked, reduced, value]);
  return <button type="button" role="checkbox" aria-checked={checked} aria-label={label}
    disabled={disabled} onClick={() => onChange(!checked)} className={`spring-check ${className}`}>
    <span ref={box} className="spring-check-box" aria-hidden="true" style={{ transform: readings(checked ? 1 : 0).box }}>
      <span ref={fill} className="spring-check-fill" style={{ transform: checked ? "scale(1)" : "scale(0)" }} />
      <span ref={tick} className="spring-check-tick" style={{ opacity: checked ? 1 : 0 }}><Check size={14} strokeWidth={2.5} /></span>
    </span><span>{children}</span>
  </button>;
}
