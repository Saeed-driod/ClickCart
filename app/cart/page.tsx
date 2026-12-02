"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  Tag,
  ShieldCheck,
  Check,
  X,
} from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { useCurrencyStore } from "@/stores/currency-store";
import { formatMoney } from "@/lib/currency";
import {
  FREE_SHIPPING_THRESHOLD,
  calculateShippingFee,
} from "@/lib/shipping";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    removeItem,
    updateQuantity,
    appliedCoupon,
    discountAmount,
    applyCoupon,
    removeCoupon,
    getSubtotal,
    getTotal,
    clearCart,
  } = useCartStore();

  const { currency } = useCurrencyStore();
  const [couponInput, setCouponInput] = React.useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = React.useState(false);

  const subtotal = getSubtotal();
  const shippingFee = calculateShippingFee(subtotal, items.length > 0);
  const grandTotal = getTotal(shippingFee);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setIsApplyingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data = await res.json();

      if (data.valid) {
        applyCoupon(data.coupon, data.discount);
        toast.success(`Coupon applied! You saved ${formatMoney(data.discount, currency)}`);
        setCouponInput("");
      } else {
        toast.error(data.message || "Invalid coupon code");
      }
    } catch {
      const code = couponInput.trim().toUpperCase();
      if (code === "WELCOME10") {
        if (subtotal < 20) {
          toast.error(`Minimum order for WELCOME10 is ${formatMoney(20, currency)}`);
        } else {
          const disc = Math.min(Number((subtotal * 0.1).toFixed(2)), 50);
          applyCoupon(
            {
              id: "1",
              code: "WELCOME10",
              discountType: "PERCENTAGE",
              discountValue: 10,
              minOrderAmount: 20,
              expiryDate: new Date(),
              usedCount: 0,
              isActive: true,
            },
            disc
          );
          toast.success("Coupon WELCOME10 applied (10% off)!");
        }
      } else if (code === "CLICK20") {
        if (subtotal < 60) {
          toast.error(`Minimum order for CLICK20 is ${formatMoney(60, currency)}`);
        } else {
          const disc = Math.min(Number((subtotal * 0.2).toFixed(2)), 100);
          applyCoupon(
            {
              id: "2",
              code: "CLICK20",
              discountType: "PERCENTAGE",
              discountValue: 20,
              minOrderAmount: 60,
              expiryDate: new Date(),
              usedCount: 0,
              isActive: true,
            },
            disc
          );
          toast.success("Coupon CLICK20 applied (20% off)!");
        }
      } else if (code === "FLAT10") {
        if (subtotal < 40) {
          toast.error(`Minimum order for FLAT10 is ${formatMoney(40, currency)}`);
        } else {
          applyCoupon(
            {
              id: "3",
              code: "FLAT10",
              discountType: "FIXED",
              discountValue: 10,
              minOrderAmount: 40,
              expiryDate: new Date(),
              usedCount: 0,
              isActive: true,
            },
            10
          );
          toast.success(`Coupon FLAT10 applied (${formatMoney(10, currency)} off)!`);
        }
      } else {
        toast.error("Invalid coupon code. Try WELCOME10 or CLICK20");
      }
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="max-w-md mx-auto space-y-4">
          <div className="h-20 w-20 rounded-full bg-accent flex items-center justify-center text-primary mx-auto">
            <ShoppingBag className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Your Shopping Bag is Empty</h1>
          <p className="text-sm text-muted-foreground">
            Looks like you haven&apos;t added any products yet. Explore our latest arrivals.
          </p>
          <div className="pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:opacity-95 transition-opacity"
            >
              <span>Browse Products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between pb-6 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Shopping Bag</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Review your items and pay by Card, PayPal, or Cash on Delivery.
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-semibold text-destructive hover:underline"
        >
          Clear Bag
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => {
            const price = item.product.salePrice || item.product.price;
            const itemTotal = price * item.quantity;

            return (
              <div
                key={item.product.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-card transition-all hover:border-primary/30"
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-secondary/40 shrink-0 border border-border">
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
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="text-sm font-semibold text-foreground hover:text-primary line-clamp-1"
                    >
                      {item.product.name}
                    </Link>
                    <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                      <span>{formatMoney(price, currency)} each</span>
                      {item.product.stock <= 5 && (
                        <span className="text-[11px] text-amber-600 font-semibold">
                          (Only {item.product.stock} left)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-border">
                  <div className="flex items-center rounded-xl border border-border bg-background">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="p-2 hover:bg-secondary text-muted-foreground transition-colors rounded-l-xl"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                      className="p-2 hover:bg-secondary text-muted-foreground disabled:opacity-30 transition-colors rounded-r-xl"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[90px]">
                    <span className="text-sm font-bold text-foreground">
                      {formatMoney(itemTotal, currency)}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      removeItem(item.product.id);
                      toast.info("Item removed from bag");
                    }}
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="p-4 rounded-2xl bg-accent/50 border border-border text-xs text-foreground flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
            <span>
              {subtotal >= FREE_SHIPPING_THRESHOLD ? (
                <strong className="text-primary">
                  Your order qualifies for FREE Express Delivery!
                </strong>
              ) : (
                <span>
                  Add <strong>{formatMoney(FREE_SHIPPING_THRESHOLD - subtotal, currency)}</strong>{" "}
                  more to unlock <strong>FREE Delivery</strong>.
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-5 rounded-2xl border border-border bg-card space-y-3">
            <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
              <Tag className="h-4 w-4 text-primary" />
              <span>Promo Code</span>
            </h3>

            {appliedCoupon ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-accent text-xs text-accent-foreground">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <div>
                    <span className="font-bold">{appliedCoupon.code}</span>
                    <span className="block text-[11px]">
                      Saved {formatMoney(discountAmount, currency)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={removeCoupon}
                  className="p-1 hover:bg-background/50 rounded text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <Input
                  type="text"
                  placeholder="WELCOME10"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  className="uppercase text-xs"
                />
                <Button type="submit" size="sm" isLoading={isApplyingCoupon}>
                  Apply
                </Button>
              </form>
            )}
            <div className="text-xs text-muted-foreground">
              Try: <span className="font-mono font-semibold text-foreground">WELCOME10</span> or{" "}
              <span className="font-mono font-semibold text-foreground">CLICK20</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-border bg-card space-y-4">
            <h3 className="font-bold text-base text-foreground pb-2 border-b border-border">
              Order Summary
            </h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold text-foreground">
                  {formatMoney(subtotal, currency)}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-primary font-semibold">
                  <span>Discount</span>
                  <span>-{formatMoney(discountAmount, currency)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-semibold text-foreground">
                  {shippingFee === 0 ? (
                    <span className="text-primary font-bold text-xs">FREE</span>
                  ) : (
                    formatMoney(shippingFee, currency)
                  )}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex justify-between items-baseline">
              <div>
                <span className="text-sm font-bold text-foreground">Total</span>
                <span className="block text-[11px] text-muted-foreground">Taxes included</span>
              </div>
              <span className="text-2xl font-bold text-foreground">
                {formatMoney(grandTotal, currency)}
              </span>
            </div>

            <Button
              onClick={() => router.push("/checkout")}
              size="lg"
              className="w-full gap-2 shadow-sm"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              Pay with Card, PayPal, or Cash on Delivery.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
