
"use client";

import Link from "next/link";
import { Logo } from "@/components/icons";

export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="absolute top-0 z-50 w-full bg-transparent">
      <div className="container mx-auto flex h-24 md:h-32 items-center justify-center px-6 relative">
        {/* Area per pulsanti di navigazione (es. Home) nelle sottopagine */}
        {children && (
          <div className="absolute left-6 top-1/2 -translate-y-1/2">
            {children}
          </div>
        )}
        
        <Link href="/" className="flex items-center transition-transform hover:scale-105">
          <Logo className="w-20 h-20 md:w-28 md:h-28" />
        </Link>
      </div>
    </header>
  );
}
