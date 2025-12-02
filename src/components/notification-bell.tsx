'use client';

import { useState } from 'react';
import { Bell, BellRing, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useFCM } from '@/hooks/use-fcm';

export function NotificationBell() {
  const { toast } = useToast();
  const {
    permission,
    requestPermission,
    isTokenLoading,
    isSubscribed,
    subscribe,
    unsubscribe,
  } = useFCM();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubscriptionToggle = async () => {
    setIsProcessing(true);
    try {
      if (permission === 'default') {
        const granted = await requestPermission();
        if (granted) {
          await subscribe();
          toast({
            title: 'Iscrizione completata!',
            description: 'Riceverai notifiche per i nuovi eventi.',
          });
        } else {
          toast({
            title: 'Permesso negato',
            description: 'Non hai concesso il permesso di ricevere notifiche.',
            variant: 'destructive',
          });
        }
      } else if (permission === 'granted') {
        if (isSubscribed) {
          await unsubscribe();
          toast({
            title: 'Iscrizione annullata',
            description: 'Non riceverai più notifiche.',
          });
        } else {
          await subscribe();
          toast({
            title: 'Iscrizione completata!',
            description: 'Riceverai notifiche per i nuovi eventi.',
          });
        }
      } else {
        toast({
          title: 'Permesso bloccato',
          description:
            'Devi abilitare le notifiche nelle impostazioni del tuo browser.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error handling subscription:', error);
      toast({
        title: 'Errore',
        description: 'Si è verificato un errore durante la gestione dell\'iscrizione.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const isLoading = isTokenLoading || isProcessing;
  const Icon = isSubscribed ? BellRing : Bell;

  return (
    <button
      onClick={handleSubscriptionToggle}
      disabled={isLoading}
      aria-label={isSubscribed ? 'Annulla iscrizione notifiche' : 'Iscriviti alle notifiche'}
      className="text-foreground/80 hover:text-primary transition-colors disabled:opacity-50"
    >
      {isLoading ? (
        <LoaderCircle className="h-8 w-8 animate-spin" />
      ) : (
        <Icon className={`h-8 w-8 ${isSubscribed ? 'text-primary' : ''}`} />
      )}
    </button>
  );
}
