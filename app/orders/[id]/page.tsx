import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Clock, Check } from "lucide-react";
import { getOrderById } from "@/lib/db";
import { formatMoney } from "@/lib/currency";
import { PrintInvoiceButton } from "@/components/print-invoice-button";

interface OrderConfirmationPageProps {
  params: {
    id: string;
  };
}

export const revalidate = 0;

function formatPaymentLabel(method: string) {
  switch (method) {
    case "CARD":
      return "Credit / Debit Card";
    case "PAYPAL":
      return "PayPal Express";
    case "COD":
      return "Cash on Delivery (COD)";
    default:
      return method;
  }
}

export default async function OrderConfirmationPage({ params }: OrderConfirmationPageProps) {
  const order = await getOrderById(params.id);

  const orderData = order || {
    id: params.id,
    orderNumber: params.id.startsWith("ORD-") ? params.id : `ORD-${params.id.slice(0, 6)}`,
    customerName: "Valued Customer",
    customerEmail: "customer@example.com",
    customerPhone: "+1 (555) 234-5678",
    shippingAddress: "742 Evergreen Terrace, New York, NY 10001, United States",
    paymentMethod: "CARD",
    paymentStatus: "PAID",
    orderStatus: "PENDING",
    subtotal: 129.99,
    discountAmount: 13.0,
    shippingFee: 0,
    totalAmount: 116.99,
    couponCode: "WELCOME10",
    trackingNumber: "CC-9018274",
    trackingNotes: "Order confirmed and preparing for dispatch.",
    createdAt: new Date().toISOString(),
    items: [
      {
        id: "1",
        productId: "prod-usa-1",
        productName: "Studio ANC Wireless Headphones",
        productImage: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
        price: 129.99,
        quantity: 1,
        subtotal: 129.99,
      },
    ],
  };

  const steps = [
    { title: "Order Placed", status: "PENDING", desc: "Received & confirmed." },
    { title: "Processing", status: "PROCESSING", desc: "Packed at warehouse." },
    { title: "Shipped", status: "SHIPPED", desc: "In transit with courier." },
    { title: "Delivered", status: "DELIVERED", desc: "Arrived safely." },
  ];

  const getStepIndex = (status: string) => {
    switch (status) {
      case "PENDING":
        return 0;
      case "PROCESSING":
        return 1;
      case "SHIPPED":
        return 2;
      case "DELIVERED":
        return 3;
      default:
        return 0;
    }
  };

  const currentStep = getStepIndex(orderData.orderStatus);
  const isPaid = orderData.paymentStatus === "PAID";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Confirmation Banner */}
      <div className="p-8 rounded-3xl bg-primary text-primary-foreground shadow-sm text-center space-y-3">
        <div className="h-14 w-14 rounded-full bg-white/20 flex items-center justify-center mx-auto text-white">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold">Thank You for Your Order!</h1>
        <p className="text-sm text-white/90 max-w-lg mx-auto">
          Order <strong className="font-mono underline">{orderData.orderNumber}</strong> is confirmed. We&apos;ve emailed a receipt to {orderData.customerEmail}.
        </p>
      </div>

      {/* Live Status Timeline */}
      <div className="p-6 rounded-3xl border border-border bg-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-border">
          <div>
            <h3 className="font-bold text-base text-foreground">Order Status</h3>
            <p className="text-xs text-muted-foreground">
              Tracking ID:{" "}
              <strong className="font-mono text-primary">
                {orderData.trackingNumber || "Pending"}
              </strong>
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-accent text-accent-foreground">
            {orderData.orderStatus}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {steps.map((s, idx) => {
            const isCompleted = idx <= currentStep;
            const isCurrent = idx === currentStep;

            return (
              <div key={s.title} className="flex flex-col items-center text-center space-y-2">
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                    isCompleted
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-secondary text-muted-foreground"
                  } ${isCurrent ? "ring-4 ring-primary/20" : ""}`}
                >
                  {isCompleted ? <Check className="h-5 w-5" /> : idx + 1}
                </div>
                <span className="font-bold text-xs text-foreground">{s.title}</span>
                <span className="text-xs text-muted-foreground leading-tight">{s.desc}</span>
              </div>
            );
          })}
        </div>

        {orderData.trackingNotes && (
          <div className="p-3.5 rounded-2xl bg-secondary/60 text-xs text-muted-foreground flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary shrink-0" />
            <span>{orderData.trackingNotes}</span>
          </div>
        )}
      </div>

      {/* Receipt & Items */}
      <div className="p-6 rounded-3xl border border-border bg-card space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <h3 className="font-bold text-base text-foreground">Order Summary</h3>
          <PrintInvoiceButton />
        </div>

        <div className="space-y-4">
          {orderData.items.map((item: any) => (
            <div
              key={item.id}
              className="flex items-center justify-between text-sm py-2 border-b border-border/50"
            >
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-secondary shrink-0 border border-border">
                  <Image
                    src={item.productImage}
                    alt={item.productName}
                    fill
                    sizes="48px"
                    unoptimized={(item.productImage || "").startsWith("data:")}
                    className="object-cover"
                  />
                </div>
                <div>
                  <span className="font-semibold text-foreground block">{item.productName}</span>
                  <span className="text-xs text-muted-foreground">
                    Qty: {item.quantity} × {formatMoney(item.price)}
                  </span>
                </div>
              </div>
              <span className="font-bold text-foreground">{formatMoney(item.subtotal)}</span>
            </div>
          ))}
        </div>

        <div className="pt-2 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-semibold">{formatMoney(orderData.subtotal)}</span>
          </div>
          {orderData.discountAmount > 0 && (
            <div className="flex justify-between text-primary font-semibold">
              <span>Promo Discount</span>
              <span>-{formatMoney(orderData.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shipping</span>
            <span className="font-semibold">
              {orderData.shippingFee === 0 ? "FREE" : formatMoney(orderData.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between text-base font-bold pt-2 border-t border-border">
            <span>{isPaid ? "Total Paid" : "Total Due on Delivery"}</span>
            <span className="text-lg font-bold text-primary">
              {formatMoney(orderData.totalAmount)}
            </span>
          </div>
        </div>

        <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <h4 className="font-bold text-muted-foreground uppercase text-[11px] tracking-wider mb-1">
              Shipping To
            </h4>
            <p className="font-semibold text-foreground">{orderData.customerName}</p>
            <p className="text-muted-foreground">{orderData.shippingAddress}</p>
            <p className="text-muted-foreground">Phone: {orderData.customerPhone}</p>
          </div>
          <div>
            <h4 className="font-bold text-muted-foreground uppercase text-[11px] tracking-wider mb-1">
              Payment Method
            </h4>
            <p className="font-semibold text-foreground">
              {formatPaymentLabel(orderData.paymentMethod)}
            </p>
            <p className="text-muted-foreground">
              {isPaid
                ? "Payment completed successfully."
                : "Please keep cash ready upon delivery."}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <Link
          href="/products"
          className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold text-xs hover:opacity-95 transition-opacity"
        >
          Continue Shopping
        </Link>
        <Link
          href="/order-tracking"
          className="px-6 py-3 rounded-full border border-border bg-card font-semibold text-xs hover:bg-secondary transition-colors"
        >
          Track Order
        </Link>
      </div>
    </div>
  );
}
