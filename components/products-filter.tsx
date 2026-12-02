"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, Check } from "lucide-react";
import { CategoryItem, BrandItem } from "@/types";
import { Button } from "@/components/ui/button";
import { useRegionStore } from "@/stores/region-store";

interface ProductsFilterProps {
  categories: CategoryItem[];
  brands: BrandItem[];
}

export function ProductsFilter({ categories, brands }: ProductsFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const storeRegion = useRegionStore((s) => s.region);
  const activeRegion = searchParams.get("region") || storeRegion || "USA";
  const currencySymbol = activeRegion === "UK" ? "£" : "$";

  const selectedCategory = searchParams.get("category") || "";
  const selectedBrand = searchParams.get("brand") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const inStock = searchParams.get("inStock") === "true";

  const [localMinPrice, setLocalMinPrice] = React.useState(minPrice);
  const [localMaxPrice, setLocalMaxPrice] = React.useState(maxPrice);
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("region", activeRegion);
    params.set("page", "1");
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/products?${params.toString()}`);
  };

  const setPricePreset = (min: string, max: string) => {
    setLocalMinPrice(min);
    setLocalMaxPrice(max);
    const params = new URLSearchParams(searchParams.toString());
    params.set("region", activeRegion);
    params.set("page", "1");
    if (min) params.set("minPrice", min);
    else params.delete("minPrice");
    if (max) params.set("maxPrice", max);
    else params.delete("maxPrice");
    router.push(`/products?${params.toString()}`);
  };

  const applyPriceFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setPricePreset(localMinPrice, localMaxPrice);
  };

  const clearAllFilters = () => {
    setLocalMinPrice("");
    setLocalMaxPrice("");
    router.push(`/products?region=${activeRegion}`);
  };

  const hasActiveFilters =
    Boolean(selectedCategory) ||
    Boolean(selectedBrand) ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    inStock;

  const FilterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#e3e5e1]">
        <h3 className="font-bold text-sm flex items-center gap-2 text-[#222522]">
          <SlidersHorizontal className="h-4 w-4 text-[#d80f1e]" />
          <span>Filters</span>
        </h3>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-xs font-semibold text-[#d80f1e] hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="space-y-2">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#747a70]">
          Department
        </h4>
        <div className="space-y-1">
          <button
            onClick={() => updateParam("category", null)}
            className={`w-full text-left text-xs px-3 py-2 rounded-lg flex items-center justify-between transition-colors ${
              !selectedCategory
                ? "bg-[#fff1f2] text-[#d80f1e] font-bold"
                : "text-[#222522] hover:bg-[#f5f6f5]"
            }`}
          >
            <span>All Departments</span>
          </button>
          {categories.map((c) => {
            const isSelected = selectedCategory.toLowerCase() === c.slug.toLowerCase();
            return (
              <button
                key={c.id}
                onClick={() => updateParam("category", isSelected ? null : c.slug)}
                className={`w-full text-left text-xs px-3 py-2 rounded-lg flex items-center justify-between transition-colors ${
                  isSelected
                    ? "bg-[#fff1f2] text-[#d80f1e] font-bold"
                    : "text-[#222522] hover:bg-[#f5f6f5]"
                }`}
              >
                <span>{c.name}</span>
                {isSelected && <Check className="h-3.5 w-3.5 text-[#d80f1e]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Presets */}
      <div className="space-y-2.5">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#747a70]">
          Price ({currencySymbol})
        </h4>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setPricePreset("", "25")}
            className={`px-2.5 py-1.5 rounded-lg border text-center transition-colors ${
              minPrice === "" && maxPrice === "25"
                ? "border-[#d80f1e] bg-[#fff1f2] text-[#d80f1e] font-bold"
                : "border-[#e3e5e1] hover:bg-[#f5f6f5] text-[#222522]"
            }`}
          >
            Under {currencySymbol}25
          </button>
          <button
            type="button"
            onClick={() => setPricePreset("25", "75")}
            className={`px-2.5 py-1.5 rounded-lg border text-center transition-colors ${
              minPrice === "25" && maxPrice === "75"
                ? "border-[#d80f1e] bg-[#fff1f2] text-[#d80f1e] font-bold"
                : "border-[#e3e5e1] hover:bg-[#f5f6f5] text-[#222522]"
            }`}
          >
            {currencySymbol}25 – {currencySymbol}75
          </button>
          <button
            type="button"
            onClick={() => setPricePreset("75", "")}
            className={`px-2.5 py-1.5 rounded-lg border text-center col-span-2 transition-colors ${
              minPrice === "75" && maxPrice === ""
                ? "border-[#d80f1e] bg-[#fff1f2] text-[#d80f1e] font-bold"
                : "border-[#e3e5e1] hover:bg-[#f5f6f5] text-[#222522]"
            }`}
          >
            {currencySymbol}75 &amp; Above
          </button>
        </div>

        <form onSubmit={applyPriceFilter} className="space-y-2 pt-1">
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min"
              value={localMinPrice}
              onChange={(e) => setLocalMinPrice(e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-[#e3e5e1] bg-white text-xs"
            />
            <span className="text-xs text-[#747a70]">–</span>
            <input
              type="number"
              placeholder="Max"
              value={localMaxPrice}
              onChange={(e) => setLocalMaxPrice(e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-[#e3e5e1] bg-white text-xs"
            />
          </div>
          <Button type="submit" size="sm" variant="outline" className="w-full text-xs h-8">
            Apply Price
          </Button>
        </form>
      </div>

      {/* Brands */}
      <div className="space-y-2">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#747a70]">
          Brand
        </h4>
        <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
          {brands.map((b) => {
            const isSelected = selectedBrand.toLowerCase() === b.slug.toLowerCase();
            return (
              <button
                key={b.id}
                onClick={() => updateParam("brand", isSelected ? null : b.slug)}
                className={`w-full text-left text-xs px-3 py-1.5 rounded-lg flex items-center justify-between transition-colors ${
                  isSelected
                    ? "bg-[#fff1f2] text-[#d80f1e] font-bold"
                    : "text-[#222522] hover:bg-[#f5f6f5]"
                }`}
              >
                <span>{b.name}</span>
                {isSelected && <Check className="h-3.5 w-3.5 text-[#d80f1e]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* In Stock */}
      <div className="pt-2 border-t border-[#e3e5e1]">
        <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-[#222522]">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateParam("inStock", e.target.checked ? "true" : null)}
            className="h-4 w-4 rounded border-[#cbd0c8] accent-[#d80f1e]"
          />
          <span>In Stock Only</span>
        </label>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-60 shrink-0 rounded-xl border border-[#e3e5e1] bg-white p-5 h-fit sticky top-36">
        {FilterContent}
      </aside>

      <div className="lg:hidden flex items-center justify-between mb-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setMobileFilterOpen(true)}
          className="flex items-center gap-2 rounded-full"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filters {hasActiveFilters ? "•" : ""}</span>
        </Button>
      </div>

      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs h-full bg-white p-6 shadow-xl overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#e3e5e1] mb-4">
              <span className="font-bold text-base">Filter Products</span>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#f5f6f5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterContent}
            <div className="mt-8">
              <Button className="w-full" onClick={() => setMobileFilterOpen(false)}>
                Show Results
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
