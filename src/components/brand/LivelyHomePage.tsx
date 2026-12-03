"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Backpack, CalendarDays, Compass, Gift, HeartHandshake, Plus, ScanSearch, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { ActivityCarousel } from "./ActivityCarousel";
import { ProductDecisionDesk } from "@/components/shop/ProductDecisionDesk";
import { Reveal, ScrollScene, TiltSurface } from "@/components/experience/ExperienceMotion";
import { useSiteContentPreview } from "@/lib/useSiteContentPreview";
import type { SiteContent } from "@/lib/siteContent";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useActivePet } from "@/store/usePetContextStore";
import { useCartStore } from "@/store/useCartStore";
import { useUiStore } from "@/store/useUiStore";
import { matchProduct } from "@/lib/matching";
import { money } from "@/lib/utils";
import { triggerFlyToCart } from "@/lib/flyToCart";

const species = [
  { type: "CAT", name: "貓咪", note: "好好吃飯，也好好玩。", position: "0% 0%" },
  { type: "DOG", name: "狗狗", note: "一起吃飯，一起出門。", position: "100% 0%" },
  { type: "HAMSTER", name: "倉鼠", note: "小小的牠，也有大日常。", position: "0% 100%" },
  { type: "RABBIT", name: "兔兔", note: "慢慢探索牠喜歡的生活。", position: "100% 100%" },
];
const tools = [
  { href: "/care/compass", title: "還沒決定？先說說牠。", label: "選物羅盤", text: "從毛孩條件和你的預算，找到有理由的選擇。", icon: Compass, theme: "blue" },
  { href: "/care/ingredients", title: "放在一起，差別就清楚。", label: "成分放大鏡", text: "原料、營養、過敏原，兩款一起看。", icon: ScanSearch, theme: "apricot" },
  { href: "/care/packing", title: "出門前，幫你點點名。", label: "旅前打包桌", text: "整理清單，缺的再挑，和家人一起確認。", icon: Backpack, theme: "sage" },
];

