"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Truck,
  CreditCard,
  RotateCcw,
  PackageSearch,
  ArrowUpRight,
} from "lucide-react";
import { ProductItem, CategoryItem } from "@/types";
import { ProductCard } from "@/components/product-card";
import { useRegionStore } from "@/stores/region-store";
import { useCurrencyStore } from "@/stores/currency-store";
import { formatMoney } from "@/lib/currency";

interface HomeRegionViewProps {
  initialRegion: "USA" | "UK";
  initialProducts: ProductItem[];
  initialTotal: number;
  categories: CategoryItem[];
}

const HERO_SLIDES = [
  {
    id: "tech",
    eyebrow: "FEATURED TECH & AUDIO",
    headline: "Upgrade your everyday setup.",
    cta: "Shop electronics",
    href: "electronics",
    tone: "bg-[#1c2430] text-white",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&q=80",
  },
  {
    id: "home",
    eyebrow: "HOME & KITCHEN FINDS",
    headline: "Smart essentials for every room.",
    cta: "Shop home & kitchen",
    href: "home-kitchen",
    tone: "bg-[#f3eee6] text-[#252923]",
    image:
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1200&q=80",
  },
  {
    id: "beauty",
    eyebrow: "BEAUTY & DAILY CARE",
    headline: "Top-rated self care picks.",
    cta: "Shop beauty",
    href: "beauty",
    tone: "bg-[#f6d7dc] text-[#242424]",
    image:
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1200&q=80",
  },
];

