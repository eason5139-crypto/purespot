"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Layers3,
  Plus,
  Scale,
  ShoppingBag,
  ZoomIn,
} from "lucide-react";
import { toast } from "sonner";
import TiltedCard from "@/components/reactbits/TiltedCard";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useActivePet } from "@/store/usePetContextStore";
import { useCartStore } from "@/store/useCartStore";
import { useCompareStore } from "@/store/useCompareStore";
import { matchProduct } from "@/lib/matching";
import { triggerFlyToCart } from "@/lib/flyToCart";
import { useExperienceMotion } from "@/lib/experienceMotion";
import { money, packageSize } from "@/lib/utils";
import { type Product, type PetType, petLabels } from "@/lib/types";
import { ProductComparison } from "./ProductComparison";

export function ProductInspect({
  product,
  open,
  onOpenChange,
}: {
  product: Product;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [layer, setLayer] = useState<"photo" | "ingredients" | "nutrition">(
    "photo",
  );
  const pet = useActivePet(),
    add = useCartStore((s) => s.addItem),
    compare = useCompareStore(),
    reduced = useExperienceMotion();
  const fit = matchProduct(product, pet);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="product-inspect">
        <DialogTitle>{product.name}</DialogTitle>
        <DialogDescription>
          {petLabels[product.type]}・{product.category}・
          {packageSize(product.bagGrams)}
        </DialogDescription>
        <div className="inspect-layout">
          <div className="inspect-visual">
            <TiltedCard
              containerHeight="100%"
              containerWidth="100%"
              imageHeight="100%"
              imageWidth="100%"
              imageSrc={product.image}
              altText={product.name}
              radius={28}
              rotateAmplitude={reduced ? 0 : 10}
              scaleOnHover={reduced ? 1 : 1.04}
              intro={!reduced}
              gyroscope={!reduced}
              glare={0.16}
              showTooltip={false}
            >
              <TiltedCardLayerLabel />
            </TiltedCard>
            <span className="inspect-photo-note">
              移動游標，換個角度看；手機可點下方切換。
            </span>
          </div>
          <div className="inspect-details">
            <div className="inspect-tabs" role="tablist" aria-label="商品檢視">
              {[
                ["photo", "商品"],
                ["ingredients", "原料"],
                ["nutrition", "營養"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={layer === key}
                  aria-controls="inspect-panel"
                  id={`inspect-tab-${key}`}
                  onClick={() => setLayer(key as typeof layer)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div
              id="inspect-panel"
              role="tabpanel"
              aria-labelledby={`inspect-tab-${layer}`}
              className="inspect-panel"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={layer}
                  initial={{ opacity: 0, y: reduced ? 0 : 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {layer === "photo" ? (
                    <>
                      <strong className="inspect-price">
                        {money(product.priceNt)}
                      </strong>
                      <p>{product.description}</p>
                      <p
                        className={
                          fit.safe ? "inspect-safe" : "inspect-warning"
                        }
                      >
                        {fit.label}
                      </p>
                    </>
                  ) : layer === "ingredients" ? (
                    <>
                      <h3>裡面放了什麼？</h3>
                      <div className="ingredient-tags">
                        {product.ingredients.map((x) => (
                          <span key={x}>{x}</span>
                        ))}
                      </div>
                      <p>
                        已列過敏原：
                        {product.allergens.join("、") ||
                          "未列出；請以完整原料確認個別過敏條件"}
                      </p>
                      <Link href="/care/ingredients">
                        打開成分放大鏡
                        <ArrowUpRight size={15} />
                      </Link>
                    </>
                  ) : product.kind === "SUPPLIES" ? (
                    <p>
                      這是用品，沒有食品營養數值。尺寸與材質請看商品完整介紹。
                    </p>
                  ) : (
                    <>
                      <h3>每份選擇，看清楚再決定。</h3>
                      {product.nutritionDataProvided === false ? (
                        <p>目前尚未提供營養數值，請先查看商品資訊。</p>
                      ) : (
                        <dl className="inspect-nutrition">
                          <div>
                            <dt>粗蛋白最低</dt>
                            <dd>{product.proteinMin}%</dd>
                          </div>
                          <div>
                            <dt>水分最高</dt>
                            <dd>{product.moistureMax}%</dd>
                          </div>
                          <div>
                            <dt>熱量／100g</dt>
                            <dd>{product.kcalPer100g} kcal</dd>
                          </div>
                        </dl>
                      )}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            <button
              className="play-button"
              type="button"
              disabled={!fit.safe || product.stock <= 0}
              onClick={(e) => {
                try {
                  add({
                    productId: product.id,
                    petId: pet.id,
                    quantity: 1,
                    mode: "ONCE",
                    intervalDays: null,
                  });
                  triggerFlyToCart(e.currentTarget, {
                    image: product.image,
                    label: product.name,
                  });
                  toast.success("已加入 " + product.name);
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : "無法加入");
                }
              }}
            >
              <ShoppingBag size={17} />
              {product.stock <= 0
                ? "補貨中"
                : fit.safe
                  ? "加入購物籃"
                  : "請先調整毛孩條件"}
            </button>
            <div className="inspect-secondary">
              <button
                type="button"
                onClick={() => {
                  if (compare.add(product.id)) {
                    onOpenChange(false);
                    compare.setOpen(true);
                  } else toast.error("最多一起比較三款");
                }}
              >
                <Scale size={16} />
                放進比較桌
              </button>
              <Link href={`/products/${product.slug}`}>
                完整商品介紹
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
function TiltedCardLayerLabel() {
  return (
    <span className="inspect-tilt-label" aria-hidden="true">
      <ZoomIn size={14} />
      靠近一點看
    </span>
  );
}
export function ProductStudio() {
  const products = useCatalogStore((s) => s.products),
    pet = useActivePet(),
    reduced = useExperienceMotion();
  const [species, setSpecies] = useState<PetType>("CAT"),
    [selected, setSelected] = useState(0),
    [inspect, setInspect] = useState(false);
  const available = products
      .filter((p) => p.isPublished !== false && p.type === species)
      .slice(0, 8),
    index = Math.min(selected, Math.max(0, available.length - 1)),
    product = available[index];
  const shift = (n: number) =>
    setSelected((index + n + available.length) % available.length);
  return (
    <section className="product-studio" aria-labelledby="studio-title">
      <div className="studio-heading">
        <div>
          <h2 id="studio-title">
            好東西，
            <br />
            <em>值得靠近看。</em>
          </h2>
          <p>轉個角度、翻看原料，再決定要帶哪一件。</p>
        </div>
        <Link href="/shop" className="play-button secondary">
          逛全部選物
          <ArrowUpRight size={18} />
        </Link>
      </div>
      <div className="studio-species" aria-label="展示物種">
        {(Object.keys(petLabels) as PetType[]).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={species === t}
            onClick={() => {
              setSpecies(t);
              setSelected(0);
            }}
          >
            {petLabels[t]}
          </button>
        ))}
      </div>
      {product ? (
        <div className="studio-stage">
          <div className="studio-copy">
            <span className="studio-index">
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(available.length).padStart(2, "0")}
            </span>
            <span className="studio-category">{product.category}</span>
            <h3>{product.name}</h3>
            <strong>{money(product.priceNt)}</strong>
            <p>
              {product.type === pet.type
                ? matchProduct(product, pet).label
                : `這款是為${petLabels[product.type]}準備的`}
            </p>
            <div className="studio-actions">
              <button
                className="play-button"
                type="button"
                onClick={() => setInspect(true)}
              >
                <Layers3 size={18} />
                展開看看
              </button>
              <Link href={`/products/${product.slug}`}>
                商品介紹
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
          <motion.div
            className="studio-object"
            drag={reduced ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.16}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 55)
                shift(info.offset.x < 0 ? 1 : -1);
            }}
            aria-label="左右拖曳切換商品"
          >
            <span className="studio-disc" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                className="studio-product"
                key={product.id}
                initial={{
                  opacity: 0,
                  rotate: reduced ? 0 : -4,
                  scale: reduced ? 1 : 0.92,
                }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, scale: reduced ? 1 : 0.96 }}
                transition={{ duration: 0.24 }}
              >
                <TiltedCard
                  containerHeight="100%"
                  containerWidth="100%"
                  imageHeight="100%"
                  imageWidth="100%"
                  imageSrc={product.image}
                  altText={product.name}
                  rotateAmplitude={reduced ? 0 : 14}
                  radius={30}
                  showTooltip={false}
                  glare={0.12}
                  scaleOnHover={reduced ? 1 : 1.05}
                  intro={!reduced}
                  gyroscope={!reduced}
                ></TiltedCard>
              </motion.div>
            </AnimatePresence>
            <button
              type="button"
              className="studio-hotspot"
              onClick={() => setInspect(true)}
              aria-label="展開商品成分與營養"
            >
              <Plus size={22} />
              <span>看裡面</span>
            </button>
            <div className="studio-navigation">
              <button
                type="button"
                onClick={() => shift(-1)}
                aria-label="前一件商品"
              >
                <ArrowLeft size={19} />
              </button>
              <span>左右拖動，也能換一件</span>
              <button
                type="button"
                onClick={() => shift(1)}
                aria-label="下一件商品"
              >
                <ArrowRight size={19} />
              </button>
            </div>
          </motion.div>
          <div className="studio-thumbs" aria-label="直接選擇商品">
            {available.map((p, i) => (
              <button
                type="button"
                key={p.id}
                aria-label={`展示${p.name}`}
                aria-pressed={i === index}
                onClick={() => setSelected(i)}
              >
                <Image src={p.image} alt="" width={76} height={76} />
                {i === index && <Check size={13} />}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p role="status">這一區的商品準備中，先逛逛其他選物。</p>
      )}
      {product && (
        <ProductInspect
          key={product.id}
          product={product}
          open={inspect}
          onOpenChange={setInspect}
        />
      )}
      <ProductComparison products={products} />
    </section>
  );
}
