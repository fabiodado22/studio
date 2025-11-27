"use client";

import { usePwaInstall } from "@/hooks/use-pwa-install";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export function InstallPwaButton() {
  const { installPrompt, handleInstall } = usePwaInstall();

  if (!installPrompt) {
    return null;
  }

  return (
    <Button variant="outline" onClick={handleInstall}>
      <Download className="mr-2 h-4 w-4" />
      Installa App
    </Button>
  );
}
