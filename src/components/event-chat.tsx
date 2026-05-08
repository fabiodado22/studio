"use client";

import { useState, useEffect, useRef } from "react";
import { useUser, useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, Timestamp, doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import type { Event, ChatMessage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoaderCircle, Send, Heart, ArrowLeft } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { cn } from "@/lib/utils";

interface EventChatProps {
  event: Event;
  onOpenPrivateChat: (otherUser: { id: string; name: string }) => void;
  onClose: () => void;
}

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
        return `hsl(${h}, 40%, 30%)`;
    }

    const avatarContent = (
        <Avatar className={cn("h-8 w-8 border border-white/10", onClick && "cursor-pointer hover:scale-105 transition-transform")}>
            <AvatarFallback style={{ backgroundColor: getAvatarColor(name) }} className="text-[10px] font-black text-white/80">
                {getInitials(name)}
            </AvatarFallback>
        </Avatar>
    );
    
    if (onClick) {
        return <button onClick={onClick} className="shrink-0">{avatarContent}</button>;
    }

    return <div className="shrink-0">{avatarContent}</div>;
};


export function EventChat({ event, onOpenPrivateChat, onClose }: EventChatProps) {
  const { user, isUserLoading } = useUser();
  const { firestore, auth } = useFirebase();
  
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const messagesCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'events', event.id, 'messages'), orderBy('createdAt', 'asc'));
  }, [firestore, event.id]);

  const { data: messages, isLoading: isLoadingMessages } = useCollection<Omit<ChatMessage, 'id'>>(messagesCollection);

  useEffect(() => {
    if (!isUserLoading && !user) {
      signInAnonymously(auth).catch((error) => {
        console.error("Anonymous sign-in failed:", error);
      });
    }
  }, [user, isUserLoading, auth]);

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
            const chatResetTimestamp = event.chatResetAt as Timestamp | undefined;
            if (chatResetTimestamp && storedTimestamp) {
                const nameSetAt = new Date(parseInt(storedTimestamp, 10));
                if (chatResetTimestamp.toDate() > nameSetAt) {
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

  useEffect(() => {
    if (scrollAreaRef.current) {
        setTimeout(() => {
             if (scrollAreaRef.current) {
                scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
             }
        }, 100);
    }
  }, [messages]);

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
    addDocumentNonBlocking(messagesColRef, messageData);

    setNewMessage("");
    setIsSending(false);
  };

  const handleLike = async (messageId: string, currentLikes: string[]) => {
    if (!firestore || !user) return;

    const messageRef = doc(firestore, 'events', event.id, 'messages', messageId);
    const userHasLiked = currentLikes.includes(user.uid);

    try {
        if (userHasLiked) {
            await updateDoc(messageRef, { likes: arrayRemove(user.uid) });
        } else {
            await updateDoc(messageRef, { likes: arrayUnion(user.uid) });
        }
    } catch (error) {
        console.error("Error updating likes:", error);
    }
  };

  if (isUserLoading || !user) {
    return <div className="flex items-center justify-center h-full"><LoaderCircle className="animate-spin text-primary" /></div>;
  }
  
  if (!displayName) {
    const placeholder = event.chatMode === 'table' ? "Nome Tavolo" : "Il tuo nome";
    const title = event.chatMode === 'table' ? "ENTRA NEL TAVOLO" : "ENTRA IN CHAT";

    return (
        <div className="flex flex-col h-full">
            <div className="mb-6 flex items-center gap-4 border-b border-white/5 pb-6">
                <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={onClose}
                    className="h-10 w-10 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white backdrop-blur-xl transition-all"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h2 className="text-xl font-black font-headline text-white tracking-tighter uppercase leading-none">{event.name}</h2>
                    <p className="text-[9px] font-bold tracking-[0.2em] text-white/40 uppercase mt-1">SCEGLI NOME</p>
                </div>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-4">
                <div className="mb-10 text-center">
                    <h2 className="text-3xl font-black font-headline text-white tracking-tighter uppercase mb-2">{title}</h2>
                    <p className="text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase">Inserisci un identificativo per chattare</p>
                </div>
                <form onSubmit={handleJoinChat} className="w-full max-w-sm flex flex-col gap-4">
                    <Input 
                        name="displayName" 
                        placeholder={placeholder} 
                        required 
                        className="h-14 rounded-2xl bg-white/5 border-white/10 text-white text-center text-sm font-bold tracking-widest uppercase"
                    />
                    <Button 
                        type="submit" 
                        disabled={isJoining}
                        className="h-14 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] tracking-[0.3em] uppercase backdrop-blur-xl transition-all shadow-xl"
                    >
                        {isJoining ? <LoaderCircle className="animate-spin" /> : "ENTRA"}
                    </Button>
                </form>
            </div>
        </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex items-center gap-4 border-b border-white/5 pb-6">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onClose}
          className="h-10 w-10 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white backdrop-blur-xl transition-all"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-2xl font-black font-headline text-white tracking-tighter uppercase leading-none">{event.name}</h2>
          <p className="text-[9px] font-bold tracking-[0.2em] text-white/40 uppercase mt-1">
            {event.chatMode === 'anonymous' ? "CHAT ANONIMA" : `CONNESSO COME: ${displayName.toUpperCase()}`}
          </p>
        </div>
      </div>
      
      <ScrollArea className="flex-1 my-2 pr-4" ref={scrollAreaRef}>
         <div className="flex flex-col gap-6 p-1">
          {isLoadingMessages ? (
            <div className="flex justify-center items-center py-20">
                <LoaderCircle className="animate-spin text-white/20" />
            </div>
          ) : messages && messages.length > 0 ? (
            messages.map((msg) => {
                const userHasLiked = msg.likes?.includes(user.uid) ?? false;
                const likeCount = msg.likes?.length ?? 0;
                const isMe = msg.userId === user.uid;

                return (
                    <div key={msg.id} className={cn("flex items-end gap-3", isMe ? "flex-row-reverse" : "flex-row")}>
                        {!isMe && (
                          <UserAvatar 
                              name={msg.displayName} 
                              onClick={() => onOpenPrivateChat({ id: msg.userId, name: msg.displayName })}
                          />
                        )}
                        <div className={cn(
                            "group relative p-4 rounded-3xl max-w-[80%] transition-all",
                            isMe 
                              ? "bg-white/10 backdrop-blur-md border border-white/20 rounded-br-none text-white" 
                              : "bg-white/5 backdrop-blur-sm border border-white/5 rounded-bl-none text-white/90"
                        )}>
                            {!isMe && <p className="text-[9px] font-black tracking-widest text-primary uppercase mb-1">{msg.displayName}</p>}
                            <p className="text-sm font-medium leading-relaxed break-words">{msg.text}</p>
                            
                            <div className={cn(
                              "flex items-center gap-1 mt-2",
                              isMe ? "justify-end" : "justify-start"
                            )}>
                                <button 
                                  onClick={() => handleLike(msg.id, msg.likes || [])}
                                  className={cn(
                                    "flex items-center gap-1.5 px-2 py-1 rounded-full border transition-all",
                                    userHasLiked 
                                      ? "bg-primary/20 border-primary/30 text-primary" 
                                      : "bg-white/5 border-white/10 text-white/30 hover:text-white/60"
                                  )}
                                >
                                    <Heart className={cn("h-3 w-3", userHasLiked ? "fill-primary" : "")} />
                                    {likeCount > 0 && <span className="text-[10px] font-black">{likeCount}</span>}
                                </button>
                            </div>
                        </div>
                  </div>
                );
            })
          ) : (
            <div className="text-center py-20 opacity-20">
              <p className="text-xs font-bold tracking-[0.3em] uppercase">Inizia la conversazione...</p>
            </div>
          )}
        </div>
      </ScrollArea>

      <form onSubmit={handleSendMessage} className="flex w-full items-center gap-3 pt-6 border-t border-white/5 mt-4">
        <Input 
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Scrivi..."
            disabled={isSending}
            className="h-14 rounded-2xl bg-white/5 border-white/10 text-white px-6 text-sm font-medium focus:bg-white/10 transition-colors"
        />
        <Button 
          type="submit" 
          size="icon" 
          disabled={isSending || !newMessage.trim()}
          className="h-14 w-14 rounded-2xl bg-white/10 border border-white/10 hover:bg-white/20 text-white shadow-xl flex-shrink-0"
        >
            {isSending ? <LoaderCircle className="animate-spin h-5 w-5" /> : <Send className="h-5 w-5" />}
        </Button>
      </form>
    </div>
  );
}
