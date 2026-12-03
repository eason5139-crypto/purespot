"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { setReducedExperienceMotion, useExperienceMotion } from "@/lib/experienceMotion";

export function MotionToggle() {
  const reduced = useExperienceMotion();
  return <button type="button" className="motion-preference" aria-pressed={!reduced}
    onClick={() => setReducedExperienceMotion(!reduced)}>
    {reduced ? <Play size={15} /> : <Pause size={15} />}{reduced ? "減少動態" : "動態開啟"}
  </button>;
}

/** Scroll Expand / Animated Content composition adapted to our existing Motion runtime.
 * The page keeps native scrolling and server-visible text. */
export function ScrollScene({ children, className = "", depth = 35 }: { children: ReactNode; className?: string; depth?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useExperienceMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [depth, -depth]);
  const scale = useTransform(scrollYProgress, [0, .4, 1], [.97, 1, 1]);
  return <motion.div ref={ref} className={`experience-scene ${className}`} style={reduced ? undefined : { y, scale }}>{children}</motion.div>;
}

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduced = useExperienceMotion();
  return <motion.div className={className} initial={reduced ? false : { y: 22 }}
    whileInView={{ y: 0 }} viewport={{ once: true, amount: .1 }}
    transition={{ duration: reduced ? 0 : .55, delay }}>{children}</motion.div>;
}

export function TiltSurface({ children, className = "", strength = 5, style }: { children: ReactNode; className?: string; strength?: number; style?: CSSProperties }) {
  const reduced = useExperienceMotion();
  const ref = useRef<HTMLDivElement>(null);
  return <div ref={ref} className={`experience-tilt ${className}`} style={style}
    onPointerMove={event => {
      if (reduced || event.pointerType !== "mouse") return;
      const box = event.currentTarget.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      event.currentTarget.style.setProperty("--tilt-x", `${(.5 - y) * strength}deg`);
      event.currentTarget.style.setProperty("--tilt-y", `${(x - .5) * strength}deg`);
      event.currentTarget.style.setProperty("--glare-x", `${x * 100}%`);
      event.currentTarget.style.setProperty("--glare-y", `${y * 100}%`);
    }} onPointerLeave={() => {
      ref.current?.style.setProperty("--tilt-x", "0deg");
      ref.current?.style.setProperty("--tilt-y", "0deg");
    }}>{children}</div>;
}
