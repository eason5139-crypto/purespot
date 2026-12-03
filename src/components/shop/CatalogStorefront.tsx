"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, Cat, Dog, Heart, PawPrint, Search, SlidersHorizontal, Compass, ScanSearch, Utensils } from "lucide-react";
import { SpringCheck } from "@/components/experience/SpringCheck";
import { CatalogProductCard } from "./CatalogProductCard";
import { ProductComparison } from "./ProductComparison";
import { BentoBuilder } from "./BentoBuilder";
import { SavedPetPicker } from "@/components/pets/SavedPetPicker";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useActivePet } from "@/store/usePetContextStore";
import { useFavoritesStore } from "@/store/useFavoritesStore";
import { useUiStore } from "@/store/useUiStore";
import { matchProduct } from "@/lib/matching";
import type { SiteContent } from "@/lib/siteContent";
import { useSiteContentPreview } from "@/lib/useSiteContentPreview";
import { petLabels, type PetType } from "@/lib/types";

const speciesList: PetType[] = ["CAT","DOG","HAMSTER","RABBIT"];
type Species = "all" | "personal" | PetType;
export function CatalogStorefront({content}:{content:SiteContent}) {
  const view = useSiteContentPreview(content);
  const params = useSearchParams();
  const requested = params.get("species");
  const initialSpecies: Species = speciesList.includes(requested as PetType) ? requested as PetType : "all";
  const [species,setSpecies] = useState<Species>(initialSpecies);
  const [kind,setKind] = useState("all");
  const [category,setCategory] = useState("all");
  const [query,setQuery] = useState("");
  const [sort,setSort] = useState("fit");
  const [inStock,setInStock] = useState(false);
  const [favoritesOnly,setFavoritesOnly] = useState(false);
  const [ceiling,setCeiling] = useState(0);
  const [count,setCount] = useState(12);
  const [filtersOpen,setFiltersOpen] = useState(false);
  const [bentoOpen,setBentoOpen] = useState(false);
  const products = useCatalogStore(s=>s.products);
  const favorites = useFavoritesStore(s=>s.ids);
  const pet = useActivePet();
  const edit = useUiStore(s=>s.setPetEditorOpen);
  useEffect(()=>setSpecies(initialSpecies),[initialSpecies]);
  useEffect(()=>setCount(12),[species,kind,category,query,sort,inStock,favoritesOnly,ceiling]);
  useEffect(()=>{
    const change=()=>{if(location.hash === "#bento-builder") setBentoOpen(true);};
    change();window.addEventListener("hashchange",change);return()=>window.removeEventListener("hashchange",change);
  },[]);
  const published = products.filter(p=>p.isPublished !== false);
  const speciesProducts = published.filter(p=>species === "personal" ? matchProduct(p,pet).safe : species === "all" || p.type === species);
  const categories = [...new Set(speciesProducts.filter(p=>kind === "all" || (p.kind??"FOOD")===kind).map(p=>p.category))];
  const filtered=speciesProducts.filter(p=>(kind === "all" || (p.kind??"FOOD")===kind) && (category === "all" || p.category===category) && (!inStock || p.stock>0) && (!favoritesOnly || favorites.includes(p.id)) && (!ceiling || p.priceNt<=ceiling) && `${p.name} ${p.subtitle} ${p.category} ${p.ingredients.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>sort === "price-asc" ? a.priceNt-b.priceNt : sort === "price-desc" ? b.priceNt-a.priceNt : sort === "name" ? a.name.localeCompare(b.name,"zh-Hant") : matchProduct(b,pet).score-matchProduct(a,pet).score);
  const reset=()=>{setKind("all");setCategory("all");setQuery("");setInStock(false);setFavoritesOnly(false);setCeiling(0);};
  return <main id="main-content" className="shop-experience"><div className="page-shell">
    <header className="shop-intro"><div className="shop-intro-title"><span className="shop-intro-photo"><Image src={view.shopImage} alt="毛孩日常選物" fill sizes="100px" className="object-cover"/></span><div><h1>選物本舖</h1><p>{view.shopTitleAccent} {view.shopDescription}</p></div></div><div className="shop-intro-tools"><Link href="/care/compass"><Compass size={16}/>還沒決定？幫我選<ArrowUpRight size={14}/></Link><button type="button" onClick={()=>edit(true)}><SlidersHorizontal size={15}/>調整{pet.name}的條件</button></div></header>
    <nav className="shop-pet-strip" aria-label="依毛孩篩選"><button type="button" aria-pressed={species==="all"} onClick={()=>{setSpecies("all");setCategory("all");}}>全部選物<span>{published.length}</span></button>{speciesList.map(type=><button type="button" key={type} aria-pressed={species===type} onClick={()=>{setSpecies(type);setCategory("all");}}>{type==="CAT"?<Cat size={16}/>:type==="DOG"?<Dog size={16}/>:<PawPrint size={16}/>} {petLabels[type]}<span>{published.filter(p=>p.type===type).length}</span></button>)}<button type="button" aria-pressed={species==="personal"} onClick={()=>{setSpecies("personal");setCategory("all");}}><Heart size={15}/>符合{pet.name}的條件</button></nav>
    <div className="shop-toolbar"><label className="shop-search"><Search size={18}/><input aria-label="搜尋商品" type="search" placeholder="找商品、原料或用途…" value={query} onChange={e=>setQuery(e.target.value)}/></label><button type="button" className="shop-filter-trigger" aria-expanded={filtersOpen} aria-controls="shop-filters" onClick={()=>setFiltersOpen(v=>!v)}><SlidersHorizontal size={15}/>篩選</button><select aria-label="商品排序" value={sort} onChange={e=>setSort(e.target.value)}><option value="fit">依毛孩適配排序</option><option value="price-asc">價格由低到高</option><option value="price-desc">價格由高到低</option><option value="name">依商品名稱</option></select></div>
    <div className="shop-layout"><aside id="shop-filters" className="shop-filters" data-open={filtersOpen} aria-label="商品篩選">
      <fieldset><legend>想找哪一類？</legend>{[["all","全部類型"],["FOOD","食物與點心"],["SUPPLIES","用品與玩具"]].map(([value,label])=><button key={value} type="button" className="filter-category" aria-pressed={kind===value} onClick={()=>{setKind(value!);setCategory("all");}}>{label}</button>)}</fieldset>
      <fieldset><legend>商品分類</legend><select aria-label="商品分類" value={category} onChange={e=>setCategory(e.target.value)}><option value="all">全部分類</option>{categories.map(c=><option key={c}>{c}</option>)}</select></fieldset>
      <fieldset><legend>單件預算</legend><select aria-label="價格上限" value={ceiling} onChange={e=>setCeiling(Number(e.target.value))}><option value={0}>不限價格</option><option value={300}>NT$300 以內</option><option value={600}>NT$600 以內</option><option value={1000}>NT$1,000 以內</option><option value={2000}>NT$2,000 以內</option></select></fieldset>
      <fieldset><legend>只看這些</legend><SpringCheck checked={inStock} onChange={setInStock}>有庫存的商品</SpringCheck><SpringCheck checked={favoritesOnly} onChange={setFavoritesOnly}>我的收藏</SpringCheck></fieldset>
      <button className="shop-reset" type="button" onClick={reset}>清除篩選條件</button>
    </aside><section id="products" aria-label="商品清單"><div className="shop-results-head" aria-live="polite"><span>找到 <strong>{filtered.length}</strong> 項選物{species==="personal"?`・依${pet.name}目前檔案排除已知衝突`:""}</span><Link href="/care/ingredients" className="text-link"><ScanSearch size={14}/>一起比較成分</Link></div><div className="shop-product-grid">{filtered.slice(0,count).map(p=><CatalogProductCard key={p.id} product={p}/>)}</div>{!filtered.length&&<div className="shop-empty"><Search size={30}/><p>這組條件還沒有找到商品，試著調整分類或預算。</p><button className="experience-primary" type="button" onClick={reset}>重新挑選</button></div>}{count<filtered.length&&<div className="shop-load-more"><button type="button" className="experience-primary" onClick={()=>setCount(c=>c+12)}>再看更多選物<ArrowDown size={16}/></button></div>}</section></div>
    <details id="bento-builder" className="shop-bento" open={bentoOpen} onToggle={e=>setBentoOpen(e.currentTarget.open)}><summary>配餐盒，自己搭配剛剛好的份量。</summary><SavedPetPicker/><BentoBuilder/></details>
    <div className="shop-bottom-links"><Link href="/care/compass"><Compass size={17}/>選物羅盤</Link><Link href="/care/feeding"><Utensils size={17}/>一日餵食時鐘</Link><Link href="/community">看看大家怎麼照顧<ArrowUpRight size={16}/></Link></div>
    <ProductComparison products={published}/>
  </div></main>;
}
