"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Star,
  Heart,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RotateCcw,
  Plus,
  Minus,
  Send,
  Zap,
} from "lucide-react";
import { ProductItem } from "@/types";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useCurrencyStore } from "@/stores/currency-store";
import { formatMoney } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { toast } from "sonner";

interface ProductDetailViewProps {
  product: ProductItem;
  relatedProducts: ProductItem[];
}

export function ProductDetailView({ product, relatedProducts }: ProductDetailViewProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const { toggleItem, isInWishlist } = useWishlistStore();
  const { currency } = useCurrencyStore();

  const [selectedImage, setSelectedImage] = React.useState(0);
  const [quantity, setQuantity] = React.useState(1);
  const [activeTab, setActiveTab] = React.useState<"description" | "specs" | "reviews">("description");

  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewComment, setReviewComment] = React.useState("");
  const [isSubmittingReview, setIsSubmittingReview] = React.useState(false);
  const [localReviews, setLocalReviews] = React.useState<any[]>([
    {
      id: "rev-1",
      userName: "Emily Carter",
      rating: 5,
      comment: "Great quality and arrived right on schedule. Very easy checkout!",
      date: "Nov 12, 2026",
    },
    {
      id: "rev-2",
      userName: "Oliver Bennett",
      rating: 4,
      comment: "Exactly as pictured, well packaged and solid value for the price.",
      date: "Nov 05, 2026",
    },
  ]);

  const isFavorited = isInWishlist(product.id);
  const displayPrice = product.salePrice || product.price;
  const hasDiscount = !!product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.salePrice!) / product.price) * 100)
    : 0;

  const handleAddToCart = () => {
    addItem(
      {
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        salePrice: product.salePrice,
        images: product.images,
        stock: product.stock,
      },
      quantity
    );
    toast.success(`Added ${quantity} × ${product.name.slice(0, 30)} to cart`, {
      action: {
        label: "View Cart",
        onClick: () => openDrawer(),
      },
    });
  };

  const handleBuyNow = () => {
    addItem(
      {
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        salePrice: product.salePrice,
        images: product.images,
        stock: product.stock,
      },
      quantity
    );
    router.push("/checkout");
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      toast.error("Please sign in to post a review.");
      router.push("/auth/signin");
      return;
    }

    if (!reviewComment.trim()) {
      toast.error("Please write a comment for your review.");
      return;
    }

    setIsSubmittingReview(true);
    setTimeout(() => {
      setLocalReviews([
        {
          id: `rev-${Date.now()}`,
          userName: session.user?.name || "Verified Customer",
          rating: reviewRating,
          comment: reviewComment.trim(),
          date: "Just now",
        },
        ...localReviews,
      ]);
      setReviewComment("");
      setIsSubmittingReview(false);
      toast.success("Review submitted! Thank you for your feedback.");
    }, 600);
  };

  return (
    <div className="space-y-8">
      {/* Main Product Card Panel */}
      <div className="rounded-xl bg-white p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Images Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible shrink-0 pb-2 sm:pb-0">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`relative h-16 w-16 sm:h-20 sm:w-20 rounded-lg overflow-hidden border-2 transition-all ${
                  selectedImage === idx
                    ? "border-[#d80f1e]"
                    : "border-[#e3e5e1] opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`${product.name} - view ${idx + 1}`}
                  fill
                  sizes="80px"
                  quality={75}
                  unoptimized={img.startsWith("data:")}
                  className="object-cover"
                />
              </button>
            ))}
          </div>

          <div className="relative flex-1 aspect-square rounded-xl overflow-hidden bg-[#f9faf8]">
            <Image
              src={product.images[selectedImage] || product.images[0]}
              alt={product.name || "ClickCart product"}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              quality={85}
              unoptimized={(product.images[selectedImage] || product.images[0] || "").startsWith("data:")}
              priority
              className="object-cover object-center"
            />
            {hasDiscount && (
              <span className="absolute top-4 left-4 z-10 rounded bg-white px-2.5 py-1 text-xs font-bold text-[#d80f1e] shadow-sm">
                {discountPercent}% off
              </span>
            )}
          </div>
        </div>

        {/* Product Details & Buy Box */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="flex items-center justify-between text-xs text-[#747a70] mb-1.5">
              <Link
                href={product.category?.slug ? `/category/${product.category.slug}` : "/products"}
                className="font-bold uppercase tracking-wider text-[#d80f1e] hover:underline"
              >
                {product.category?.name}
              </Link>
              <span className="font-mono text-[11px]">SKU: {product.sku}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#222522] tracking-tight leading-snug">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3">
              <div className="flex items-center text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(product.rating)
                        ? "fill-amber-500 text-amber-500"
                        : "text-[#e3e5e1]"
                    }`}
                  />
                ))}
                <span className="ml-1.5 font-bold text-sm text-[#222522]">{product.rating}</span>
              </div>
              <span className="text-xs text-[#747a70]">({product.reviewCount} reviews)</span>
            </div>
          </div>

          <div className="rounded-xl border border-[#e3e5e1] bg-[#f9faf8] p-5 space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#222522]">
                {formatMoney(displayPrice, currency)}
              </span>
              {hasDiscount && (
                <s className="text-base text-[#858982]">
                  {formatMoney(product.price, currency)}
                </s>
              )}
            </div>
            {hasDiscount && (
              <p className="text-xs text-[#d80f1e] font-bold">
                You save {formatMoney(product.price - product.salePrice!, currency)} ({discountPercent}% off)
              </p>
            )}

            <div className="pt-1">
              {product.stock > 5 ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  In stock ({product.stock} ready to ship)
                </span>
              ) : product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                  <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
                  Only {product.stock} left in stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d80f1e]">
                  <span className="h-2 w-2 rounded-full bg-[#d80f1e]" />
                  Out of Stock
                </span>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-[#747a70]">Quantity</span>
              <div className="flex items-center rounded-full border border-[#cbd0c8] bg-white">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="p-2.5 hover:bg-[#f5f6f5] disabled:opacity-30 transition-colors rounded-l-full"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-bold text-sm">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                  className="p-2.5 hover:bg-[#f5f6f5] disabled:opacity-30 transition-colors rounded-r-full"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                size="lg"
                className="flex-1 gap-2"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add to cart</span>
              </Button>

              <Button
                onClick={() => {
                  toggleItem(product);
                  toast(isFavorited ? "Removed from wishlist" : "Saved to wishlist");
                }}
                variant="outline"
                size="lg"
                className={`px-4 ${isFavorited ? "text-[#e60012] border-[#e60012]" : ""}`}
                aria-label="Toggle wishlist"
              >
                <Heart className={`h-5 w-5 ${isFavorited ? "fill-[#e60012]" : ""}`} />
              </Button>
            </div>

            <Button
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              size="lg"
              className="w-full gap-2 bg-[#222522] hover:bg-[#111] text-white"
            >
              <Zap className="h-4 w-4" />
              <span>Buy now — Express checkout</span>
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2 text-center text-xs">
            <div className="flex flex-col items-center gap-1 p-3 rounded-lg bg-[#f5f6f5]">
              <Truck className="h-4 w-4 text-[#e60012]" />
              <span className="font-semibold text-[#222522]">Fast Shipping</span>
            </div>
            <div className="flex flex-col items-center gap-1 p-3 rounded-lg bg-[#f5f6f5]">
              <ShieldCheck className="h-4 w-4 text-[#e60012]" />
              <span className="font-semibold text-[#222522]">Card &amp; PayPal</span>
            </div>
            <div className="flex flex-col items-center gap-1 p-3 rounded-lg bg-[#f5f6f5]">
              <RotateCcw className="h-4 w-4 text-[#e60012]" />
              <span className="font-semibold text-[#222522]">30-Day Return</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Panel */}
      <div className="rounded-xl bg-white p-6 sm:p-8">
        <div className="flex border-b border-[#e3e5e1] gap-6">
          <button
            onClick={() => setActiveTab("description")}
            className={`pb-3 text-sm font-bold border-b-2 transition-all ${
              activeTab === "description"
                ? "border-[#d80f1e] text-[#d80f1e]"
                : "border-transparent text-[#747a70] hover:text-[#222522]"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("specs")}
            className={`pb-3 text-sm font-bold border-b-2 transition-all ${
              activeTab === "specs"
                ? "border-[#d80f1e] text-[#d80f1e]"
                : "border-transparent text-[#747a70] hover:text-[#222522]"
            }`}
          >
            Specifications
          </button>
          <button
            onClick={() => setActiveTab("reviews")}
            className={`pb-3 text-sm font-bold border-b-2 transition-all ${
              activeTab === "reviews"
                ? "border-[#d80f1e] text-[#d80f1e]"
                : "border-transparent text-[#747a70] hover:text-[#222522]"
            }`}
          >
            Reviews ({localReviews.length})
          </button>
        </div>

        <div className="py-6">
          {activeTab === "description" && (
            <div className="max-w-3xl text-sm text-[#747a70] space-y-4">
              <p className="leading-relaxed text-[#222522] text-base">{product.description}</p>
              <h2 className="text-base font-bold text-[#222522] mt-4">Key Highlights</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Original retail packaging with quality inspection before dispatch.</li>
                <li>Flexible checkout via Credit/Debit Card, PayPal, or Cash on Delivery.</li>
                <li>Fast doorstep delivery within 2–4 business days.</li>
              </ul>
            </div>
          )}

          {activeTab === "specs" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="flex justify-between py-2.5 border-b border-[#e3e5e1]">
                <span className="text-[#747a70]">Department</span>
                <span className="font-semibold text-[#222522]">{product.category?.name}</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-[#e3e5e1]">
                <span className="text-[#747a70]">Brand</span>
                <span className="font-semibold text-[#222522]">{product.brand?.name || "ClickCart"}</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-[#e3e5e1]">
                <span className="text-[#747a70]">SKU</span>
                <span className="font-semibold font-mono text-[#222522]">{product.sku}</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-[#e3e5e1]">
                <span className="text-[#747a70]">Payment Methods</span>
                <span className="font-semibold text-[#222522]">Card, PayPal &amp; COD</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-[#e3e5e1]">
                <span className="text-[#747a70]">Returns</span>
                <span className="font-semibold text-[#222522]">30 Days from Delivery</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-[#e3e5e1]">
                <span className="text-[#747a70]">Delivery</span>
                <span className="font-semibold text-[#222522]">2–4 Business Days</span>
              </div>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-8">
              <div className="rounded-xl border border-[#e3e5e1] bg-[#f9faf8] p-6">
                <h2 className="font-bold text-base text-[#222522] mb-1">Write a Review</h2>
                <p className="text-xs text-[#747a70] mb-4">
                  Share your experience with other ClickCart shoppers.
                </p>

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= reviewRating
                              ? "fill-amber-500 text-amber-500"
                              : "text-[#e3e5e1]"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-bold text-[#222522]">
                      {reviewRating} / 5
                    </span>
                  </div>

                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Write your review here..."
                    className="w-full rounded-xl border border-[#e3e5e1] bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#e60012]/30"
                  />

                  <Button type="submit" size="sm" isLoading={isSubmittingReview} className="gap-2">
                    <Send className="h-3.5 w-3.5" />
                    <span>Submit Review</span>
                  </Button>
                </form>
              </div>

              <div className="space-y-4">
                {localReviews.map((rev) => (
                  <div key={rev.id} className="p-5 rounded-xl border border-[#e3e5e1] bg-white space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-[#fff1f2] flex items-center justify-center text-[#d80f1e] font-bold text-xs uppercase">
                          {rev.userName[0]}
                        </div>
                        <div>
                          <span className="font-bold text-sm text-[#222522] block">
                            {rev.userName}
                          </span>
                          <span className="text-xs text-[#747a70]">{rev.date}</span>
                        </div>
                      </div>
                      <div className="flex items-center text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-[#747a70]">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="rounded-xl bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-extrabold text-[#222522]">
              You May Also Like
            </h2>
            <Link
              href={product.category?.slug ? `/category/${product.category.slug}` : "/products"}
              className="text-xs sm:text-sm font-semibold text-[#d80f1e] hover:underline"
            >
              More in {product.category?.name}
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.slice(0, 4).map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
