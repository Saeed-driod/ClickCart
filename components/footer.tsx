import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#151515] text-white mt-16">
      <div className="max-w-[1500px] mx-auto px-6 sm:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#d80f1e] flex items-center justify-center text-white">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <span className="font-display text-2xl font-extrabold tracking-tight text-white">
                ClickCart
              </span>
            </div>
            <p className="text-sm text-[#bfbfbf] leading-relaxed max-w-xs">
              A world of discovery.
              <br />
              For every part of your day across the USA &amp; UK.
            </p>
          </div>

          {/* Let us help */}
          <div>
            <h2 className="text-sm font-bold text-white mb-4">Let us help</h2>
            <ul className="space-y-2.5 text-[13px] text-[#dedede]">
              <li>
                <Link href="/order-tracking" className="hover:text-white transition-colors">
                  Track your order
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping cart
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-white transition-colors">
                  Saved wishlist
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  Your account
                </Link>
              </li>
            </ul>
          </div>

          {/* Shop departments */}
          <div>
            <h2 className="text-sm font-bold text-white mb-4">Shop departments</h2>
            <ul className="space-y-2.5 text-[13px] text-[#dedede]">
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  All departments
                </Link>
              </li>
              <li>
                <Link href="/category/electronics" className="hover:text-white transition-colors">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/category/fashion" className="hover:text-white transition-colors">
                  Fashion
                </Link>
              </li>
              <li>
                <Link href="/category/home-kitchen" className="hover:text-white transition-colors">
                  Home &amp; Kitchen
                </Link>
              </li>
              <li>
                <Link href="/category/beauty" className="hover:text-white transition-colors">
                  Beauty &amp; Care
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h2 className="text-sm font-bold text-white mb-4">We&apos;re here for you</h2>
            <ul className="space-y-2.5 text-[13px] text-[#dedede]">
              <li>
                <a href="mailto:support@clickcart.com" className="hover:text-white transition-colors">
                  support@clickcart.com
                </a>
              </li>
              <li>
                <a href="tel:18005550199" className="hover:text-white transition-colors">
                  +1 (800) 555-0199
                </a>
              </li>
              <li className="text-[#bfbfbf] pt-1">🇺🇸 US · USD &nbsp;|&nbsp; 🇬🇧 UK · GBP</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1500px] mx-auto px-6 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#bfbfbf]">
          <span>© {new Date().getFullYear()} ClickCart Inc. All Rights Reserved.</span>
          <span>VISA &nbsp;&nbsp; Mastercard &nbsp;&nbsp; PayPal &nbsp;&nbsp; Cash on Delivery</span>
        </div>
      </div>
    </footer>
  );
}
