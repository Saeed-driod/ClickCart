"use client";

import * as React from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { useWishlistStore } from "@/stores/wishlist-store";
import { ProductCard } from "@/components/product-card";

export default function WishlistPage() {
  const { items, clearWishlist } = useWishlistStore();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="max-w-md mx-auto space-y-4">
          <div className="h-20 w-20 rounded-full bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center text-rose-500 mx-auto">
            <Heart className="h-9 w-9 fill-rose-500" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Your Wishlist is Empty</h1>
          <p className="text-sm text-muted-foreground">
            Tap the heart icon on any product to save it here for later.
          </p>
          <div className="pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:opacity-95 transition-opacity"
            >
              <span>Explore Products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between pb-6 border-b border-border mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Saved Items</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            {items.length} item{items.length !== 1 ? "s" : ""} saved
          </p>
        </div>
        <button
          onClick={clearWishlist}
          className="text-xs font-semibold text-destructive hover:underline"
        >
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
