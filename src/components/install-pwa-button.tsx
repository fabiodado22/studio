"use client";

import { useEffect, useState } from "react";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { Button } from "@/components/ui/button";
import { Download, LoaderCircle } from "lucide-react";

export function InstallPwaButton() {
  const { installPrompt, handleInstall: handlePwaInstall } = usePwaInstall();
  const [isStandalone, setIsStandalone] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // Check if the app is running in standalone mode (installed)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsStandalone(true);
    }
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;

    setIsProcessing(true);
    await handlePwaInstall();
    // The prompt is consumed after use, so the button will be hidden automatically.
    setIsProcessing(false);
  };
  
  // Do not show the button if the app is already installed or if there is no prompt.
  if (isStandalone || !installPrompt) {
    return null;
  }
  
  const isLoading = isProcessing;

  return (
    <Button 
      variant="outline" 
      onClick={handleInstall}
      disabled={isLoading}
      aria-label="Installa App"
    >
      {isLoading ? (
        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Download className="mr-2 h-4 w-4" />
      )}
      Installa App
    </Button>
  );
}
