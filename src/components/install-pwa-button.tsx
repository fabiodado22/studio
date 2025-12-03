"use client";

import { Button } from "@/components/ui/button";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { ArrowDownToLine, Check, LoaderCircle } from "lucide-react";

export function InstallPwaButton() {
  const { isInstallable, isInstalled, isInstalling, install } = usePwaInstall();

  if (isInstalled) {
    return (
      <Button variant="ghost" disabled>
        <Check />
        Installata
      </Button>
    );
  }
  
  const isDisabled = !isInstallable || isInstalling;

  return (
    <Button
      onClick={install}
      disabled={isDisabled}
      aria-label="Installa App"
      variant="outline"
    >
      {isInstalling ? (
        <LoaderCircle className="animate-spin" />
      ) : (
        <ArrowDownToLine />
      )}
      <span>Installa App</span>
    </Button>
  );
}
