"use client";

import Link from "next/link";
import { Logo } from "@/components/icons";
import { Menu } from "lucide-react";

export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="fixed top-0 z-50 w-full bg-transparent">
      <div className="container mx-auto flex h-20 items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <Logo className="w-10 h-10" />
        </Link>
        
        <div className="flex items-center gap-4">
           {children}
           <button className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/5 backdrop-blur-md text-white hover:bg-white/10 transition-colors">
              <Menu className="h-5 w-5" />
           </button>
        </div>
      </div>
    </header>
  );
}