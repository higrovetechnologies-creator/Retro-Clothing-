import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { MessageCircle, Truck, ShieldCheck, ChevronRight } from "lucide-react";
import { useProducts, useSettings } from "../hooks/useStore";
import { whatsappOrderUrl } from "../lib/whatsapp";
import { EmptyState, Reveal } from "../components/common/Misc";
import ProductCard from "../components/common/ProductCard";

export default function ProductDetail() {
  const { slug } = useParams();
  const products = useProducts();
  const settings = useSettings();
  const product = products.find((p) => p.slug === slug);
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState(null);
  const [sizeError, setSizeError] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveImage(0);
    setSize(null);
  }, [slug]);

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-4 pb-24 pt-40 sm:px-8">
        <EmptyState
          title="Product not found"
          message="This product may have been removed or the link is incorrect."
          actionLabel="Back to Collection"
          onAction={() => (window.location.href = "/collection")}
        />
      </div>
    );
  }

  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const hasFabricInfo = product.fabric || product.colour || product.occasion;

  const onOrder = (e) => {
    if (!size) {
      e.preventDefault();
      setSizeError(true);
      return;
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-28 sm:px-8">
      <div className="mb-6 flex items-center gap-1.5 text-xs text-mist">
        <Link to="/collection" className="hover:text-bone">All Collection</Link>
        <ChevronRight size={12} />
        <Link to={`/${product.category}`} className="capitalize hover:text-bone">{product.category}</Link>
        <ChevronRight size={12} />
        <span className="text-bone/80">{product.name}</span>
      </div>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <div className="aspect-[4/5] overflow-hidden rounded-[22px] border border-line">
            <motion.img
              key={activeImage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
              src={product.images[activeImage]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl border transition-colors ${
                  activeImage === i ? "border-bone" : "border-line"
                }`}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          {product.occasion && (
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-mist">{product.occasion}</p>
          )}
          <h1 className="mt-2 font-display text-[34px] leading-tight text-bone sm:text-[40px]">{product.name}</h1>

          <div className="mt-3 flex items-center gap-3">
            <span className="font-display text-2xl text-bone">₹{product.now_price}</span>
            {product.was_price && (
              <>
                <span className="text-base text-mist line-through">₹{product.was_price}</span>
                <span className="rounded-full bg-bone px-2.5 py-1 text-[11px] font-medium text-ink">
                  −{Math.round(((product.was_price - product.now_price) / product.was_price) * 100)}%
                </span>
              </>
            )}
          </div>

          <p className="mt-5 max-w-md text-[14px] leading-relaxed text-mist">{product.description}</p>
          <p className="mt-3 text-xs text-mist">Product Code: <span className="text-bone/80">{product.product_code}</span></p>

          <div className="mt-7">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-widest text-mist">Select Size</p>
              {sizeError && <p className="text-[11px] text-bone/80">Please select a size</p>}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setSize(s);
                    setSizeError(false);
                  }}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border text-sm transition-colors ${
                    size === s ? "border-bone bg-bone text-ink" : "border-line-strong text-bone hover:bg-white/5"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <a
            href={whatsappOrderUrl(product, size, settings.whatsapp)}
            onClick={onOrder}
            target="_blank"
            rel="noreferrer"
            className="mt-8 flex w-full items-center justify-center gap-2.5 rounded-full bg-bone py-4 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.98] sm:w-auto sm:px-10"
          >
            <MessageCircle size={16} strokeWidth={2} />
            Order on WhatsApp
          </a>

          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-line bg-charcoal/40 p-4 text-[13px] text-mist">
            <span className="flex items-center gap-2.5">
              <Truck size={15} strokeWidth={1.75} className="shrink-0 text-bone" />
              {settings.deliveryInfo}
            </span>
            <span className="flex items-center gap-2.5">
              <ShieldCheck size={15} strokeWidth={1.75} className="shrink-0 text-bone" />
              Cash on Delivery available · Ships all over India
            </span>
          </div>

          {hasFabricInfo && (
            <div className="mt-8 border-t border-line pt-6">
              <p className="mb-3 text-[11px] font-medium uppercase tracking-widest text-mist">Fabric &amp; Details</p>
              <dl className="grid grid-cols-2 gap-y-2 text-[13px]">
                {product.fabric && (
                  <>
                    <dt className="text-mist">Fabric</dt>
                    <dd className="text-bone/90">{product.fabric}</dd>
                  </>
                )}
                {product.colour && (
                  <>
                    <dt className="text-mist">Colour</dt>
                    <dd className="text-bone/90">{product.colour}</dd>
                  </>
                )}
                {product.occasion && (
                  <>
                    <dt className="text-mist">Occasion</dt>
                    <dd className="text-bone/90">{product.occasion}</dd>
                  </>
                )}
              </dl>
            </div>
          )}

          {product.care_instruction && (
            <div className="mt-6 border-t border-line pt-6">
              <p className="mb-2 text-[11px] font-medium uppercase tracking-widest text-mist">Care Instructions</p>
              <p className="text-[13px] leading-relaxed text-mist">{product.care_instruction}</p>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <Reveal className="mt-20">
          <p className="mb-6 font-display text-2xl text-bone">You may also like</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </Reveal>
      )}
    </div>
  );
}
