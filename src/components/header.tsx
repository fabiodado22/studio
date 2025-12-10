"use client";

import Link from "next/link";
import { Logo } from "@/components/icons";
import { InstallPwaButton } from "./install-pwa-button";


export function Header({ children, showInstallButton = true }: { children?: React.ReactNode, showInstallButton?: boolean }) {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="w-4/5 mx-auto flex h-14 items-center">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold font-headline text-primary">
          <Logo />
          <span>FAN EVENTI</span>
        </Link>
        <div className="ml-auto flex items-center gap-4">
           {showInstallButton && <InstallPwaButton />}
           {children}
        </div>
      </div>
    </header>
  );
}
