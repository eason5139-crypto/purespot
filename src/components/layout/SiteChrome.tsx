"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, PawPrint, Sparkles } from "lucide-react";
import { Navbar } from "./Navbar";
import { OverlayHub } from "./OverlayHub";
import { FlyToCartLayer } from "./FlyToCartLayer";
import { LiveSupportWidget } from "@/components/support/LiveSupportWidget";
import type { SiteContent } from "@/lib/siteContent";
import type { PublicAssistantSettings } from "@/lib/assistant";
import { useSiteContentPreview } from "@/lib/useSiteContentPreview";
import { MotionToggle } from "@/components/experience/ExperienceMotion";
import { SiteSoundProvider, SiteSoundControl } from "@/components/experience/SiteSound";
import { CompanionWardrobe } from "@/components/assistant/CompanionWardrobe";

const FOOTER_CRAFT_LINKS = [
  { no: "01", href: "/shop#bento-builder", label: "自選配餐盒" },
  { no: "02", href: "/care/compass", label: "選物羅盤提案" },
  { no: "03", href: "/care/ingredients", label: "成分放大鏡" },
  { no: "04", href: "/community#id-card-studio", label: "毛孩數位收藏卡" },
  { no: "05", href: "/care/refill", label: "存糧週期預報" },
  { no: "06", href: "/care/missions", label: "探索集章手冊" },
] as const;

export function SiteChrome({
  children,
  content,
  assistant,
}: {
  children: React.ReactNode;
  content: SiteContent;
  assistant: PublicAssistantSettings | null;
}) {
  const path = usePathname();
  const displayContent = useSiteContentPreview(content);
  const isBackoffice = path.startsWith("/admin") || path === "/admin-login";

  if (isBackoffice) return <>{children}</>;

  return (
    <SiteSoundProvider><div className={`public-site experience-site playground-site route-${path.split("/")[1] || "home"}`}>
      <Navbar announcement={displayContent.announcement} assistant={assistant} />
      {children}
      <footer
        id="site-footer"
        className="border-t border-[#d8cbb9] bg-[#f3eadf] py-12 text-[#5e5246]"
      >
        <div className="page-shell">
          <div className="grid gap-8 border-b border-[#dfd2c2] pb-8 md:grid-cols-[1.2fr_1fr_1fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d6c6b2] bg-[#fffaf2] px-3.5 py-1 text-xs font-semibold text-[#935941]">
                <PawPrint size={13} />
                PURESPOT 毛孩日常選物
              </div>
              <p className="editorial-title mt-3 text-lg font-bold text-[#302b26]">
                {displayContent.footerTagline}
              </p>
              <p className="mt-2 text-xs leading-6 text-[#786b5e]">
                把認真照顧的心意，變成每天的選擇。
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#935941] uppercase">
                想找的功能，就在這裡。
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs font-medium">
                {FOOTER_CRAFT_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center gap-2 text-[#5a4e43] transition-colors hover:text-[#935941]"
                  >
                    <span className="font-mono text-[10px] font-bold text-[#a3876e] group-hover:text-[#935941]">
                      No.{item.no}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="craft-letterpress rounded-2xl p-4">
              <p className="flex items-center gap-1.5 text-sm font-semibold"><Sparkles size={16} />一起過喜歡的日常</p>
              <div className="footer-social"><Link href="/community/connect?platform=instagram">Instagram</Link><Link href="/community/connect?platform=line">LINE</Link></div>
              <MotionToggle />
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs leading-6 text-[#7c6f63]">
            <span className="flex items-center gap-1.5">
              <Heart size={13} className="text-[#c85a48]" fill="currentColor" />
              誠實選材・溫潤陪伴台灣毛孩家庭的每一日
            </span>
            <span>{displayContent.footerNotice}</span>
          </div>
        </div>
      </footer>
      <OverlayHub />
      <FlyToCartLayer />
      <LiveSupportWidget />
      <SiteSoundControl />
      <CompanionWardrobe />
    </div></SiteSoundProvider>
  );
}
