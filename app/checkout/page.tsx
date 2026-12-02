"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ShieldCheck,
  ArrowLeft,
  CreditCard,
  Wallet,
  Banknote,
  Lock,
  Tag,
  Check,
  X,
} from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { useCurrencyStore } from "@/stores/currency-store";
import { useRegionStore } from "@/stores/region-store";
import { formatMoney } from "@/lib/currency";
import { calculateShippingFee } from "@/lib/shipping";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type PaymentMethodOption = "CARD" | "PAYPAL" | "COD";

const USA_CITIES = [
  "New York, NY",
  "Los Angeles, CA",
  "Chicago, IL",
  "Houston, TX",
  "Phoenix, AZ",
  "Miami, FL",
  "Seattle, WA",
  "Boston, MA",
  "Austin, TX",
  "Denver, CO",
];

const UK_CITIES = [
  "London",
  "Manchester",
  "Birmingham",
  "Leeds",
  "Glasgow",
  "Liverpool",
  "Bristol",
  "Edinburgh",
  "Sheffield",
  "Oxford",
];

function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const {
    items,
    getSubtotal,
    getTotal,
    discountAmount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    clearCart,
  } = useCartStore();
  const { currency } = useCurrencyStore();
  const region = useRegionStore((s) => s.region) || "USA";
  const isUK = region === "UK";
  const citiesList = isUK ? UK_CITIES : USA_CITIES;

  // Shipping form state
  const [fullName, setFullName] = React.useState(session?.user?.name || "");
  const [email, setEmail] = React.useState(session?.user?.email || "");
  const [phone, setPhone] = React.useState(isUK ? "+44 " : "+1 ");
  const [street, setStreet] = React.useState("");
  const [city, setCity] = React.useState(citiesList[0]);
  const [postalCode, setPostalCode] = React.useState(isUK ? "SW1A 1AA" : "10001");

  // Payment method state
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethodOption>("CARD");
  const [cardName, setCardName] = React.useState("");
  const [cardNumber, setCardNumber] = React.useState("");
  const [cardExpiry, setCardExpiry] = React.useState("");
  const [cardCvc, setCardCvc] = React.useState("");
  const [paypalEmail, setPaypalEmail] = React.useState("");

  // Coupon state
  const [couponInput, setCouponInput] = React.useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = React.useState(false);

  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    setCity(isUK ? UK_CITIES[0] : USA_CITIES[0]);
    setPostalCode(isUK ? "SW1A 1AA" : "10001");
    setPhone(isUK ? "+44 " : "+1 ");
  }, [isUK]);

  React.useEffect(() => {
    if (session?.user) {
      if (session.user.name) setFullName((prev) => prev || session.user?.name || "");
      if (session.user.email) setEmail((prev) => prev || session.user?.email || "");
    }
  }, [session]);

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
        toast.success(`Coupon applied! Saved ${formatMoney(data.discount, currency)}`);
        setCouponInput("");
      } else {
        toast.error(data.message || "Invalid coupon code");
      }
    } catch {
      toast.error("Could not validate coupon right now.");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || !email.trim() || !phone.trim() || !street.trim()) {
      toast.error("Please fill in all required shipping address fields.");
      return;
    }

    if (paymentMethod === "CARD") {
      const digits = cardNumber.replace(/\s/g, "");
      if (!cardName.trim() || digits.length < 13 || cardExpiry.length < 4 || cardCvc.length < 3) {
        toast.error("Please enter valid card details (Card Number, MM/YY, CVC, and Name).");
        return;
      }
    }

    if (paymentMethod === "PAYPAL" && !paypalEmail.trim().includes("@")) {
      toast.error("Please enter your PayPal email address.");
      return;
    }

    if (items.length === 0) {
      toast.error("Your bag is empty.");
      router.push("/products");
      return;
    }

    setIsSubmitting(true);

    const orderPayload = {
      userId: (session?.user as any)?.id || null,
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      shippingAddress: `${street.trim()}, ${city}, ${
        isUK ? "United Kingdom" : "United States"
      } (${isUK ? "Postcode" : "ZIP"}: ${postalCode.trim()})`,
      paymentMethod,
      paymentStatus: paymentMethod === "COD" ? "PENDING" : "PAID",
      subtotal,
      discountAmount,
      shippingFee,
      totalAmount: grandTotal,
      couponCode: appliedCoupon?.code || null,
      items: items.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        productImage: item.product.images[0],
        price: item.product.salePrice || item.product.price,
        quantity: item.quantity,
        subtotal: (item.product.salePrice || item.product.price) * item.quantity,
      })),
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const order = await response.json();

      if (!response.ok) {
        toast.error(order?.error || "Order failed, please try again");
        return;
      }

      clearCart();
      toast.success("Order confirmed! Redirecting...");
      router.push(`/orders/${order.orderNumber || order.id}`);
    } catch (error) {
      console.error("Order submission error:", error);
      toast.error("Order failed, please try again");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Your bag is currently empty.</h2>
        <p className="text-sm text-muted-foreground">Add items before heading to checkout.</p>
        <Button onClick={() => router.push("/products")}>Browse Products</Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Bar + Simple Progress */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <Link
          href="/cart"
          className="text-xs font-semibold text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Bag
        </Link>

        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="text-muted-foreground">1. Bag</span>
          <span className="text-border">/</span>
          <span className="font-bold text-primary">2. Shipping &amp; Payment</span>
          <span className="text-border">/</span>
          <span className="text-muted-foreground">3. Confirmation</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Shipping + Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Shipping Form */}
          <div className="p-6 sm:p-7 rounded-3xl border border-border bg-card space-y-5">
            <div>
              <h1 className="text-xl font-bold text-foreground">
                1. Delivery Details ({isUK ? "🇬🇧 UK" : "🇺🇸 USA"})
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Where should we ship your order?
              </p>
            </div>

            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Full Name *
                  </label>
                  <Input
                    required
                    placeholder="Alex Morgan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Email for Receipt *
                  </label>
                  <Input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Phone Number *
                  </label>
                  <Input
                    required
                    placeholder={isUK ? "+44 7700 900123" : "+1 555 123 4567"}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    City *
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    {citiesList.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Street Address *
                  </label>
                  <Input
                    required
                    placeholder={
                      isUK
                        ? "221B Baker Street, Marylebone"
                        : "742 Evergreen Terrace, Apt 4B"
                    }
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    {isUK ? "Postcode" : "ZIP Code"} *
                  </label>
                  <Input
                    required
                    placeholder={isUK ? "SW1A 1AA" : "10001"}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                  />
                </div>
              </div>
            </form>
          </div>

          {/* 2. Payment Method Selector */}
          <div className="p-6 sm:p-7 rounded-3xl border border-border bg-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-foreground">2. Payment Method</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Choose how you want to pay
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                <Lock className="h-3.5 w-3.5" /> Encrypted Checkout
              </span>
            </div>

            <div className="space-y-3">
              {/* Option A: Credit / Debit Card */}
              <div
                onClick={() => setPaymentMethod("CARD")}
                className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                  paymentMethod === "CARD"
                    ? "border-primary bg-accent/30"
                    : "border-border bg-background hover:border-muted-foreground/40"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === "CARD" ? "border-primary" : "border-muted-foreground/40"
                      }`}
                    >
                      {paymentMethod === "CARD" && (
                        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                      )}
                    </div>
                    <CreditCard className="h-5 w-5 text-primary" />
                    <div>
                      <span className="text-sm font-bold text-foreground block">
                        Credit or Debit Card
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Visa, Mastercard, American Express
                      </span>
                    </div>
                  </div>
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-foreground">
                    Instant
                  </span>
                </div>

                {paymentMethod === "CARD" && (
                  <div
                    className="mt-4 pt-4 border-t border-border/80 space-y-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div>
                      <label className="block text-xs font-semibold text-foreground mb-1">
                        Name on Card
                      </label>
                      <Input
                        placeholder="Alex Morgan"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-foreground mb-1">
                        Card Number
                      </label>
                      <Input
                        inputMode="numeric"
                        placeholder="4242 4242 4242 4242"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-foreground mb-1">
                          Expiry (MM/YY)
                        </label>
                        <Input
                          inputMode="numeric"
                          placeholder="08/28"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-foreground mb-1">
                          CVC
                        </label>
                        <Input
                          inputMode="numeric"
                          placeholder="123"
                          maxLength={4}
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Option B: PayPal Express */}
              <div
                onClick={() => setPaymentMethod("PAYPAL")}
                className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                  paymentMethod === "PAYPAL"
                    ? "border-primary bg-accent/30"
                    : "border-border bg-background hover:border-muted-foreground/40"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === "PAYPAL"
                          ? "border-primary"
                          : "border-muted-foreground/40"
                      }`}
                    >
                      {paymentMethod === "PAYPAL" && (
                        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                      )}
                    </div>
                    <Wallet className="h-5 w-5 text-sky-600" />
                    <div>
                      <span className="text-sm font-bold text-foreground block">
                        PayPal / Express Wallet
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Fast 1-click checkout with your PayPal email
                      </span>
                    </div>
                  </div>
                </div>

                {paymentMethod === "PAYPAL" && (
                  <div
                    className="mt-4 pt-4 border-t border-border/80"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <label className="block text-xs font-semibold text-foreground mb-1">
                      PayPal Account Email
                    </label>
                    <Input
                      type="email"
                      placeholder="your-paypal@example.com"
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                    />
                  </div>
                )}
              </div>

              {/* Option C: Cash on Delivery */}
              <div
                onClick={() => setPaymentMethod("COD")}
                className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                  paymentMethod === "COD"
                    ? "border-primary bg-accent/30"
                    : "border-border bg-background hover:border-muted-foreground/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                      paymentMethod === "COD" ? "border-primary" : "border-muted-foreground/40"
                    }`}
                  >
                    {paymentMethod === "COD" && (
                      <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                    )}
                  </div>
                  <Banknote className="h-5 w-5 text-[#d80f1e]" />
                  <div>
                    <span className="text-sm font-bold text-foreground block">
                      Cash on Delivery (COD)
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Pay in cash when your package arrives at your door
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-secondary/60 text-xs text-muted-foreground flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
              <span>
                Buyer Protection included. Easy 30-day returns on every order.
              </span>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 sm:p-7 rounded-3xl border border-border bg-card space-y-5 sticky top-28">
            <h3 className="font-bold text-base text-foreground pb-3 border-b border-border">
              Order Summary ({items.reduce((acc, i) => acc + i.quantity, 0)} items)
            </h3>

            <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => {
                const price = item.product.salePrice || item.product.price;
                return (
                  <div key={item.product.id} className="flex items-center gap-3 text-sm">
                    <div className="relative h-14 w-14 rounded-xl overflow-hidden bg-secondary/40 shrink-0 border border-border">
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.name}
                        fill
                        sizes="56px"
                        unoptimized={(item.product.images[0] || "").startsWith("data:")}
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate text-xs sm:text-sm">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-bold text-foreground text-xs sm:text-sm">
                      {formatMoney(price * item.quantity, currency)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Inline Promo Code Box */}
            <div className="pt-3 border-t border-border space-y-2">
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-accent text-accent-foreground text-xs">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" />
                    <span className="font-bold">{appliedCoupon.code}</span>
                    <span>(-{formatMoney(discountAmount, currency)})</span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="p-1 hover:bg-background/50 rounded"
                    aria-label="Remove promo code"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      type="text"
                      placeholder="Promo code (e.g. WELCOME10)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="uppercase text-xs pl-8 h-9"
                    />
                    <Tag className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <Button type="submit" size="sm" variant="outline" isLoading={isApplyingCoupon}>
                    Apply
                  </Button>
                </form>
              )}
            </div>

            <div className="pt-3 border-t border-border space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold">{formatMoney(subtotal, currency)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-primary font-semibold">
                  <span>Promo Discount</span>
                  <span>-{formatMoney(discountAmount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-semibold">
                  {shippingFee === 0 ? (
                    <span className="text-primary font-bold">FREE</span>
                  ) : (
                    formatMoney(shippingFee, currency)
                  )}
                </span>
              </div>
              <div className="pt-3 border-t border-border flex justify-between items-baseline text-base font-bold">
                <span>Total</span>
                <span className="text-2xl font-bold text-foreground">
                  {formatMoney(grandTotal, currency)}
                </span>
              </div>
            </div>

            <Button
              form="checkout-form"
              type="submit"
              size="lg"
              isLoading={isSubmitting}
              className="w-full gap-2 shadow-sm"
            >
              {paymentMethod === "COD" ? (
                <>
                  <Banknote className="h-4 w-4" />
                  <span>Place Order (Pay on Delivery)</span>
                </>
              ) : paymentMethod === "PAYPAL" ? (
                <>
                  <Wallet className="h-4 w-4" />
                  <span>Pay {formatMoney(grandTotal, currency)} with PayPal</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  <span>Pay {formatMoney(grandTotal, currency)} &amp; Place Order</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
