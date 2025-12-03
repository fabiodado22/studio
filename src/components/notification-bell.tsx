"use client";

import { Bell, BellOff, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFcm } from "@/hooks/use-fcm";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function NotificationBell() {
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
    if (permission === 'prompt') {
        requestPermission();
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
                disabled={permission !== 'prompt' || isTokenLoading}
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
