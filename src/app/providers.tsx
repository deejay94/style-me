"use client";

import { StoreProvider } from "@/lib/store";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <TooltipProvider>{children}</TooltipProvider>
    </StoreProvider>
  );
}
