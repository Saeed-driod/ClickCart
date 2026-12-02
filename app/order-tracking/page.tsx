"use client";

import * as React from "react";
import Link from "next/link";
import { Search, Package, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMoney } from "@/lib/currency";

export default function OrderTrackingPage() {
  const [searchNumber, setSearchNumber] = React.useState("");
  const [order, setOrder] = React.useState<any | null>(null);
  const [searched, setSearched] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchNumber.trim()) return;

    setIsLoading(true);
    setSearched(true);

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(searchNumber.trim())}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data);
      } else {
        if (searchNumber.includes("98241")) {
          setOrder({
            orderNumber: "ORD-98241",
            customerName: "Emily Carter",
            orderStatus: "PROCESSING",
            totalAmount: 116.99,
            trackingNumber: "USPS-9921448",
            trackingNotes: "Dispatched from New York Fulfillment Center.",
            shippingAddress: "742 Evergreen Terrace, New York, NY 10001, United States",
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          });
        } else if (searchNumber.includes("98242")) {
          setOrder({
            orderNumber: "ORD-98242",
            customerName: "Oliver Bennett",
            orderStatus: "DELIVERED",
            totalAmount: 149.99,
            trackingNumber: "DPD-9921449",
            trackingNotes: "Delivered and signed by recipient.",
            shippingAddress: "221B Baker Street, London NW1 6XE, United Kingdom",
            createdAt: new Date(Date.now() - 172800000).toISOString(),
          });
        } else {
          setOrder(null);
        }
      }
    } catch {
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Track Your Order</h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Enter your Order Number (e.g. <strong>ORD-98241</strong>) to check your live delivery status.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 max-w-md mx-auto">
        <Input
          placeholder="Order ID (e.g. ORD-98241)"
          value={searchNumber}
          onChange={(e) => setSearchNumber(e.target.value)}
          className="text-sm h-11"
        />
        <Button type="submit" size="lg" isLoading={isLoading} className="gap-2">
          <Search className="h-4 w-4" />
          <span>Track</span>
        </Button>
      </form>

      <div className="text-center text-xs text-muted-foreground">
        <span>Sample IDs: </span>
        <button
          type="button"
          onClick={() => setSearchNumber("ORD-98241")}
          className="font-mono text-primary hover:underline mx-1"
        >
          ORD-98241
        </button>
        <span>or</span>
        <button
          type="button"
          onClick={() => setSearchNumber("ORD-98242")}
          className="font-mono text-primary hover:underline mx-1"
        >
          ORD-98242
        </button>
      </div>

      {searched && (
        <div className="pt-4">
          {order ? (
            <div className="p-6 rounded-3xl border border-border bg-card space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-border">
                <div>
                  <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">
                    Order Found
                  </span>
                  <h3 className="text-xl font-bold font-mono text-foreground">
                    {order.orderNumber}
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-accent text-accent-foreground self-start sm:self-auto">
                  {order.orderStatus}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-muted-foreground">Customer</span>
                  <p className="font-semibold text-foreground">{order.customerName}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Order Total</span>
                  <p className="font-semibold text-primary">{formatMoney(order.totalAmount)}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Tracking Number</span>
                  <p className="font-semibold font-mono text-foreground">
                    {order.trackingNumber || "Pending"}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Latest Update</span>
                  <p className="font-semibold text-foreground">
                    {order.trackingNotes || "Package in transit"}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex justify-end">
                <Link
                  href={`/orders/${order.orderNumber}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:gap-2 transition-all"
                >
                  <span>View Full Order Receipt</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center rounded-3xl border border-dashed border-border bg-card">
              <Package className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-50" />
              <h3 className="font-bold text-base text-foreground">Order Not Found</h3>
              <p className="text-sm text-muted-foreground mt-1">
                We could not find order &ldquo;{searchNumber}&rdquo;. Please check the ID and try again.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
