"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  ShoppingBag,
  ShoppingCart,
  Heart,
  User,
  Search,
  Menu,
  X,
  Package,
  LogOut,
  ChevronDown,
  Truck,
} from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useRegionStore } from "@/stores/region-store";
import { RegionSwitcher } from "@/components/region-selector-modal";

const NAV_CATEGORIES = [
  { name: "All Departments", slug: "" },
  { name: "Electronics", slug: "electronics" },
  { name: "Fashion", slug: "fashion" },
  { name: "Home & Kitchen", slug: "home-kitchen" },
  { name: "Beauty & Care", slug: "beauty" },
  { name: "Sports & Fitness", slug: "sports" },
  { name: "Toys & Games", slug: "toys" },
  { name: "Books", slug: "books" },
  { name: "Groceries", slug: "groceries" },
];

export function Navbar() {
  const router = useRouter();
  const { data: session } = useSession();

  const totalCartItems = useCartStore((state) => state.getTotalItems());
  const openDrawer = useCartStore((state) => state.openDrawer);
  const wishlistItems = useWishlistStore((state) => state.items);
  const region = useRegionStore((state) => state.region);
  const activeRegion = region || "USA";

  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedDept, setSelectedDept] = React.useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = React.useState(false);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("search");
      const cat = params.get("category");
      if (q) setSearchQuery(q);
      if (cat) setSelectedDept(cat);
    }
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("region", activeRegion);
    if (selectedDept) params.set("category", selectedDept);
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    router.push(`/products?${params.toString()}`);
    setMobileMenuOpen(false);
  };

  const getCategoryHref = (slug: string) =>
    slug ? `/products?region=${activeRegion}&category=${slug}` : `/products?region=${activeRegion}`;

  return (
    <header className="sticky top-0 z-50 w-full shadow-[0_2px_6px_rgba(0,0,0,0.06)]">
      {/* EveryMarket Signature Crimson Red Top Bar */}
      <div className="bg-[#d80f1e] text-white">
        <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 lg:gap-5 py-3 lg:min-h-[82px]">
            {/* Brand Lockup */}
            <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
              <div className="h-9 w-9 rounded-xl bg-white text-[#d80f1e] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  ClickCart
                </span>
                <span className="text-[10px] font-medium text-white/85 tracking-wide">
                  {activeRegion === "UK" ? "UK Market · GBP (£)" : "US Market · USD ($)"}
                </span>
              </div>
            </Link>

            {/* Signature White Pill Search Bar with Department Select (Desktop) */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex flex-1 min-w-[240px] max-w-2xl h-[42px] items-center overflow-hidden rounded-full bg-white text-[#292b29] shadow-sm"
            >
              <select
                aria-label="Search department"
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="h-full w-[140px] shrink-0 border-0 border-r border-[#dddddd] bg-[#f4f4f2] pl-3.5 pr-2 text-xs font-medium text-[#292b29] focus:outline-none cursor-pointer"
              >
                {NAV_CATEGORIES.map((c) => (
                  <option key={c.name} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>

              <input
                type="search"
                placeholder={`Search ClickCart ${activeRegion}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 min-w-0 h-full px-4 border-0 outline-none bg-white text-sm text-[#292b29] placeholder:text-[#747a70]"
              />

              <button
                type="submit"
                className="flex items-center justify-center gap-1.5 h-[34px] m-1 px-4 rounded-full border-[1.5px] border-[#e60012] bg-white text-[#e60012] hover:bg-[#e60012] hover:text-white text-xs sm:text-sm font-bold whitespace-nowrap transition-colors"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Search</span>
              </button>
            </form>

            {/* Right Utility Links */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              {/* Region Switcher */}
              <RegionSwitcher />

              {/* Track Order */}
              <Link
                href="/order-tracking"
                className="hidden xl:inline-flex items-center gap-2 text-xs font-bold text-white hover:underline whitespace-nowrap"
              >
                <Truck className="h-5 w-5 shrink-0" />
                <span className="leading-tight">
                  Track your
                  <br />
                  order
                </span>
              </Link>

              {/* Wishlist */}
              <Link
                href="/wishlist"
                className="relative p-1.5 rounded-full text-white hover:bg-white/10 transition-colors"
                title="Wishlist"
                aria-label="Wishlist"
              >
                <Heart className="h-5 w-5" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] px-1 items-center justify-center rounded-full bg-white text-[#d80f1e] text-[11px] font-bold leading-none">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>

              {/* Account */}
              <div className="relative">
                {session ? (
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-full hover:bg-white/10 transition-colors text-white"
                  >
                    <User className="h-5 w-5" />
                    <span className="hidden sm:block text-left text-[11px] leading-tight">
                      <span className="opacity-90 block">Hello, {session.user?.name?.split(" ")[0]}</span>
                      <strong className="text-xs font-bold">Your account</strong>
                    </span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <Link
                    href="/auth/signin"
                    className="flex items-center gap-2 px-1.5 py-1 rounded-lg hover:bg-white/10 transition-colors text-white"
                  >
                    <User className="h-5 w-5 shrink-0" />
                    <span className="hidden sm:block text-left text-[11px] leading-tight whitespace-nowrap">
                      <span className="opacity-90 block">Hello, sign in</span>
                      <strong className="text-xs font-bold">Your account</strong>
                    </span>
                  </Link>
                )}

                {userDropdownOpen && session && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setUserDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#e3e5e1] bg-white text-[#222522] shadow-xl z-50 py-2 text-sm">
                      <div className="px-4 py-2 border-b border-[#e3e5e1]">
                        <p className="font-bold truncate">{session.user?.name}</p>
                        <p className="text-xs text-[#747a70] truncate">{session.user?.email}</p>
                      </div>

                      <Link
                        href="/account"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-[#f5f6f5] transition-colors"
                      >
                        <User className="h-4 w-4 text-[#747a70]" />
                        <span>Your account</span>
                      </Link>

                      <Link
                        href="/account#orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-[#f5f6f5] transition-colors"
                      >
                        <Package className="h-4 w-4 text-[#747a70]" />
                        <span>Orders</span>
                      </Link>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          signOut({ callbackUrl: "/" });
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-[#d80f1e] hover:bg-[#fff1f2] text-left border-t border-[#e3e5e1] mt-1 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Cart Icon with White Circle Red Counter */}
              <button
                onClick={openDrawer}
                className="relative flex items-center gap-2 p-1.5 rounded-lg text-white hover:bg-white/10 transition-colors"
                title="Shopping Cart"
                aria-label="Open shopping cart"
              >
                <div className="relative">
                  <ShoppingCart className="h-6 w-6" />
                  <span className="absolute -top-2 -right-2 flex h-[18px] min-w-[18px] px-1 items-center justify-center rounded-full bg-white text-[#d80f1e] text-[11px] font-bold leading-none shadow-sm">
                    {totalCartItems}
                  </span>
                </div>
                <span className="hidden sm:inline text-sm font-bold">Cart</span>
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-1.5 rounded-lg text-white hover:bg-white/10"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="md:hidden pb-3">
            <form
              onSubmit={handleSearchSubmit}
              className="flex h-10 items-center overflow-hidden rounded-full bg-white text-[#292b29]"
            >
              <input
                type="search"
                placeholder={`Search ClickCart ${activeRegion}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 h-full px-4 border-0 outline-none text-sm bg-white"
              />
              <button
                type="submit"
                className="h-8 m-1 px-4 rounded-full bg-[#e60012] text-white text-xs font-bold"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Crisp White Sub-Nav Department Bar */}
      <nav
        aria-label="Discover departments"
        className="hidden md:block bg-white border-b border-[#e3e5e1] text-[#252923]"
      >
        <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 min-h-[46px] overflow-x-auto whitespace-nowrap">
            {NAV_CATEGORIES.map((cat, idx) => (
              <Link
                key={cat.name}
                href={getCategoryHref(cat.slug)}
                className={`text-sm hover:text-[#d80f1e] transition-colors shrink-0 ${
                  idx === 0 ? "font-bold" : "font-normal"
                }`}
              >
                {cat.name}
              </Link>
            ))}
            <Link
              href={`/products?region=${activeRegion}&deals=true`}
              className="text-sm font-semibold text-[#d80f1e] hover:underline shrink-0 ml-auto"
            >
              Flash Deals
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Nav */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#e3e5e1] bg-white text-[#222522] px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 gap-2 text-sm">
            {NAV_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={getCategoryHref(cat.slug)}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-[#f5f6f5] font-medium"
              >
                {cat.name}
              </Link>
            ))}
            <Link
              href="/order-tracking"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-[#fff1f2] text-[#d80f1e] font-bold col-span-2"
            >
              Track Your Order
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
