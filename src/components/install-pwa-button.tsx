"use client";

import { useEffect, useState } from "react";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export function InstallPwaButton() {
  const { installPrompt, handleInstall } = usePwaInstall();
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Controlla se l'app è in esecuzione in modalità standalone (installata)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsStandalone(true);
    }
  }, []);

  // Se l'app è già installata, non mostrare il pulsante.
  if (isStandalone) {
    return null;
  }

  return (
    <Button 
      variant="outline" 
      onClick={handleInstall}
      disabled={!installPrompt}
      aria-label="Installa App"
    >
      <Download className="mr-2 h-4 w-4" />
      Installa App
    </Button>
  );
}
