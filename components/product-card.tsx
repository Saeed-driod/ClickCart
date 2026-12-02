"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Check } from "lucide-react";
import { ProductItem } from "@/types";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useCurrencyStore } from "@/stores/currency-store";
import { formatMoney } from "@/lib/currency";
import { toast } from "sonner";

interface ProductCardProps {
  product: ProductItem;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const { toggleItem, isInWishlist } = useWishlistStore();
  const { currency } = useCurrencyStore();
  const [isAdded, setIsAdded] = React.useState(false);

  const isFavorited = isInWishlist(product.id);
  const displayPrice = product.salePrice || product.price;
  const hasDiscount = !!product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.salePrice!) / product.price) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      salePrice: product.salePrice,
      images: product.images,
      stock: product.stock,
    });

    setIsAdded(true);
    toast.success("Added to cart", {
      description: product.name,
      action: {
        label: "View Cart",
        onClick: () => openDrawer(),
      },
    });
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    toggleItem(product);
    if (!isFavorited) {
      toast.success("Added to wishlist");
    } else {
      toast.info("Removed from wishlist");
    }
  };

  return (
    <article className="group flex flex-col items-stretch min-w-0">
      {/* Product Photo Box */}
      <div className="relative aspect-[1/1.05] w-full mb-3 rounded-lg overflow-hidden bg-[#f9faf8]">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={
              product.images[0] ||
              "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80"
            }
            alt={product.name || "ClickCart product"}
            fill
            unoptimized={(product.images[0] || "").startsWith("data:")}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            quality={80}
            priority={priority}
            className="object-cover object-center transition-transform duration-200 group-hover:scale-105"
          />
        </Link>

        {/* Discount Badge (EveryMarket White Pill with Red Text) */}
        {hasDiscount && (
          <span className="absolute top-2 left-2 z-10 rounded bg-white px-2 py-1 text-[10px] font-bold text-[#d80f1e] shadow-sm">
            {discountPercent}% off
          </span>
        )}

        {/* Circular Wishlist Button */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          className={`absolute top-2.5 right-2.5 z-10 grid place-items-center w-9 h-9 rounded-full border border-[#e8e8e3] bg-white/95 shadow-sm transition-transform hover:scale-105 ${
            isFavorited ? "text-[#e60012]" : "text-[#575d55] hover:text-[#e60012]"
          }`}
          aria-label="Add to wishlist"
        >
          <Heart className={`h-4 w-4 ${isFavorited ? "fill-[#e60012] text-[#e60012]" : ""}`} />
        </button>

        {/* Out of stock */}
        {product.stock === 0 && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/45">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#222522]">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Brand / Category Micro-label */}
      <p className="mb-1 text-[11px] tracking-[0.06em] uppercase text-[#686c65] truncate">
        {product.brand?.name || product.category?.name || "ClickCart"}
      </p>

      {/* Title */}
      <h3 className="text-sm leading-[1.42] font-medium text-[#222522] hover:text-[#d80f1e] transition-colors mb-2 min-h-[2.6rem]">
        <Link href={`/products/${product.slug}`} className="line-clamp-2" title={product.name}>
          {product.name}
        </Link>
      </h3>

      {/* Price */}
      <div className="flex flex-wrap items-baseline gap-x-2 mb-3">
        <strong className="text-[19px] font-bold tracking-tight text-[#222522]">
          {formatMoney(displayPrice, currency)}
        </strong>
        {hasDiscount && (
          <s className="text-xs text-[#858982]">{formatMoney(product.price, currency)}</s>
        )}
      </div>

      {/* EveryMarket Signature Red Pill Add-to-Cart Button */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={product.stock === 0}
        className={`mt-auto self-start min-h-[40px] px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5 ${
          isAdded
            ? "bg-[#222522] text-white"
            : "bg-[#e60012] hover:bg-[#c80010] text-white"
        } disabled:opacity-40 disabled:cursor-not-allowed`}
      >
        {isAdded ? (
          <>
            <Check className="h-4 w-4" />
            <span>Added</span>
          </>
        ) : product.stock === 0 ? (
          <span>Out of stock</span>
        ) : (
          <span>Add to cart</span>
        )}
      </button>
    </article>
  );
}
