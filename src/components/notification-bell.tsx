"use client";

import { Bell, BellOff, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFcm } from "@/hooks/use-fcm";
import { useToast } from "@/hooks/use-toast";

export function NotificationBell() {
  const { toast } = useToast();
  const {
    permission,
    isTokenLoading,
    requestPermission,
  } = useFcm();

  const handleClick = () => {
    if (isTokenLoading) return;
    
    switch (permission) {
        case "default": // The user hasn't been asked yet.
            requestPermission();
            break;
        case "denied":
            toast({
                title: "Notifiche bloccate",
                description: "Per attivare le notifiche, devi modificare i permessi nelle impostazioni del tuo browser.",
                variant: "destructive"
            });
            break;
        case "granted":
             toast({
                title: "Notifiche già attive",
                description: "Sei già iscritto per ricevere le notifiche degli eventi.",
            });
            break;
    }
  }

  const renderIcon = () => {
    if (isTokenLoading) {
      return <LoaderCircle className="h-8 w-8 animate-spin" />;
    }
    if (permission === "granted") {
      return <Bell className="h-8 w-8" />;
    }
    return <BellOff className="h-8 w-8" />;
  };

  return (
    <Button
        variant="ghost"
        size="icon"
        onClick={handleClick}
        disabled={isTokenLoading}
        className="text-foreground/80 hover:text-primary transition-colors disabled:opacity-50"
        aria-label="Gestisci Notifiche"
    >
        {renderIcon()}
    </Button>
  );
}
