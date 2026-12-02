"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function ProductSortSelect({ currentSort }: { currentSort: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", e.target.value);
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  };

  return (
    <select
      aria-label="Sort products"
      value={currentSort}
      onChange={handleChange}
      className="h-9 px-3.5 rounded-full border border-[#cbd0c8] bg-white text-xs font-semibold text-[#222522] focus:outline-none focus:ring-2 focus:ring-[#e60012]/30 cursor-pointer"
    >
      <option value="newest">Newest</option>
      <option value="popular">Popular</option>
      <option value="rating">Top Rated</option>
      <option value="price-asc">Price: Low to High</option>
      <option value="price-desc">Price: High to Low</option>
    </select>
  );
}
