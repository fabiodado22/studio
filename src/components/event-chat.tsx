"use client";

import { useState, useEffect, useRef } from "react";
import { useUser, useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, Timestamp, doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import type { Event, ChatMessage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { LoaderCircle, Send, Heart } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { cn } from "@/lib/utils";

interface EventChatProps {
  event: Event;
  onOpenPrivateChat: (otherUser: { id: string; name: string }) => void;
}

// Genera un avatar colorato in base all'ID utente
const UserAvatar = ({ name, onClick }: { name: string; onClick?: () => void }) => {
    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }
    const getAvatarColor = (name: string) => {
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        const h = hash % 360;
        return `hsl(${h}, 60%, 80%)`;
    }

    const avatarContent = (
        <Avatar className={cn(onClick && "cursor-pointer")}>
            <AvatarFallback style={{ backgroundColor: getAvatarColor(name) }}>
                {getInitials(name)}
            </AvatarFallback>
        </Avatar>
    );
    
    if (onClick) {
        return <button onClick={onClick}>{avatarContent}</button>;
    }

    return avatarContent;
};


export function EventChat({ event, onOpenPrivateChat }: EventChatProps) {
  const { user, isUserLoading } = useUser();
  const { firestore, auth } = useFirebase();
  const { toast } = useToast();
  
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Collezione dei messaggi
  const messagesCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'events', event.id, 'messages'), orderBy('createdAt', 'asc'));
  }, [firestore, event.id]);

  const { data: messages, isLoading: isLoadingMessages } = useCollection<Omit<ChatMessage, 'id'>>(messagesCollection);

  // Effettua il login anonimo se l'utente non è loggato
  useEffect(() => {
    if (!isUserLoading && !user) {
      signInAnonymously(auth).catch((error) => {
        console.error("Anonymous sign-in failed:", error);
        toast({
          variant: "destructive",
          title: "Errore di autenticazione",
          description: "Impossibile partecipare alla chat. Riprova.",
        });
      });
    }
  }, [user, isUserLoading, auth, toast]);

  // Controlla se l'utente ha già un displayName, o se la chat è anonima
  useEffect(() => {
      if (event.chatMode === 'anonymous') {
        setDisplayName("Anonimo");
        return;
      }
      if (user) {
          const nameKey = `chat-displayName-${event.id}-${user.uid}`;
          const nameTimestampKey = `chat-nameTimestamp-${event.id}-${user.uid}`;
          
          const storedName = localStorage.getItem(nameKey);
          const storedTimestamp = localStorage.getItem(nameTimestampKey);
          
          if (storedName) {
            // Check if the chat has been reset since the name was stored
            const chatResetTimestamp = event.chatResetAt as Timestamp | undefined;
            if (chatResetTimestamp && storedTimestamp) {
                const nameSetAt = new Date(parseInt(storedTimestamp, 10));
                if (chatResetTimestamp.toDate() > nameSetAt) {
                    // Chat has been reset, clear the stored name
                    localStorage.removeItem(nameKey);
                    localStorage.removeItem(nameTimestampKey);
                    setDisplayName(null);
                    return;
                }
            }
            setDisplayName(storedName);
          }
      }
  }, [user, event]);

  // Scrolla fino in fondo quando arrivano nuovi messaggi
  useEffect(() => {
    if (scrollAreaRef.current) {
        setTimeout(() => {
             if (scrollAreaRef.current) {
                scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
             }
        }, 100);
    }
  }, [messages]);

  // Gestisce l'ingresso in chat quando non è anonima
  const handleJoinChat = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const input = form.elements.namedItem("displayName") as HTMLInputElement;
    const name = input.value.trim();

    if (name && user) {
        setIsJoining(true);
        setDisplayName(name);
        const nameKey = `chat-displayName-${event.id}-${user.uid}`;
        const nameTimestampKey = `chat-nameTimestamp-${event.id}-${user.uid}`;
        localStorage.setItem(nameKey, name);
        localStorage.setItem(nameTimestampKey, Date.now().toString());
        setIsJoining(false);
    }
  };
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !user || !displayName || !newMessage.trim()) return;

    setIsSending(true);

    const messageData = {
        eventId: event.id,
        userId: user.uid,
        displayName: displayName,
        text: newMessage.trim(),
        createdAt: serverTimestamp(),
    };
    
    const messagesColRef = collection(firestore, `events/${event.id}/messages`);
    await addDocumentNonBlocking(messagesColRef, messageData);

    setNewMessage("");
    setIsSending(false);
  };

  const handleLike = async (messageId: string, currentLikes: string[]) => {
    if (!firestore || !user) return;

    const messageRef = doc(firestore, 'events', event.id, 'messages', messageId);
    const userHasLiked = currentLikes.includes(user.uid);

    try {
        if (userHasLiked) {
            await updateDoc(messageRef, {
                likes: arrayRemove(user.uid)
            });
        } else {
            await updateDoc(messageRef, {
                likes: arrayUnion(user.uid)
            });
        }
    } catch (error) {
        console.error("Error updating likes:", error);
        toast({
            variant: "destructive",
            title: "Errore",
            description: "Impossibile aggiornare il like. Riprova."
        });
    }
  };

  // Se l'utente non è ancora loggato (nemmeno anonimamente)
  if (isUserLoading || !user) {
    return <div className="flex items-center justify-center h-full"><LoaderCircle className="animate-spin" /></div>;
  }
  
  // Se l'utente non ha ancora impostato un nome per questa chat (e la chat non è anonima)
  if (!displayName) {
    const placeholder = event.chatMode === 'table' ? "Nome del tuo tavolo" : "Il tuo nome";
    const title = event.chatMode === 'table' ? "Entra nella chat del tavolo" : "Entra nella chat";
    const description = event.chatMode === 'table' ? "Inserisci il nome del tuo tavolo per chattare con gli altri." : "Inserisci il tuo nome per partecipare alla conversazione.";

    return (
        <div className="flex flex-col items-center justify-center h-full p-4">
             <DialogHeader className="mb-8 text-center">
                <DialogTitle className="text-2xl">{title}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleJoinChat} className="w-full max-w-sm flex items-center gap-2">
                <Input name="displayName" placeholder={placeholder} required />
                <Button type="submit" disabled={isJoining}>
                    {isJoining ? <LoaderCircle className="animate-spin" /> : "Entra"}
                </Button>
            </form>
        </div>
    );
  }

  // Interfaccia principale della chat
  return (
    <>
      <DialogHeader>
        <DialogTitle>{event.name} - Chat</DialogTitle>
        <DialogDescription>
            {event.chatMode === 'anonymous' 
                ? "Stai partecipando in modo anonimo." 
                : `Sei in chat come: `
            }
            {event.chatMode !== 'anonymous' && <span className="font-bold">{displayName}</span>}
        </DialogDescription>
      </DialogHeader>
      
      <ScrollArea className="flex-1 my-4 pr-4" ref={scrollAreaRef}>
         <div className="flex flex-col gap-4 p-1">
          {isLoadingMessages ? (
            <div className="flex justify-center items-center h-full">
                <LoaderCircle className="animate-spin text-muted-foreground" />
            </div>
          ) : messages && messages.length > 0 ? (
            messages.map((msg) => {
                const userHasLiked = msg.likes?.includes(user.uid) ?? false;
                const likeCount = msg.likes?.length ?? 0;

                return (
                    <div key={msg.id} className={cn("flex items-start gap-3", msg.userId === user.uid ? "flex-row-reverse" : "")}>
                        <UserAvatar 
                            name={msg.displayName} 
                            onClick={msg.userId !== user.uid ? () => onOpenPrivateChat({ id: msg.userId, name: msg.displayName }) : undefined}
                        />
                        <div className={cn(
                            "p-3 rounded-lg max-w-[75%]",
                            msg.userId === user.uid ? "bg-primary text-primary-foreground" : "bg-muted"
                        )}>
                            <p className="font-bold text-sm">{msg.displayName}</p>
                            <p className="text-base break-words">{msg.text}</p>
                            <div className="flex items-center gap-1 mt-2">
                                <Button variant="ghost" size="icon" className="h-6 w-6 group" onClick={() => handleLike(msg.id, msg.likes || [])}>
                                    <Heart className={cn("h-4 w-4 transition-colors text-muted-foreground group-hover:text-destructive", userHasLiked ? "fill-destructive text-destructive" : "")} />
                                </Button>
                                {likeCount > 0 && <span className="text-xs text-muted-foreground font-medium">{likeCount}</span>}
                            </div>
                        </div>
                  </div>
                );
            })
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <p>Nessun messaggio ancora. Inizia tu la conversazione!</p>
            </div>
          )}
        </div>
      </ScrollArea>

      <form onSubmit={handleSendMessage} className="flex w-full items-center space-x-2 pt-4 border-t">
        <Input 
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Scrivi un messaggio..."
            disabled={isSending}
        />
        <Button type="submit" size="icon" disabled={isSending || !newMessage.trim()}>
            {isSending ? <LoaderCircle className="animate-spin" /> : <Send />}
        </Button>
      </form>
    </>
  );
}
