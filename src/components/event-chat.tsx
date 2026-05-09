
"use client";

import { useState, useEffect, useRef } from "react";
import { useUser, useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, Timestamp } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import type { Event, ChatMessage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoaderCircle, Send, ArrowLeft } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { cn } from "@/lib/utils";

interface EventChatProps {
  event: Event;
  onOpenPrivateChat: (otherUser: { id: string; name: string }) => void;
  onClose: () => void;
}

const UserAvatar = ({ name, onClick }: { name: string; onClick?: () => void }) => {
    const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    const getAvatarColor = (name: string) => {
        let hash = 0;
        for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
        return `hsl(${hash % 360}, 40%, 30%)`;
    }
    const avatarContent = (
        <Avatar className={cn("h-8 w-8 border border-white/10", onClick && "cursor-pointer hover:scale-105 transition-transform")}>
            <AvatarFallback style={{ backgroundColor: getAvatarColor(name) }} className="text-[10px] font-black text-white/80">{getInitials(name)}</AvatarFallback>
        </Avatar>
    );
    return onClick ? <button onClick={onClick} className="shrink-0">{avatarContent}</button> : <div className="shrink-0">{avatarContent}</div>;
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
    if (!isUserLoading && !user) signInAnonymously(auth).catch(console.error);
  }, [user, isUserLoading, auth]);

  useEffect(() => {
      if (event.chatMode === 'anonymous') { setDisplayName("Anonimo"); return; }
      if (user) {
          const storedName = localStorage.getItem(`chat-displayName-${event.id}-${user.uid}`);
          const storedTimestamp = localStorage.getItem(`chat-nameTimestamp-${event.id}-${user.uid}`);
          if (storedName) {
            const chatResetTimestamp = event.chatResetAt as Timestamp | undefined;
            if (chatResetTimestamp && storedTimestamp) {
                if (chatResetTimestamp.toDate() > new Date(parseInt(storedTimestamp, 10))) {
                    localStorage.removeItem(`chat-displayName-${event.id}-${user.uid}`);
                    setDisplayName(null);
                    return;
                }
            }
            setDisplayName(storedName);
          }
      }
  }, [user, event]);

  useEffect(() => {
    if (scrollAreaRef.current) setTimeout(() => scrollAreaRef.current?.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' }), 100);
  }, [messages]);

  const handleJoinChat = (e: React.FormEvent) => {
    e.preventDefault();
    const name = (e.target as any).displayName.value.trim();
    if (name && user) {
        setIsJoining(true);
        setDisplayName(name);
        localStorage.setItem(`chat-displayName-${event.id}-${user.uid}`, name);
        localStorage.setItem(`chat-nameTimestamp-${event.id}-${user.uid}`, Date.now().toString());
        setIsJoining(false);
    }
  };
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !user || !displayName || !newMessage.trim()) return;
    setIsSending(true);
    addDocumentNonBlocking(collection(firestore, `events/${event.id}/messages`), {
        eventId: event.id, userId: user.uid, displayName, text: newMessage.trim(), createdAt: serverTimestamp(),
    });
    setNewMessage("");
    setIsSending(false);
  };

  if (isUserLoading || !user) return <div className="flex items-center justify-center h-full"><LoaderCircle className="animate-spin text-primary" /></div>;
  
  if (!displayName) {
    return (
        <div className="flex flex-col h-full">
            <div className="mb-6 flex items-center gap-4 border-b border-white/5 pb-6">
                <Button variant="ghost" size="icon" onClick={onClose} className="h-10 w-10 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white backdrop-blur-xl"><ArrowLeft className="h-5 w-5" /></Button>
                <div>
                    <h2 className="text-xl font-black font-headline text-white tracking-tighter uppercase leading-none">{event.name}</h2>
                    <p className="text-[9px] font-bold tracking-[0.2em] text-white/40 uppercase mt-1">SCEGLI NOME</p>
                </div>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-4">
                <form onSubmit={handleJoinChat} className="w-full max-w-sm flex flex-col gap-4">
                    <Input name="displayName" placeholder={event.chatMode === 'table' ? "Nome Tavolo" : "Il tuo nome"} required className="h-14 rounded-2xl bg-white/5 border-white/10 text-white text-center text-sm font-bold tracking-widest uppercase backdrop-blur-md" />
                    <Button type="submit" disabled={isJoining} className="h-14 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] tracking-[0.3em] uppercase backdrop-blur-xl">ENTRA</Button>
                </form>
            </div>
        </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative">
      <div className="mb-6 flex items-center gap-4 border-b border-white/5 pb-6 shrink-0">
        <Button variant="ghost" size="icon" onClick={onClose} className="h-10 w-10 rounded-full bg-transparent border border-white/10 hover:bg-white/10 text-white transition-all"><ArrowLeft className="h-5 w-5" /></Button>
        <div>
          <h2 className="text-2xl font-black font-headline text-white tracking-tighter uppercase leading-none">{event.name}</h2>
          <p className="text-[9px] font-bold tracking-[0.2em] text-white/40 uppercase mt-1">CONNESSO COME: {displayName.toUpperCase()}</p>
        </div>
      </div>
      
      <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
         <div className="flex flex-col gap-6 p-1">
          {messages?.map((msg) => {
                const isMe = msg.userId === user.uid;
                return (
                    <div key={msg.id} className={cn("flex items-end gap-3", isMe ? "flex-row-reverse" : "flex-row")}>
                        {!isMe && <UserAvatar name={msg.displayName} onClick={() => onOpenPrivateChat({ id: msg.userId, name: msg.displayName })} />}
                        <div className={cn("p-4 rounded-3xl max-w-[80%] backdrop-blur-md border", isMe ? "bg-white/10 border-white/20 rounded-br-none text-white" : "bg-white/5 border-white/5 rounded-bl-none text-white/90")}>
                            {!isMe && <p className="text-[9px] font-black tracking-widest text-primary uppercase mb-1">{msg.displayName}</p>}
                            <p className="text-sm font-medium leading-relaxed break-words">{msg.text}</p>
                        </div>
                  </div>
                );
            })}
        </div>
      </ScrollArea>

      <form onSubmit={handleSendMessage} className="flex w-full items-center gap-3 pt-6 border-t border-white/5 mt-4 shrink-0">
        <Input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Scrivi..." disabled={isSending} className="h-14 rounded-2xl bg-white/5 border-white/10 text-white px-6 text-sm font-medium focus:bg-white/10 backdrop-blur-md" />
        <Button type="submit" size="icon" disabled={isSending || !newMessage.trim()} className="h-14 w-14 rounded-2xl bg-white/10 border border-white/10 hover:bg-white/20 text-white shrink-0">
            {isSending ? <LoaderCircle className="animate-spin h-5 w-5" /> : <Send className="h-5 w-5" />}
        </Button>
      </form>
    </div>
  );
}
