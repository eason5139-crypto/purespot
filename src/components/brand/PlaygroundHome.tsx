"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Backpack,
  CalendarDays,
  Compass,
  Gamepad2,
  Gift,
  Heart,
  ScanSearch,
  Shirt,
  Users,
} from "lucide-react";
import ScrollVelocity from "@/components/reactbits/ScrollVelocity";
import StickerPeel from "@/components/reactbits/StickerPeel";
import { ActivityCarousel } from "./ActivityCarousel";
import { ProductStudio } from "@/components/shop/ProductStudio";
import { Reveal } from "@/components/experience/ExperienceMotion";
import { useSiteContentPreview } from "@/lib/useSiteContentPreview";
import { useExperienceMotion } from "@/lib/experienceMotion";
import { COMPANION_EVENT, WARDROBE_EVENT, reactWithP } from "@/lib/playground";
import type { SiteContent } from "@/lib/siteContent";
import { useUiStore } from "@/store/useUiStore";

const species = [
  { type: "CAT", name: "貓咪", position: "0% 0%", number: "01" },
  { type: "DOG", name: "狗狗", position: "100% 0%", number: "02" },
  { type: "HAMSTER", name: "倉鼠", position: "0% 100%", number: "03" },
  { type: "RABBIT", name: "兔兔", position: "100% 100%", number: "04" },
];
export function PlaygroundHome({ content }: { content: SiteContent }) {
  const openCalculator = useUiStore((s) => s.openCalculator);
  const view = useSiteContentPreview(content),
    reduced = useExperienceMotion(),
    scene = useRef<HTMLElement>(null);
  const [pHappy, setPHappy] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const happy = () => {
      setPHappy(true);
      clearTimeout(timer);
      timer = setTimeout(() => setPHappy(false), 1600);
    };
    window.addEventListener(COMPANION_EVENT, happy);
    return () => {
      window.removeEventListener(COMPANION_EVENT, happy);
      clearTimeout(timer);
    };
  }, []);
  const { scrollYProgress } = useScroll({
    target: scene,
    offset: ["start end", "end start"],
  });
  const photoY = useTransform(
    scrollYProgress,
    [0, 1],
    reduced ? [0, 0] : [55, -55],
  );
  return (
    <main id="main-content" className="playground-home">
      <h1 className="sr-only">PURESPOT 毛孩生活選物</h1>
      <section
        id="home-activities"
        className="play-campaign"
        aria-label="本期活動"
      >
        <ActivityCarousel
          promotions={view.promotions}
          autoplay={view.promotionAutoplay}
          intervalSeconds={view.promotionIntervalSeconds}
        />
      </section>
      <div className="play-marquee" aria-label="好好吃飯，好好玩，好好在一起">
        {reduced ? (
          <p>好好吃飯 · 好好玩 · 好好在一起</p>
        ) : (
          <ScrollVelocity
            texts={["好好吃飯　好好玩　好好在一起"]}
            velocity={28}
            fontSize="clamp(26px,4vw,62px)"
            fontWeight={900}
            gap={48}
            numCopies={4}
            separator={
              <span className="marquee-paw" aria-hidden="true">
                ✳
              </span>
            }
            pauseOnHover
            draggable
            skewWithVelocity={1.8}
          />
        )}
      </div>
      <section id="home-hero" className="play-species page-shell">
        <div className="play-section-heading">
          <div>
            <h2>
              {view.heroTitle}
              <br />
              <em>{view.heroAccent}</em>
            </h2>
            <p className="play-hero-description">{view.heroDescription}</p>
          </div>
          <Link href="/shop">
            {view.heroPrimaryLabel}
            <ArrowUpRight size={20} />
          </Link>
        </div>
        <div className="play-species-grid">
          {species.map((s, i) => (
            <Reveal key={s.type} delay={i * 0.06}>
              <Link
                href={`/shop?species=${s.type}`}
                className={`play-pet-card pet-${s.type.toLowerCase()}`}
              >
                <span className="play-pet-number">{s.number}</span>
                <span
                  className="play-pet-photo"
                  style={{ backgroundPosition: s.position }}
                />
                <span className="play-pet-label">
                  <strong>{s.name}</strong>
                  <ArrowUpRight size={28} />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <div className="page-shell">
        <ProductStudio />
      </div>
      <section id="our-approach" className="play-promises page-shell">
        <div>
          <h2>{view.benefitsTitle}</h2>
          <p>{view.benefitsDescription}</p>
        </div>
        <div className="play-promise-list">
          {[
            [view.benefit1Title, view.benefit1Text],
            [view.benefit2Title, view.benefit2Text],
            [view.benefit3Title, view.benefit3Text],
            [view.benefit4Title, view.benefit4Text],
          ].map(([title, text], i) => (
            <details key={i} open>
              <summary>
                <span>0{i + 1}</span>
                {title}
                <ArrowDown size={17} />
              </summary>
              <p>{text}</p>
            </details>
          ))}
        </div>
      </section>
      <section id="home-exploration" ref={scene} className="play-exploration">
        <div className="page-shell exploration-layout">
          <div className="exploration-title">
            <span className="play-stamp">
              <Compass size={25} />
              從牠出發
            </span>
            <h2>
              不用自己
              <br />
              猜來猜去。
            </h2>
            <p>
              不確定怎麼挑？從毛孩的條件開始。
              <br />
              要出門，就把需要的排在一起。
            </p>
            <svg
              className="play-doodle-arrow"
              viewBox="0 0 150 70"
              aria-hidden="true"
            >
              <path
                d="M5 18C80-15 124 20 90 42S23 20 142 54M124 39l20 15-24 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <motion.div className="exploration-photo" style={{ y: photoY }}>
            <Image
              src={view.heroImage}
              alt={view.heroImageAlt}
              fill
              sizes="(max-width:800px) 100vw,600px"
              className="object-cover"
            />
            <span className="photo-tape" aria-hidden="true" />
          </motion.div>
          <div className="exploration-links">
            {[
              {
                href: "/care/compass",
                name: "選物羅盤",
                text: "說說牠，我們一起挑。",
                icon: Compass,
              },
              {
                href: "/care/ingredients",
                name: "成分放大鏡",
                text: "兩款攤開，看清楚差在哪。",
                icon: ScanSearch,
              },
              {
                href: "/care/packing",
                name: "旅前打包桌",
                text: "這次出門，一件也不漏。",
                icon: Backpack,
              },
            ].map((t, i) => (
              <Link href={t.href} key={t.href}>
                <span className="exploration-no">0{i + 1}</span>
                <t.icon size={25} />
                <span>
                  <strong>{t.name}</strong>
                  <small>{t.text}</small>
                </span>
                <ArrowUpRight size={24} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section id="family-story" className="play-family-strip page-shell">
        <div>
          <Users size={32} />
          <h2>{view.familyTitle}</h2>
          <p>{view.familyDescription}</p>
        </div>
        <div className="family-strip-actions">
          <Link href="/account?tab=family" className="play-button secondary">
            和家人一起挑
            <ArrowUpRight size={18} />
          </Link>
          <button type="button" onClick={() => openCalculator("__general__")}>
            {view.heroSecondaryLabel}
            <ArrowUpRight size={15} />
          </button>
        </div>
      </section>
      <section className="play-members page-shell">
        <div className="play-member-copy">
          <span className="play-ticket-label">給認真照顧的你</span>
          <h2>
            有空來玩，
            <br />
            有禮物帶走。
          </h2>
          <p>
            簽到、完成任務，點數存起來。
            <br />
            喜歡的商品和優惠，都有兌換的地方。
          </p>
          <Link href="/account?tab=tasks" className="play-button">
            看看今日任務
            <ArrowRight size={18} />
          </Link>
          <div className="play-member-shortcuts">
            <Link href="/rewards">
              <Gift size={18} />
              點數商店
            </Link>
            <Link href="/account?tab=games">
              <Gamepad2 size={18} />
              毛孩遊戲室
            </Link>
          </div>
        </div>
        <div className="play-p-sticker">
          <div className="p-sticker-caption">
            <Heart size={16} />
            小P也在等你
          </div>
          <Image
            src="/images/experience/xiaop-companion.webp"
            alt="小P陪你累積日常的小快樂"
            width={320}
            height={320}
            className={`play-p-portrait ${pHappy ? "is-happy" : ""}`}
          />
          <div className="play-brand-sticker">
            {reduced ? <Image src="/images/playground/p-ticket.svg" alt="" width={108} height={108} className="static-brand-sticker"/> : <StickerPeel
              imageSrc="/images/playground/p-ticket.svg"
              width={108}
              rotate={12}
              finish="matte"
              peelBackHoverPct={12}
              peelBackActivePct={25}
              draggable={!reduced}
              intro={!reduced}
              shadowIntensity={0.25}
              initialPosition="center"
            />}
          </div>
          <button
            type="button"
            className="play-button secondary"
            onClick={() => window.dispatchEvent(new Event(WARDROBE_EVENT))}
          >
            <Shirt size={17} />
            打開小P的更衣間
          </button>
          <button
            type="button"
            className="play-p-pet"
            onClick={() => reactWithP("pet")}
          >
            摸摸小P
            <Heart size={16} />
          </button>
        </div>
      </section>
      <section id="community-story" className="play-neighborhood">
        <div className="page-shell neighborhood-layout">
          <div className="neighborhood-image">
            <Image
              src={view.communityImage}
              alt="毛孩生活圈日常分享"
              fill
              sizes="(max-width:760px) 100vw,650px"
              className="object-cover"
            />
            <span className="play-photo-caption">今天的牠，也值得被記住。</span>
          </div>
          <div>
            <span className="play-stamp">
              <Users size={23} />
              毛孩生活圈
            </span>
            <h2>{view.communityTitle}</h2>
            <p>{view.communityDescription}</p>
            <Link href="/community" className="play-button">
              去生活圈走走
              <ArrowUpRight size={18} />
            </Link>
            <div className="play-socials">
              <Link href="/community/connect?platform=instagram">
                Instagram
                <ArrowUpRight size={14} />
              </Link>
              <Link href="/community/connect?platform=line">
                LINE
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section id="final-invitation" className="play-refill page-shell">
        <CalendarDays size={40} />
        <div>
          <h2>{view.finalTitle}</h2>
          <p>{view.finalDescription}</p>
        </div>
        <Link href="/autoship" className="play-button secondary">
          安排定期配送
          <ArrowRight size={18} />
        </Link>
        <Link
          href="#home-activities"
          className="back-to-stage"
          aria-label="回到首頁活動"
        >
          <ArrowDown size={18} />
        </Link>
      </section>
    </main>
  );
}
