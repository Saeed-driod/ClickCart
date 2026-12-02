"use client";

import * as React from "react";
import { Printer } from "lucide-react";

export function PrintInvoiceButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground border border-border px-3 py-1.5 rounded-full transition-colors"
    >
      <Printer className="h-3.5 w-3.5" />
      <span>Print Receipt</span>
    </button>
  );
}
