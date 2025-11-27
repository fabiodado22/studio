"use client";

import Link from "next/link";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons";
import { LoaderCircle, LogIn, UserCog } from "lucide-react";
import { InstallPwaButton } from "./install-pwa-button";

export function Header() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/"); // Redirect to home after logout
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="w-4/5 mx-auto flex h-14 items-center">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold font-headline text-primary">
          <Logo />
          <span>FAN EVENTI</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
           <InstallPwaButton />
          {isUserLoading ? (
            <LoaderCircle className="animate-spin" />
          ) : user && !user.isAnonymous ? (
            <>
              <Button variant="ghost" asChild>
                <Link href="/admin">
                  <UserCog className="mr-2" />
                  Admin
                </Link>
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <Button asChild>
              <Link href="/login">
                <LogIn className="mr-2" />
                Login
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
