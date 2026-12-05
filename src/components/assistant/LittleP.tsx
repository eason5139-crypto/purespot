"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { animate, motion, useMotionValue } from "framer-motion";
import { usePathname } from "next/navigation";
import { Search, Pause, Play, Heart, Shirt } from "lucide-react";
import {
  COMPANION_EVENT,
  WARDROBE_EVENT,
  reactWithP,
  type CompanionReaction,
} from "@/lib/playground";
import { FLY_EVENT } from "@/lib/flyToCart";
import { CompanionAccessory } from "./CompanionWardrobe";
import type { CompanionSnapshot } from "@/lib/companion";
import type { PublicAssistantSettings } from "@/lib/assistant";
import { useAuthStore } from "@/store/useAuthStore";
import "./little-p.css";
import { useExperienceMotion } from "@/lib/experienceMotion";
const AssistantPanel = dynamic(() => import("./AssistantPanel"), {
  ssr: false,
  loading: () => <div className="little-p-loading">小P正在打開搜尋本…</div>,
});

export function LittleP({
  initialSettings,
}: {
  initialSettings: PublicAssistantSettings | null;
}) {
  const path = usePathname(),
    reduce = useExperienceMotion();
  const [settings, setSettings] = useState<PublicAssistantSettings | null>(
    initialSettings,
  );
  const userId = useAuthStore((s) => s.user?.id);
  const [reaction, setReaction] = useState<CompanionReaction | null>(null),
    [accessory, setAccessory] = useState("plain"),
    [pose, setPose] = useState("sit");
  const [look, setLook] = useState(0);
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [open, setOpen] = useState(false),
    [paused, setPaused] = useState(false),
    [walking, setWalking] = useState(false),
    [direction, setDirection] = useState(1);
  const [hovered, setHovered] = useState(false),
    [focused, setFocused] = useState(false);
  const [position, setPosition] = useState({ left: 12, top: 100 });
  const rail = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    popup = useRef<HTMLDivElement>(null);
  const x = useMotionValue(180);
  const [railWidth, setRailWidth] = useState(0);
  const home = path === "/";
  useEffect(() => {
    const react = (kind: CompanionReaction) => {
      if (reactionTimer.current) clearTimeout(reactionTimer.current);
      setReaction(kind);
      reactionTimer.current = setTimeout(() => setReaction(null), 2200);
    };
    const event = (e: Event) => react((e as CustomEvent).detail?.kind ?? "pet");
    const cart = () => react("cart");
    const outfit = (e: Event) => {
      const data = (e as CustomEvent<CompanionSnapshot>).detail;
      setAccessory(data.accessory);
      setPose(data.pose);
    };
    window.addEventListener(COMPANION_EVENT, event);
    window.addEventListener(FLY_EVENT, cart);
    window.addEventListener("purespot:companion-equipped", outfit);
    const timer = window.setInterval(() => {
      if (!document.hidden && !open && !hovered) react("stretch");
    }, 43000);
    return () => {
      window.removeEventListener(COMPANION_EVENT, event);
      window.removeEventListener(FLY_EVENT, cart);
      window.removeEventListener("purespot:companion-equipped", outfit);
      clearInterval(timer);
      if (reactionTimer.current) clearTimeout(reactionTimer.current);
    };
  }, [open, hovered]);
  useEffect(() => {
    setAccessory("plain");
    setPose("sit");
  }, [userId]);
  const loadSettings = useCallback(async () => {
    try {
      const r = await fetch("/api/assistant", { cache: "no-store" });
      if (r.ok) setSettings(await r.json());
    } catch {
      /* The rest of the site stays available. */
    }
  }, []);
  useEffect(() => {
    void loadSettings();
    const refresh = () => {
      if (!document.hidden) void loadSettings();
    };
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [loadSettings]);
  useEffect(() => {
    setOpen(false);
  }, [path]);
  useEffect(() => {
    if (!settings?.enabled || !rail.current) return;
    const measure = () => setRailWidth(rail.current?.clientWidth ?? 0);
    const observer = new ResizeObserver(measure);
    observer.observe(rail.current);
    measure();
    return () => observer.disconnect();
  }, [settings?.enabled]);
  useEffect(() => {
    if (!settings?.enabled || !rail.current) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controls: ReturnType<typeof animate> | undefined;
    // Reserve the cat button plus space for the separate pause control.
    const width = () => Math.max(0, railWidth - 250);
    x.set(Math.max(0, Math.min(x.get(), width())));
    if (!home || reduce || !settings.roaming) x.set(Math.min(180, width()));
    async function roam() {
      if (
        !home ||
        open ||
        paused ||
        hovered ||
        focused ||
        reaction ||
        reduce ||
        !settings?.roaming
      ) {
        setWalking(false);
        return;
      }
      if (x.get() === 0) x.set(width() * 0.34);
      const wait = () =>
        new Promise<void>((resolve) => {
          timer = setTimeout(resolve, settings.walkPauseSeconds * 1000);
        });
      await wait();
      while (!cancelled) {
        if (document.hidden) {
          await wait();
          continue;
        }
        const minimum = Math.min(220, width() * 0.38);
        const end =
            minimum + (width() - minimum) * (0.05 + Math.random() * 0.9),
          distance = Math.abs(end - x.get());
        setDirection(end > x.get() ? 1 : -1);
        setWalking(true);
        controls = animate(x, end, {
          duration: Math.max(2.2, distance / 48),
          ease: "linear",
        });
        await controls;
        if (cancelled) break;
        setWalking(false);
        await wait();
      }
    }
    void roam();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      controls?.stop();
    };
  }, [
    home,
    open,
    paused,
    hovered,
    focused,
    reaction,
    reduce,
    settings?.enabled,
    settings?.roaming,
    settings?.walkPauseSeconds,
    x,
    railWidth,
  ]);
  const place = useCallback(() => {
    const rect = trigger.current?.getBoundingClientRect();
    if (!rect) return;
    const available = window.visualViewport?.height ?? window.innerHeight;
    setPosition({
      left: Math.max(
        12,
        Math.min(
          rect.left + 30,
          window.innerWidth - Math.min(426, window.innerWidth - 24) - 12,
        ),
      ),
      top: Math.max(8, Math.min(rect.bottom + 6, available - 260)),
    });
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!open) return;
    place();
    function outside(e: PointerEvent) {
      if (
        popup.current?.contains(e.target as Node) ||
        trigger.current?.contains(e.target as Node)
      )
        return;
      setOpen(false);
    }
    function keyboard(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("resize", place);
    window.visualViewport?.addEventListener("resize", place);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", keyboard);
    return () => {
      window.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("resize", place);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", keyboard);
    };
  }, [open, place, close]);
  if (!settings?.enabled || path.startsWith("/admin")) return null;
  return (
    <div className="little-p-rail" aria-label="小P站內搜尋">
      <div ref={rail} className="little-p-track page-shell">
        <span className="little-p-rail-note">
          <span className="little-p-dot" />
          商品、成分、功能，問問小P
        </span>
        <motion.button
          ref={trigger}
          type="button"
          style={{ x }}
          className="little-p-cat-button"
          aria-label="問問小P，開啟站內搜尋"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? "little-p-dialog" : undefined}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => {
            setHovered(false);
            setLook(0);
          }}
          onPointerMove={(event) => {
            if (reduce) return;
            const r = event.currentTarget.getBoundingClientRect();
            setLook(
              Math.max(
                -7,
                Math.min(7, (event.clientX - r.left - r.width / 2) / 9),
              ),
            );
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onClick={() => {
            setOpen((v) => !v);
            setWalking(false);
          }}
        >
          <span
            className={`p-character ${reaction ? "p-react-" + reaction : ""} ${!walking ? "p-pose-" + pose : ""}`}
            style={{ rotate: walking || reduce ? undefined : `${look}deg` }}
            aria-hidden="true"
          >
            <span
              className={`little-p-cat-art ${walking ? "is-walking" : reaction === "stretch" || pose === "stretch" ? "is-stretching" : "is-idle"}`}
              style={{
                transform: walking ? `scaleX(${direction})` : undefined,
              }}
            />
            {!walking && reaction !== "stretch" && pose !== "stretch" && (
              <CompanionAccessory id={accessory} />
            )}
            {reaction && (
              <span className="p-reaction-bubble">
                {reaction === "cart"
                  ? "幫你收好囉"
                  : reaction === "task"
                    ? "今天也很棒"
                    : reaction === "survey"
                      ? "謝謝你告訴我"
                      : reaction === "win"
                        ? "好運到！"
                        : reaction === "stretch"
                          ? "伸個懶腰～"
                          : "呼嚕呼嚕 ♡"}
              </span>
            )}
          </span>
          <span className="little-p-cat-caption">
            <Search size={12} />
            問問小P
          </span>
        </motion.button>
        <div className="p-rail-controls">
          <button
            type="button"
            onClick={() => reactWithP("pet")}
            aria-label="摸摸小P"
          >
            <Heart size={13} />
            <span>摸摸</span>
          </button>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(WARDROBE_EVENT))}
            aria-label="打開小P的更衣間"
          >
            <Shirt size={13} />
            <span>換裝</span>
          </button>
        </div>
        {home && settings.roaming && !reduce && (
          <button
            type="button"
            className="little-p-motion-toggle"
            aria-label={paused ? "讓小P繼續走動" : "讓小P休息一下"}
            onClick={() => setPaused((v) => !v)}
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
          </button>
        )}
      </div>
      {open &&
        createPortal(
          <div
            ref={popup}
            className="little-p-popover"
            style={{
              left: position.left,
              top: position.top,
              maxHeight: `calc(100dvh - ${position.top + 12}px)`,
            }}
          >
            <AssistantPanel
              key={userId ?? "guest"}
              settings={settings}
              onClose={close}
            />
          </div>,
          document.body,
        )}
    </div>
  );
}
