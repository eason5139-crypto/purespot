"use client";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  Coins,
  Heart,
  LockKeyhole,
  Shirt,
  Sparkles,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  COMPANION_ITEMS,
  defaultCompanion,
  canWear,
  type CompanionSnapshot,
} from "@/lib/companion";
import { COMPANION_EVENT, WARDROBE_EVENT, reactWithP } from "@/lib/playground";
import { useAuthStore } from "@/store/useAuthStore";
import { useUiStore } from "@/store/useUiStore";
const guest = (): CompanionSnapshot => ({
  ...defaultCompanion(),
  points: 0,
  progress: { checkins: 0, tasks: 0 },
  unlocked: ["plain", "sit"],
});
export function CompanionAccessory({ id }: { id: string }) {
  return (
    <span aria-hidden="true" className={`p-accessory p-accessory-${id}`}>
      {id === "star"
        ? "★"
        : id === "leaf"
          ? "❧"
          : id === "explorer"
            ? ""
            : id === "ribbon"
              ? "🎀"
              : ""}
    </span>
  );
}
export function CompanionWardrobe() {
  const user = useAuthStore((s) => s.user),
    login = useUiStore((s) => s.setAuthOpen);
  const [open, setOpen] = useState(false),
    [data, setData] = useState<CompanionSnapshot>(guest),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  const [reacting, setReacting] = useState(false);
  const reactTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const move = () => {
      setReacting(true);
      if (reactTimer.current) clearTimeout(reactTimer.current);
      reactTimer.current = setTimeout(() => setReacting(false), 1600);
    };
    window.addEventListener(COMPANION_EVENT, move);
    return () => {
      window.removeEventListener(COMPANION_EVENT, move);
      if (reactTimer.current) clearTimeout(reactTimer.current);
    };
  }, []);
  const [preview, setPreview] = useState<string | null>(null),
    [confirm, setConfirm] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!user) {
      setData(guest());
      return;
    }
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/account/companion", { cache: "no-store" }),
        v = await r.json();
      if (!r.ok) throw Error(v.error || "暫時讀不到收藏");
      if (useAuthStore.getState().user?.id !== user.id) return;
      setData(v);
      window.dispatchEvent(
        new CustomEvent("purespot:companion-equipped", { detail: v }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "請稍後再試");
    } finally {
      setLoading(false);
    }
  }, [user]);
  useEffect(() => {
    const show = () => {
      setOpen(true);
      setPreview(null);
      setConfirm(null);
    };
    window.addEventListener(WARDROBE_EVENT, show);
    return () => window.removeEventListener(WARDROBE_EVENT, show);
  }, []);
  useEffect(() => {
    setData(guest());
    void load();
  }, [load]);
  useEffect(() => {
    if (open) void load();
  }, [open, load]);
  async function choose(itemId: string, purchase: boolean) {
    if (!user) {
      setOpen(false);
      login(true);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/account/companion", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: purchase ? "purchase" : "equip",
            itemId,
            requestId: crypto.randomUUID(),
          }),
        }),
        v = await r.json();
      if (!r.ok) throw Error(v.error || "沒有完成，請重試");
      setData(v);
      setConfirm(null);
      window.dispatchEvent(
        new CustomEvent("purespot:companion-equipped", { detail: v }),
      );
      window.dispatchEvent(new Event("purespot:points-changed"));
      reactWithP("pet");
      toast.success(purchase ? "小P收到新收藏了" : "小P換好囉");
    } catch (e) {
      setError(e instanceof Error ? e.message : "請稍後再試");
    } finally {
      setBusy(false);
    }
  }
  const trying = COMPANION_ITEMS.find((i) => i.id === preview),
    accessory = trying?.kind === "accessory" ? trying.id : data.accessory,
    pose = trying?.kind === "pose" ? trying.id : data.pose;
  const payment = COMPANION_ITEMS.find((i) => i.id === confirm);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="companion-atelier">
        <DialogTitle>小P的更衣間</DialogTitle>
        <DialogDescription>
          日常解鎖基本款，點數換一點特別。配件只改變造型，不影響購物優惠。
        </DialogDescription>
        <div className="atelier-layout">
          <div className="atelier-preview">
            <span className="atelier-orbit" aria-hidden="true" />
            {reacting && (
              <span className="atelier-purr" role="status">
                呼嚕呼嚕 ♡
              </span>
            )}
            <div
              className={`atelier-pose pose-${pose} ${reacting ? "p-react-pet" : ""}`}
              style={{ "--look-x": "0deg" } as CSSProperties}
            >
              <Image
                src={
                  pose === "stretch"
                    ? "/images/experience/xiaop-stretch-v1.webp"
                    : "/images/experience/xiaop-companion.webp"
                }
                alt="小P的造型預覽"
                width={420}
                height={420}
              />
              {pose !== "stretch" && <CompanionAccessory id={accessory} />}
            </div>
            <button
              type="button"
              className="play-button secondary"
              onClick={() => reactWithP("pet")}
            >
              <Heart size={16} />
              摸摸小P
            </button>
            <p>
              {trying
                ? "正在試穿・" + trying.name
                : "現在穿著・" +
                  (COMPANION_ITEMS.find((i) => i.id === data.accessory)?.name ??
                    "原本的我")}
            </p>
          </div>
          <div className="atelier-collection">
            <div className="atelier-balance">
              <span>
                <Coins size={19} />
                {data.points} 點
              </span>
              <span>
                <Shirt size={17} />
                {new Set([...data.unlocked, ...data.owned]).size} /{" "}
                {COMPANION_ITEMS.length}
              </span>
            </div>
            {!user && (
              <button
                className="play-button"
                onClick={() => {
                  setOpen(false);
                  login(true);
                }}
              >
                登入，保存小P的收藏
              </button>
            )}
            {loading && <p role="status">打開收藏盒中…</p>}
            {error && (
              <p role="alert" className="atelier-error">
                {error}
                <button onClick={() => void load()}>重新讀取</button>
              </p>
            )}
            <div className="atelier-items">
              {COMPANION_ITEMS.map((item) => {
                const owned = canWear(item.id, data),
                  equipped =
                    item.kind === "pose"
                      ? data.pose === item.id
                      : data.accessory === item.id;
                return (
                  <article key={item.id} data-selected={preview === item.id}>
                    <button
                      className="atelier-item-preview"
                      type="button"
                      onClick={() => setPreview(item.id)}
                      aria-label={`試看${item.name}`}
                    >
                      <span>
                        {item.kind === "pose" ? (
                          <Heart size={22} />
                        ) : item.price ? (
                          <Sparkles size={22} />
                        ) : (
                          <Shirt size={22} />
                        )}
                      </span>
                      <strong>{item.name}</strong>
                      <small>{item.description}</small>
                    </button>
                    <button
                      type="button"
                      disabled={
                        busy || loading || equipped || (!owned && !item.price)
                      }
                      onClick={() => {
                        if (!user) {
                          setOpen(false);
                          login(true);
                        } else if (owned) void choose(item.id, false);
                        else setConfirm(item.id);
                      }}
                    >
                      {equipped ? (
                        <>
                          <Check size={13} />
                          穿著中
                        </>
                      ) : owned ? (
                        "換上"
                      ) : item.price ? (
                        <>
                          <Coins size={13} />
                          {item.price} 點兌換
                        </>
                      ) : (
                        <>
                          <LockKeyhole size={13} />
                          日常解鎖
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
            {payment && (
              <div className="atelier-confirm" role="alert">
                <strong>
                  用 {payment.price} 點換「{payment.name}」？
                </strong>
                <p>
                  兌換後永久收藏，不會重複扣點。剩餘{" "}
                  {Math.max(0, data.points - payment.price)} 點。
                </p>
                <div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirm(null)}
                  >
                    再想想
                  </button>
                  <button
                    className="play-button"
                    disabled={busy || data.points < payment.price}
                    onClick={() => void choose(payment.id, true)}
                  >
                    {data.points < payment.price
                      ? "點數不足"
                      : busy
                        ? "正在兌換…"
                        : "確認兌換"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
