import Link from "next/link";
import { Logo } from "@/components/icons";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold font-headline text-primary">
          <Logo className="h-6 w-6" />
          <span>Eventastic</span>
        </Link>
      </div>
    </header>
  );
}
