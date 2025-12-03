"use client";

import { Bell, BellOff, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFcm } from "@/hooks/use-fcm";
import { useToast } from "@/hooks/use-toast";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function NotificationBell() {
  const { toast } = useToast();
  const {
    permission,
    isTokenLoading,
    requestPermission,
  } = useFcm();

  const getTooltipText = () => {
    switch (permission) {
        case "granted":
            return "Sei iscritto alle notifiche!";
        case "denied":
            return "Le notifiche sono bloccate. Abilitale nelle impostazioni del browser.";
        default:
            return "Clicca per attivare le notifiche sugli eventi";
    }
  }

  const handleClick = () => {
    if (isTokenLoading) return;
    
    switch (permission) {
        case "prompt":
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

  return (
     <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
            <Button
                variant="ghost"
                size="icon"
                onClick={handleClick}
                disabled={isTokenLoading}
                className="text-foreground/80 hover:text-primary transition-colors disabled:opacity-50"
                aria-label="Gestisci Notifiche"
            >
                {isTokenLoading ? (
                    <LoaderCircle className="h-8 w-8 animate-spin" />
                ) : permission === "granted" ? (
                    <Bell className="h-8 w-8" />
                ) : (
                    <BellOff className="h-8 w-8" />
                )}
            </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{getTooltipText()}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
