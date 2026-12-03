"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Scale, ShieldCheck, ShoppingBag, TriangleAlert, Calculator } from "lucide-react";
import { toast } from "sonner";
import { TiltSurface } from "@/components/experience/ExperienceMotion";
import { useActivePet } from "@/store/usePetContextStore";
import { useCartStore } from "@/store/useCartStore";
import { useFavoritesStore } from "@/store/useFavoritesStore";
import { useCompareStore } from "@/store/useCompareStore";
import { useUiStore } from "@/store/useUiStore";
import { matchProduct } from "@/lib/matching";
import { triggerFlyToCart, triggerPawBurst } from "@/lib/flyToCart";
import { money, packageSize } from "@/lib/utils";
import { petLabels, supportsFoodCalculator, type Product } from "@/lib/types";

export function CatalogProductCard({ product }: { product: Product }) {
  const pet = useActivePet();
  const fit = matchProduct(product, pet);
  const add = useCartStore(s => s.addItem);
  const favorite = useFavoritesStore(s => s.ids.includes(product.id));
  const toggle = useFavoritesStore(s => s.toggle);
  const compared = useCompareStore(s => s.ids.includes(product.id));
  const addCompare = useCompareStore(s => s.add);
  const removeCompare = useCompareStore(s => s.remove);
  const calculator = useUiStore(s => s.openCalculator);
  const canCalculate = product.kind !== "SUPPLIES" && supportsFoodCalculator(product.type) && product.kcalPer100g > 0;
  return <article className="catalog-card product-card">
    <div className="catalog-card-visual">
      <TiltSurface strength={6}><Link href={`/products/${product.slug}`} aria-label={`查看${product.name}`}><Image src={product.image} alt={product.name} fill sizes="(max-width:640px) 45vw,(max-width:900px) 40vw,28vw" className="object-contain" /></Link></TiltSurface>
      <span className="catalog-card-kind">{petLabels[product.type]}・{product.kind === "SUPPLIES" ? "用品" : "食物"}</span>
      <button type="button" className="catalog-favorite" aria-label={`${favorite ? "取消收藏" : "收藏"}${product.name}`} aria-pressed={favorite} onClick={event => { triggerPawBurst(event.currentTarget); toggle(product.id); }}><Heart size={17} fill={favorite ? "currentColor" : "none"}/></button>
    </div>
    <div className="catalog-card-body">
      <div className="catalog-card-meta"><span>{product.category}</span><span>・{product.kind === "SUPPLIES" ? "單件" : packageSize(product.bagGrams)}</span></div>
      <Link className="catalog-card-name" href={`/products/${product.slug}`}>{product.name}</Link>
      <p className={`catalog-fit ${fit.safe ? "" : "is-conflict"}`}>{fit.safe ? <ShieldCheck size={12}/> : <TriangleAlert size={12}/>}<span>{fit.label}</span></p>
      <div className="catalog-price"><strong>{money(product.priceNt)}</strong>{product.autoshipEligible && <span>定期配 {money(Math.round(product.priceNt * .9))}</span>}</div>
      <button type="button" className="catalog-add" disabled={!fit.safe || product.stock <= 0} aria-label={`將${product.name}納入購物籃`} onClick={event => {
        try { add({productId:product.id,petId:pet.id,quantity:1,mode:"ONCE",intervalDays:null});triggerFlyToCart(event.currentTarget,{image:product.image,label:product.name});toast.success(`已加入 ${product.name}`); }
        catch(reason){toast.error(reason instanceof Error ? reason.message : "無法加入購物籃");}
      }}><ShoppingBag size={14}/>{product.stock <= 0 ? "補貨中" : fit.safe ? "加入購物籃" : "請先確認毛孩條件"}</button>
      <div className="catalog-card-links"><button type="button" aria-pressed={compared} onClick={() => {if(compared) removeCompare(product.id);else if(!addCompare(product.id)) toast.error("最多比較 3 款商品");}}><Scale size={13}/>{compared ? "已加入比對 · 點擊移除" : "加入規格比對"}</button>{canCalculate ? <button type="button" onClick={() => calculator(product.id)} disabled={!fit.safe}><Calculator size={12}/>食量試算</button> : <Link href={`/products/${product.slug}`}>查看詳情</Link>}</div>
    </div>
  </article>;
}
