"use client";

import Link from "next/link";
import { Logo } from "@/components/icons";

export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="absolute top-0 z-50 w-full bg-transparent">
      <div className="container mx-auto flex h-24 md:h-28 items-center justify-center px-6 relative safe-pt">
        {/* Area per pulsanti di navigazione (es. Home) nelle sottopagine */}
        {children && (
          <div className="absolute left-6 top-1/2 -translate-y-1/2 mt-[env(safe-area-inset-top)]">
            {children}
          </div>
        )}
        
        <Link href="/" className="flex items-center transition-transform hover:scale-105">
          <Logo className="w-16 h-16 md:w-20 md:h-20" />
        </Link>
      </div>
    </header>
  );
}
