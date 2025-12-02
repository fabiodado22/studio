"use client";

import { useEffect, useState } from "react";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { useFCM } from "@/hooks/use-fcm";
import { Button } from "@/components/ui/button";
import { Download, LoaderCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function InstallPwaButton() {
  const { installPrompt, handleInstall: handlePwaInstall } = usePwaInstall();
  const { 
    permission, 
    requestPermission, 
    isTokenLoading, 
    subscribe, 
    isSubscribed 
  } = useFCM();
  const [isStandalone, setIsStandalone] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsStandalone(true);
    }
  }, []);

  const handleInstallAndSubscribe = async () => {
    setIsProcessing(true);

    // Gestisci l'installazione della PWA se disponibile
    if (installPrompt) {
      await handlePwaInstall();
    }

    // Gestisci l'iscrizione alle notifiche
    if (permission === 'default' && !isSubscribed) {
      const granted = await requestPermission();
      if (granted) {
        await subscribe();
        toast({
          title: 'Notifiche attivate!',
          description: 'Riceverai avvisi per i nuovi eventi.',
        });
      } else {
        toast({
          title: 'Permesso negato',
          description: 'Non hai concesso il permesso per le notifiche.',
          variant: 'destructive',
        });
      }
    } else if (permission === 'granted' && !isSubscribed) {
       await subscribe();
        toast({
          title: 'Notifiche attivate!',
          description: 'Riceverai avvisi per i nuovi eventi.',
        });
    }

    setIsProcessing(false);
  };
  
  // Se l'app è già installata e l'utente è già iscritto, non mostrare il pulsante.
  if (isStandalone && isSubscribed) {
    return null;
  }
  
  const isLoading = isTokenLoading || isProcessing;
  const buttonText = isStandalone ? 'Attiva Notifiche' : 'Installa App';
  const isDisabled = (!installPrompt && !isStandalone) && (permission !== 'default' || isSubscribed);


  return (
    <Button 
      variant="outline" 
      onClick={handleInstallAndSubscribe}
      disabled={isLoading || isDisabled}
      aria-label={buttonText}
    >
      {isLoading ? (
        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Download className="mr-2 h-4 w-4" />
      )}
      {buttonText}
    </Button>
  );
}