export function HomeRegionView({
  initialRegion,
  initialProducts,
  initialTotal,
  categories,
}: HomeRegionViewProps) {
  const { region, hasHydrated } = useRegionStore();
  const { currency } = useCurrencyStore();
  const activeRegion = hasHydrated && region ? region : initialRegion;

  const [products, setProducts] = React.useState<ProductItem[]>(initialProducts);
  const [total, setTotal] = React.useState<number>(initialTotal);
  const [loading, setLoading] = React.useState(false);
  const [slideIdx, setSlideIdx] = React.useState(0);
  const loadedRegionRef = React.useRef<string>(initialRegion);

  React.useEffect(() => {
    if (!hasHydrated) return;
    if (activeRegion === loadedRegionRef.current) {
      return;
    }

    let cancelled = false;
    async function loadRegionProducts() {
      setLoading(true);
      try {
        const res = await fetch(`/api/products?region=${activeRegion}&limit=15`);
        if (res.ok && !cancelled) {
          const data = await res.json();
          loadedRegionRef.current = activeRegion;
          setProducts(data.products || []);
          setTotal(data.total || 0);
        }
      } catch (err) {
        console.error("Failed to fetch region products:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadRegionProducts();
    return () => {
      cancelled = true;
    };
  }, [activeRegion, hasHydrated]);

  const isUK = activeRegion === "UK";
  const currentSlide = HERO_SLIDES[slideIdx];
  const mainGridProducts = products.slice(0, 10);
  const railProducts = products.slice(10, 14).length > 0 ? products.slice(10, 14) : products.slice(0, 4);

  return (
    <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* 1. EVERYMARKET SPLIT CAMPAIGN HERO + 2x2 PROMO GRID */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.42fr_1fr] gap-4">
        {/* Left Featured Slider */}
        <div
          className={`relative rounded-[10px] overflow-hidden min-h-[290px] sm:min-h-[370px] flex items-center transition-colors ${currentSlide.tone}`}
        >
          <Image
            src={currentSlide.image}
            alt={currentSlide.headline}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-cover object-center opacity-35 sm:opacity-45"
          />

          <div className="relative z-10 max-w-md px-8 sm:px-14 py-10 space-y-4">
            <span className="block text-[11px] font-bold tracking-[0.12em] uppercase opacity-90">
              {currentSlide.eyebrow}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[40px] font-extrabold leading-[1.08] tracking-[-0.04em]">
              {currentSlide.headline}
            </h1>
            <div className="pt-1">
              <Link
                href={`/products?region=${activeRegion}&category=${currentSlide.href}`}
                className="inline-flex items-center justify-center min-h-[46px] px-6 py-2.5 rounded-full bg-[#e60012] hover:bg-[#c80010] text-white text-sm font-semibold transition-colors shadow-sm"
              >
                {currentSlide.cta}
              </Link>
            </div>
          </div>

          {/* Carousel Prev / Next Pill Arrows */}
          <button
            type="button"
            onClick={() =>
              setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
            aria-label="Previous slide"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 grid place-items-center w-9 h-16 sm:w-10 sm:h-20 bg-white border border-[#d0d3ce] text-[#252923] rounded-r-2xl shadow-sm hover:bg-[#f1f2ef]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
            aria-label="Next slide"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 grid place-items-center w-9 h-16 sm:w-10 sm:h-20 bg-white border border-[#d0d3ce] text-[#252923] rounded-l-2xl shadow-sm hover:bg-[#f1f2ef]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Right 2x2 Promo Cards Grid */}
        <div className="grid grid-cols-2 grid-rows-2 gap-4 min-h-[290px] sm:min-h-[370px]">
          <Link
            href={`/products?region=${activeRegion}&deals=true`}
            className="relative overflow-hidden rounded-[10px] bg-white border border-[#e3e5e1]/60 p-4 flex flex-col justify-between group"
          >
            <div className="relative z-10">
              <div className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#d80f1e] leading-none">
                30<span className="text-lg">% OFF</span>
              </div>
              <strong className="mt-2 block text-xs sm:text-sm font-extrabold text-[#242723] leading-tight">
                Flash Tech &amp; Audio
              </strong>
            </div>
            <span className="relative z-10 text-[11px] font-bold text-[#747a70] group-hover:text-[#d80f1e]">
              Shop deals →
            </span>
          </Link>

          <Link
            href={`/products?region=${activeRegion}&maxPrice=25`}
            className="relative overflow-hidden rounded-[10px] bg-[#e4eef5] p-4 flex flex-col justify-between group"
          >
            <div className="relative z-10">
              <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#222522] leading-none">
                {isUK ? "£25" : "$25"} <span className="text-sm font-bold block mt-0.5">&amp; UNDER</span>
              </div>
              <strong className="mt-2 block text-xs sm:text-sm font-extrabold text-[#242723] leading-tight">
                Everyday Value Picks
              </strong>
            </div>
            <span className="relative z-10 text-[11px] font-bold text-[#222522] group-hover:text-[#d80f1e]">
              Explore finds →
            </span>
          </Link>

          <Link
            href={`/products?region=${activeRegion}`}
            className="relative overflow-hidden rounded-[10px] bg-[#f7efe4] p-4 flex flex-col justify-between group"
          >
            <div className="relative z-10">
              <div className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#222522] leading-none">
                20<span className="text-lg">% OFF</span>
              </div>
              <strong className="mt-2 block text-xs sm:text-sm font-extrabold text-[#242723] leading-tight">
                Code: CLICK20
              </strong>
            </div>
            <span className="relative z-10 text-[11px] font-bold text-[#747a70] group-hover:text-[#d80f1e]">
              Shop all {total} items →
            </span>
          </Link>

          <Link
            href={`/products?region=${activeRegion}&sort=newest`}
            className="relative overflow-hidden rounded-[10px] bg-[#eaf3ee] p-4 flex flex-col justify-between group"
          >
            <div className="relative z-10">
              <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#222522] leading-none">
                FREE
              </div>
              <strong className="mt-2 block text-xs sm:text-sm font-extrabold text-[#242723] leading-tight">
                Shipping Over {isUK ? "£50" : "$50"}
              </strong>
            </div>
            <span className="relative z-10 text-[11px] font-bold text-[#222522] group-hover:text-[#d80f1e]">
              {isUK ? "🇬🇧 UK Store" : "🇺🇸 US Store"} →
            </span>
          </Link>
        </div>
      </section>

      {/* 2. SHOP BY DEPARTMENT (White Card with Square Image Tiles) */}
      <section className="rounded-xl bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#222522]">
            Shop by department
          </h2>
          <Link
            href={`/products?region=${activeRegion}`}
            className="inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-full border border-[#cbd0c8] bg-white text-xs sm:text-sm font-semibold text-[#252923] hover:bg-[#f1f3ef] transition-colors whitespace-nowrap"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?region=${activeRegion}&category=${cat.slug}`}
              className="group flex flex-col items-center text-center"
            >
              <div className="relative w-full aspect-square rounded-[7px] overflow-hidden bg-[#f0f1f1] mb-2">
                {cat.image && (
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 45vw, 150px"
                    className="object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                )}
              </div>
              <span className="text-xs font-semibold text-[#222522] group-hover:text-[#d80f1e] leading-tight">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. GOOD FINDS PRODUCT GRID (White Card) */}
      <section className="rounded-xl bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#d80f1e] mb-1">
              Good finds · {isUK ? "🇬🇧 UK Store" : "🇺🇸 US Store"}
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#222522]">
              Popular picks for you
            </h2>
          </div>

          <Link
            href={`/products?region=${activeRegion}`}
            className="inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-full border border-[#cbd0c8] bg-white text-xs sm:text-sm font-semibold text-[#252923] hover:bg-[#f1f3ef] transition-colors"
          >
            See all {total} products
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-lg bg-[#f5f6f5] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-8">
            {mainGridProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} priority={idx < 2} />
            ))}
          </div>
        )}
      </section>

      {/* 4. EVERYMARKET CURATED GRADIENT SPOTLIGHT RAIL */}
      {railProducts.length > 0 && (
        <section className="rounded-xl overflow-hidden bg-gradient-to-br from-[#34234f] to-[#624275] p-6 sm:p-7 text-white">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(210px,24%)_minmax(0,1fr)] gap-6 items-center">
            <div className="space-y-3">
              <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-white/80">
                Curated {activeRegion} Picks
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                Featured Highlights
              </h2>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                Trending essentials ready for fast delivery with Card, PayPal, or Cash on Delivery.
              </p>
              <div className="pt-2">
                <Link
                  href={`/products?region=${activeRegion}&featured=true`}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white text-[#252923] hover:bg-[#f1f3ef] text-xs sm:text-sm font-bold transition-colors"
                >
                  Explore featured
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {railProducts.map((item) => {
                const p = item.salePrice || item.price;
                return (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    className="group rounded-xl bg-white text-[#222522] p-3 flex flex-col hover:-translate-y-0.5 transition-transform"
                  >
                    <div className="relative aspect-square w-full rounded-lg bg-[#f9faf8] overflow-hidden mb-2.5">
                      <Image
                        src={item.images[0]}
                        alt={item.name}
                        fill
                        sizes="200px"
                        unoptimized={(item.images[0] || "").startsWith("data:")}
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <span className="text-[11px] uppercase tracking-wider text-[#686c65] truncate">
                      {item.category?.name}
                    </span>
                    <span className="text-xs font-semibold text-[#222522] line-clamp-2 mt-0.5 min-h-[2rem]">
                      {item.name}
                    </span>
                    <strong className="mt-2 text-base font-bold text-[#d80f1e]">
                      {formatMoney(p, currency)}
                    </strong>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. EVERYMARKET SERVICES STRIP */}
      <nav
        aria-label="Customer services"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 rounded-[10px] bg-[#eceeef] p-6 sm:p-8"
      >
        <Link
          href={`/products?region=${activeRegion}`}
          className="flex flex-col items-center text-center gap-2.5 text-[#353d3c] hover:text-[#d80f1e] transition-colors"
        >
          <Truck className="h-9 w-9 text-[#e60012]" strokeWidth={1.6} />
          <span className="text-xs sm:text-sm font-semibold">
            Free shipping over {isUK ? "£50" : "$50"}
          </span>
        </Link>

        <Link
          href="/order-tracking"
          className="flex flex-col items-center text-center gap-2.5 text-[#353d3c] hover:text-[#d80f1e] transition-colors"
        >
          <PackageSearch className="h-9 w-9 text-[#e60012]" strokeWidth={1.6} />
          <span className="text-xs sm:text-sm font-semibold">Track your order</span>
        </Link>

        <Link
          href="/checkout"
          className="flex flex-col items-center text-center gap-2.5 text-[#353d3c] hover:text-[#d80f1e] transition-colors"
        >
          <CreditCard className="h-9 w-9 text-[#e60012]" strokeWidth={1.6} />
          <span className="text-xs sm:text-sm font-semibold">Card, PayPal &amp; COD</span>
        </Link>

        <Link
          href="/account"
          className="flex flex-col items-center text-center gap-2.5 text-[#353d3c] hover:text-[#d80f1e] transition-colors"
        >
          <RotateCcw className="h-9 w-9 text-[#e60012]" strokeWidth={1.6} />
          <span className="text-xs sm:text-sm font-semibold">Easy 30-day returns</span>
        </Link>
      </nav>

      {/* 6. DISCOVERY CALLOUT */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[#e3e5e1]">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#222522]">
            There&apos;s more to your everyday.
          </h2>
          <p className="text-sm text-[#686c65] mt-1">
            Keep exploring curated finds across all {categories.length} departments.
          </p>
        </div>

        <Link
          href={`/products?region=${activeRegion}`}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-6 py-3 rounded-full bg-[#d80f1e] hover:bg-[#c80010] text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors self-start sm:self-auto"
        >
          <span>Discover all finds</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
