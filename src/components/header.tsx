"use client";

import Link from "next/link";
import { Logo } from "@/components/icons";

export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="fixed top-0 z-50 w-full border-b border-white/5 bg-black/20 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold font-headline tracking-tighter text-white">
          <Logo className="w-8 h-8" />
          <span className="hidden sm:inline">FAN EVENTI</span>
        </Link>
        <div className="ml-auto flex items-center gap-4">
           {children}
        </div>
      </div>
    </header>
  );
}