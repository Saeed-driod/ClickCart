import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { getProducts, getCategories, getBrands } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { ProductsFilter } from "@/components/products-filter";
import { ProductSortSelect } from "@/components/product-sort-select";
import { ChevronLeft, ChevronRight, PackageX } from "lucide-react";
import { SITE_URL, SITE_NAME } from "@/lib/site";

interface ProductsPageProps {
  searchParams: {
    search?: string;
    category?: string;
    brand?: string;
    region?: string;
    minPrice?: string;
    maxPrice?: string;
    rating?: string;
    inStock?: string;
    featured?: string;
    deals?: string;
    sort?: "price-asc" | "price-desc" | "newest" | "rating" | "popular";
    page?: string;
  };
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: ProductsPageProps): Promise<Metadata> {
  const categoryName = searchParams.category
    ? searchParams.category.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
    : "";
  const title = categoryName
    ? `Shop ${categoryName} | ${SITE_NAME}`
    : `All Products Catalog | ${SITE_NAME}`;
  const description = categoryName
    ? `Browse curated ${categoryName} products at ${SITE_NAME} across the USA and UK.`
    : `Explore the full catalog of curated electronics, fashion, home & kitchen, beauty, sports, toys, books, and groceries at ${SITE_NAME}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/products`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/products`,
      siteName: SITE_NAME,
      type: "website",
      images: [
        {
          url: `${SITE_URL}/og-image.png`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}/og-image.png`],
    },
  };
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const page = Number(searchParams.page) || 1;
  const limit = 20;

  const cookieStore = cookies();
  const regionCookie = cookieStore.get("clickcart_region")?.value;
  const activeRegion =
    searchParams.region === "UK" || searchParams.region === "USA"
      ? searchParams.region
      : regionCookie === "UK"
      ? "UK"
      : "USA";

  const [categories, brands, result] = await Promise.all([
    getCategories(),
    getBrands(),
    getProducts({
      search: searchParams.search,
      category: searchParams.category,
      brand: searchParams.brand,
      region: activeRegion,
      minPrice: searchParams.minPrice ? Number(searchParams.minPrice) : undefined,
      maxPrice: searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined,
      rating: searchParams.rating ? Number(searchParams.rating) : undefined,
      inStock: searchParams.inStock === "true",
      featured: searchParams.featured === "true" ? true : undefined,
      isFlashDeal: searchParams.deals === "true" ? true : undefined,
      sort: searchParams.sort || "newest",
      page,
      limit,
    }),
  ]);

  const { products, total, totalPages, currentPage } = result;
  const currentCategory = categories.find((c) => c.slug === searchParams.category);

  const createPageUrl = (newPage: number) => {
    const params = new URLSearchParams(searchParams as Record<string, string>);
    params.set("page", String(newPage));
    return `/products?${params.toString()}`;
  };

  return (
    <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Header Card */}
      <div className="rounded-xl bg-white p-5 sm:p-6">
        <nav className="text-xs text-[#747a70] mb-2 flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#222522]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#222522] font-medium">Shop</span>
          {currentCategory && (
            <>
              <span>/</span>
              <span className="text-[#d80f1e] font-semibold">{currentCategory.name}</span>
            </>
          )}
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#222522] tracking-tight">
              {searchParams.search
                ? `Results for "${searchParams.search}"`
                : currentCategory
                ? `${activeRegion === "UK" ? "🇬🇧" : "🇺🇸"} ${currentCategory.name}`
                : `${activeRegion === "UK" ? "🇬🇧 UK" : "🇺🇸 USA"} Marketplace`}
            </h1>
            <p className="text-xs sm:text-sm text-[#747a70] mt-0.5">
              {total} {total === 1 ? "item" : "items"} available
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#747a70]">Sort:</span>
            <React.Suspense fallback={null}>
              <ProductSortSelect currentSort={searchParams.sort || "newest"} />
            </React.Suspense>
          </div>
        </div>

        {/* Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pt-4 mt-4 border-t border-[#e3e5e1]">
          <Link
            href={`/products?region=${activeRegion}`}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
              !searchParams.category
                ? "bg-[#e60012] text-white border-[#e60012]"
                : "bg-white border-[#e3e5e1] text-[#222522] hover:border-[#d80f1e]"
            }`}
          >
            All
          </Link>
          {categories.map((cat) => {
            const isActive = searchParams.category === cat.slug;
            return (
              <Link
                key={cat.id}
                href={`/products?region=${activeRegion}&category=${cat.slug}`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                  isActive
                    ? "bg-[#e60012] text-white border-[#e60012]"
                    : "bg-white border-[#e3e5e1] text-[#222522] hover:border-[#d80f1e]"
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        <React.Suspense
          fallback={
            <div className="hidden lg:block w-60 h-96 bg-white animate-pulse rounded-xl shrink-0" />
          }
        >
          <ProductsFilter categories={categories} brands={brands} />
        </React.Suspense>

        <div className="flex-1 rounded-xl bg-white p-5 sm:p-6">
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl border border-dashed border-[#e3e5e1]">
              <div className="h-14 w-14 rounded-2xl bg-[#f5f6f5] flex items-center justify-center text-[#747a70] mb-4">
                <PackageX className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-[#222522]">No products found</h3>
              <p className="text-sm text-[#747a70] max-w-sm mt-1 mb-6">
                We couldn&apos;t find any items matching your selected filters. Try resetting to view all items.
              </p>
              <Link
                href={`/products?region=${activeRegion}`}
                className="px-6 py-2.5 rounded-full bg-[#e60012] text-white text-xs font-semibold hover:bg-[#c80010] transition-colors"
              >
                Show All Products
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
                {products.map((product, idx) => (
                  <ProductCard key={product.id} product={product} priority={idx < 2} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 pt-6 border-t border-[#e3e5e1] flex items-center justify-center gap-2">
                  <Link
                    href={createPageUrl(Math.max(1, currentPage - 1))}
                    aria-disabled={currentPage <= 1}
                    className={`h-9 px-3.5 rounded-full border border-[#cbd0c8] bg-white flex items-center gap-1 text-xs font-semibold ${
                      currentPage <= 1 ? "pointer-events-none opacity-40" : "hover:bg-[#f5f6f5]"
                    }`}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Prev</span>
                  </Link>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                      .map((p, idx, arr) => {
                        const prev = arr[idx - 1];
                        return (
                          <React.Fragment key={p}>
                            {prev && p - prev > 1 && (
                              <span className="px-2 text-xs text-[#747a70]">...</span>
                            )}
                            <Link
                              href={createPageUrl(p)}
                              className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                                p === currentPage
                                  ? "bg-[#e60012] text-white shadow-sm"
                                  : "border border-[#cbd0c8] bg-white hover:bg-[#f5f6f5] text-[#222522]"
                              }`}
                            >
                              {p}
                            </Link>
                          </React.Fragment>
                        );
                      })}
                  </div>

                  <Link
                    href={createPageUrl(Math.min(totalPages, currentPage + 1))}
                    aria-disabled={currentPage >= totalPages}
                    className={`h-9 px-3.5 rounded-full border border-[#cbd0c8] bg-white flex items-center gap-1 text-xs font-semibold ${
                      currentPage >= totalPages
                        ? "pointer-events-none opacity-40"
                        : "hover:bg-[#f5f6f5]"
                    }`}
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