export function LivelyHomePage({ content }: { content: SiteContent }) {
  const view = useSiteContentPreview(content);
  const products = useCatalogStore(s => s.products);
  const pet = useActivePet();
  const addItem = useCartStore(s => s.addItem);
  const openCalculator = useUiStore(s => s.openCalculator);
  const openPetEditor = useUiStore(s => s.setPetEditorOpen);
  const selected = products.filter(p => p.isPublished !== false && p.stock > 0 && matchProduct(p, pet).safe).slice(0, 6);
  const benefits = [[view.benefit1Title, view.benefit1Text], [view.benefit2Title, view.benefit2Text], [view.benefit3Title, view.benefit3Text], [view.benefit4Title, view.benefit4Text]];
  return <main id="main-content" className="editorial-home lively-home">
    <h1 className="sr-only">PURESPOT，為毛孩挑選剛剛好的日常</h1>
    <section id="home-activities" className="home-campaign" aria-label="首頁活動"><ActivityCarousel promotions={view.promotions} autoplay={view.promotionAutoplay} intervalSeconds={view.promotionIntervalSeconds} /></section>
    <section id="home-hero" className="page-shell home-species" aria-labelledby="species-heading">
      <Reveal className="home-brand-intro"><h2>{view.heroTitle}<br/>{view.heroAccent}</h2><p>{view.heroDescription}</p></Reveal>
      <Reveal className="section-heading"><h2 id="species-heading">今天，替誰挑？</h2><Link href="/shop" className="text-link">{view.heroPrimaryLabel}<ArrowUpRight size={17} /></Link></Reveal>
      <div className="species-grid">{species.map((item, i) => <Reveal key={item.type} delay={i * .06}><Link className={`species-card species-${item.type.toLowerCase()}`} href={`/shop?species=${item.type}`}><span className="species-photo" style={{ backgroundPosition: item.position }} aria-hidden="true" /><span className="species-copy"><strong>{item.name}</strong><span>{item.note}</span></span><span className="species-arrow"><ArrowUpRight size={20} /></span></Link></Reveal>)}</div>
    </section>
    <section className="page-shell home-tool-section" aria-label="選物工具"><div className="section-heading"><h2>想選得更有把握。</h2><span className="section-hint">從一個小問題開始。</span></div><div className="home-tool-grid">{tools.map((tool, i) => <Reveal key={tool.href} delay={i * .06}><Link href={tool.href} className={`home-tool home-tool-${tool.theme}`}><span className="home-tool-icon"><tool.icon size={31} strokeWidth={1.5} /></span><span className="home-tool-label">{tool.label}</span><h3>{tool.title}</h3><p>{tool.text}</p><ArrowUpRight className="home-tool-arrow" size={24} /></Link></Reveal>)}</div></section>
    <section className="page-shell home-comparison" aria-label="商品比較桌"><ScrollScene depth={18}><ProductDecisionDesk /></ScrollScene></section>
    <section className="page-shell home-picks" aria-label="為毛孩選物"><div className="section-heading"><div><h2>{pet.name}的選物架</h2><p className="section-description">依目前毛孩檔案，先看看這些。</p></div><button type="button" onClick={() => openPetEditor(true)} className="text-link">調整毛孩條件<ArrowUpRight size={17} /></button></div>
      <div className="product-shelf">{selected.map(p => <article key={p.id} className="home-product"><TiltSurface><Link href={`/products/${p.slug}`} className="home-product-image"><Image src={p.image} alt={p.name} fill sizes="(max-width:640px) 220px,280px" className="object-contain" /></Link></TiltSurface><div className="home-product-details"><div><span>{p.category}</span><Link href={`/products/${p.slug}`}>{p.name}</Link><strong>{money(p.priceNt)}</strong></div><button type="button" aria-label={`加入購物車 ${p.name}`} className="home-add" onClick={event => {try {addItem({productId:p.id,petId:pet.id,quantity:1,mode:"ONCE",intervalDays:null});triggerFlyToCart(event.currentTarget,{image:p.image,label:p.name});toast.success(`已加入 ${p.name}`);}catch(reason){toast.error(reason instanceof Error?reason.message:"無法加入購物車");}}}><Plus size={20}/></button></div></article>)}</div>
      {!selected.length && <p className="py-6">目前沒有符合條件的商品，可以調整毛孩檔案或到商城看看。</p>}
    </section>
    <section id="our-approach" className="home-values"><div className="page-shell"><div className="section-heading"><div><h2>{view.benefitsTitle}</h2><p className="section-description">{view.benefitsDescription}</p></div></div><div className="home-value-grid">{benefits.map(([title,text],i)=><Reveal key={i} delay={i*.06}><span className="value-number">0{i+1}</span><h3>{title}</h3><p>{text}</p></Reveal>)}</div></div></section>
    <section id="family-story" className="page-shell home-family"><ScrollScene className="home-family-photo" depth={32}><Image src={view.heroImage} alt={view.heroImageAlt} fill sizes="(max-width:800px) 100vw,50vw" className="object-cover"/><span className="family-photo-note"><HeartHandshake size={18}/>和家人，一起把牠照顧好。</span></ScrollScene><Reveal className="home-family-copy"><HeartHandshake size={34} strokeWidth={1.5}/><h2>{view.familyTitle}</h2><p>{view.familyDescription}</p><Link href="/account?tab=family" className="experience-primary">一起整理家庭清單<ArrowRight size={18}/></Link><button onClick={()=>openCalculator("__general__")} type="button" className="text-link">{view.heroSecondaryLabel}<ArrowUpRight size={16}/></button></Reveal></section>
    <section className="home-members" aria-label="會員互動"><div className="page-shell"><div className="home-member-intro"><Gift size={33} strokeWidth={1.5}/><h2>每一天，都有一點期待。</h2><p>累積、兌換，或玩一回合。喜歡的回饋，由你選。</p></div><div className="home-member-links"><Link href="/account?tab=tasks"><span><CalendarDays size={26}/></span><strong>簽到與任務</strong><ArrowUpRight size={20}/></Link><Link href="/account?tab=games"><span><Sparkles size={26}/></span><strong>毛孩遊戲室</strong><ArrowUpRight size={20}/></Link><Link href="/rewards"><span><Gift size={26}/></span><strong>點數商店</strong><ArrowUpRight size={20}/></Link></div></div></section>
    <section id="community-story" className="page-shell home-community"><Reveal><h2>{view.communityTitle}</h2><p>{view.communityDescription}</p><Link href="/community" className="experience-primary">走進毛孩生活圈<ArrowRight size={18}/></Link><div className="home-social"><Link href="/community/connect?platform=instagram">Instagram<ArrowUpRight size={15}/></Link><Link href="/community/connect?platform=line">LINE<ArrowUpRight size={15}/></Link></div></Reveal><ScrollScene className="home-community-photo" depth={25}><Image src={view.communityImage} alt="毛孩相伴的生活片刻" fill sizes="(max-width:800px) 100vw,50vw" className="object-cover"/></ScrollScene></section>
    <section id="final-invitation" className="home-final"><div className="page-shell"><CalendarDays size={32}/><div><h2>{view.finalTitle}</h2><p>{view.finalDescription}</p></div><Link href="/autoship" className="experience-primary">安排定期配送<ArrowRight size={18}/></Link></div></section>
  </main>;
}
