"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { useCurrencyStore } from "@/stores/currency-store";
import { formatMoney } from "@/lib/currency";
import { FREE_SHIPPING_THRESHOLD, calculateShippingFee } from "@/lib/shipping";
import { Button } from "@/components/ui/button";

export function CartDrawer() {
  const router = useRouter();
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    getSubtotal,
    discountAmount,
    getTotal,
  } = useCartStore();
  const { currency } = useCurrencyStore();

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDrawerOpen) {
        closeDrawer();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const subtotal = getSubtotal();
  const shippingFee = calculateShippingFee(subtotal, items.length > 0);
  const grandTotal = getTotal(shippingFee);
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity"
        onClick={closeDrawer}
      />

      <aside
        aria-label="Shopping Cart"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-white text-[#222522] shadow-2xl border-l border-[#e3e5e1] animate-in slide-in-from-right duration-200"
      >
        <div className="flex items-center justify-between border-b border-[#e3e5e1] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#d80f1e]" />
            <h2 className="font-display text-lg font-extrabold tracking-tight">Your Cart</h2>
            <span className="rounded-full bg-[#f5f6f5] px-2.5 py-0.5 text-xs font-bold text-[#222522]">
              {items.reduce((acc, i) => acc + i.quantity, 0)}
            </span>
          </div>
          <button
            onClick={closeDrawer}
            className="rounded-full p-2 text-[#747a70] hover:bg-[#f5f6f5] hover:text-[#222522] transition-colors"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-[#e3e5e1] bg-[#f9faf8] px-6 py-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#222522] mb-1.5">
              <Truck className="h-4 w-4 text-[#d80f1e] shrink-0" />
              {freeShippingRemaining === 0 ? (
                <span className="text-[#d80f1e] font-bold">
                  You unlocked FREE Express Delivery!
                </span>
              ) : (
                <span>
                  Add <strong>{formatMoney(freeShippingRemaining, currency)}</strong> more for{" "}
                  <strong>FREE Delivery</strong>
                </span>
              )}
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e3e5e1]">
              <div
                className="h-full rounded-full bg-[#d80f1e] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f5f6f5] text-[#747a70]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold text-[#222522]">Your cart is empty</p>
                <p className="text-sm text-[#747a70] max-w-xs">
                  Add items you love to get started with fast checkout.
                </p>
              </div>
              <Button
                onClick={() => {
                  closeDrawer();
                  router.push("/products");
                }}
              >
                Browse Products
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-[#e3e5e1]">
              {items.map((item) => {
                const price = item.product.salePrice || item.product.price;
                return (
                  <div key={item.product.id} className="flex gap-4 py-4">
                    <Link
                      href={`/products/${item.product.slug}`}
                      onClick={closeDrawer}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#e3e5e1] bg-[#f9faf8]"
                    >
                      <Image
                        src={
                          item.product.images[0] ||
                          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&q=80"
                        }
                        alt={item.product.name}
                        fill
                        sizes="80px"
                        unoptimized={(item.product.images[0] || "").startsWith("data:")}
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.product.slug}`}
                          onClick={closeDrawer}
                          className="text-sm font-semibold text-[#222522] hover:text-[#d80f1e] line-clamp-2 leading-snug"
                        >
                          {item.product.name}
                        </Link>
                        <button
                          onClick={() => removeItem(item.product.id)}
                          className="p-1 text-[#747a70] hover:text-[#d80f1e] transition-colors shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center rounded-full border border-[#e3e5e1] bg-white">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="p-1.5 text-[#747a70] hover:text-[#222522] transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            disabled={item.quantity >= item.product.stock}
                            className="p-1.5 text-[#747a70] hover:text-[#222522] disabled:opacity-30 transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-[#222522]">
                          {formatMoney(price * item.quantity, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#e3e5e1] bg-white px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#747a70]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#222522]">
                  {formatMoney(subtotal, currency)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#d80f1e] font-semibold">
                  <span>Promo Discount</span>
                  <span>-{formatMoney(discountAmount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#747a70]">
                <span>Shipping</span>
                <span className="font-semibold text-[#222522]">
                  {shippingFee === 0 ? (
                    <span className="text-[#d80f1e] font-bold">FREE</span>
                  ) : (
                    formatMoney(shippingFee, currency)
                  )}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#e3e5e1] text-base font-bold text-[#222522]">
                <span>Total</span>
                <span>{formatMoney(grandTotal, currency)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <Button
                size="lg"
                className="w-full gap-2"
                onClick={() => {
                  closeDrawer();
                  router.push("/checkout");
                }}
              >
                <span>Checkout Now</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  closeDrawer();
                  router.push("/cart");
                }}
              >
                View Cart &amp; Promo Codes
              </Button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
