"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { ShoppingBag, ArrowRight, X } from "lucide-react";
import { useRegionStore, RegionCode } from "@/stores/region-store";

export function RegionSelectorModal() {
  const router = useRouter();
  const pathname = usePathname();
  const { region, hasHydrated, setRegion } = useRegionStore();

  const isExcludedRoute = pathname.startsWith("/admin") || pathname.startsWith("/auth");

  if (!hasHydrated || region !== null || isExcludedRoute) {
    return null;
  }

  const handleSelect = (selected: RegionCode) => {
    setRegion(selected);
    if (pathname === "/products") {
      const params = new URLSearchParams(window.location.search);
      params.set("region", selected);
      params.set("page", "1");
      router.push(`/products?${params.toString()}`);
    }
    router.refresh();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-2xl border border-[#e3e5e1] bg-white p-6 sm:p-8 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200 text-[#222522]">
        <button
          onClick={() => handleSelect("USA")}
          className="absolute right-4 top-4 rounded-full p-2 text-[#747a70] hover:bg-[#f5f6f5] hover:text-[#222522] transition-colors"
          aria-label="Continue with USA Store"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-[#d80f1e] text-white flex items-center justify-center shadow-sm">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl font-extrabold text-[#222522] tracking-tight">
            Choose Your Storefront
          </h2>
          <p className="text-sm text-[#747a70] max-w-sm mx-auto">
            Select your country for dedicated products, local shipping, and currency.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            onClick={() => handleSelect("USA")}
            className="group flex flex-col items-center text-center p-5 rounded-xl border border-[#e3e5e1] bg-[#f9faf8] hover:border-[#d80f1e] hover:bg-[#fff1f2]/50 transition-all active:scale-[0.98]"
          >
            <span className="text-4xl mb-2.5" role="img" aria-label="USA Flag">
              🇺🇸
            </span>
            <span className="text-base font-bold text-[#222522] group-hover:text-[#d80f1e]">
              United States
            </span>
            <span className="text-xs text-[#747a70] mt-0.5">USD ($) Store</span>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#d80f1e]">
              Shop USA <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            onClick={() => handleSelect("UK")}
            className="group flex flex-col items-center text-center p-5 rounded-xl border border-[#e3e5e1] bg-[#f9faf8] hover:border-[#d80f1e] hover:bg-[#fff1f2]/50 transition-all active:scale-[0.98]"
          >
            <span className="text-4xl mb-2.5" role="img" aria-label="UK Flag">
              🇬🇧
            </span>
            <span className="text-base font-bold text-[#222522] group-hover:text-[#d80f1e]">
              United Kingdom
            </span>
            <span className="text-xs text-[#747a70] mt-0.5">GBP (£) Store</span>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#d80f1e]">
              Shop UK <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function RegionSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const { region, hasHydrated, setRegion } = useRegionStore();

  if (!hasHydrated) {
    return <div className="h-8 w-24 rounded-full bg-white/15 animate-pulse" />;
  }

  const activeRegion = region || "USA";

  const handleSwitch = (next: RegionCode) => {
    if (activeRegion === next) return;
    setRegion(next);
    if (pathname === "/products") {
      const params = new URLSearchParams(window.location.search);
      params.set("region", next);
      params.set("page", "1");
      router.push(`/products?${params.toString()}`);
    }
    router.refresh();
  };

  return (
    <div className="inline-flex items-center rounded-full border border-white/25 bg-white/10 p-0.5">
      <button
        onClick={() => handleSwitch("USA")}
        className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
          activeRegion === "USA"
            ? "bg-white text-[#d80f1e] shadow-sm"
            : "text-white/90 hover:text-white"
        }`}
        title="Switch to USA Store"
      >
        <span>🇺🇸</span>
        <span className="hidden sm:inline">US</span>
      </button>
      <button
        onClick={() => handleSwitch("UK")}
        className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
          activeRegion === "UK"
            ? "bg-white text-[#d80f1e] shadow-sm"
            : "text-white/90 hover:text-white"
        }`}
        title="Switch to UK Store"
      >
        <span>🇬🇧</span>
        <span className="hidden sm:inline">UK</span>
      </button>
    </div>
  );
}
