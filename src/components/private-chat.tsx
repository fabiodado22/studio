
'use client';

import { useState, useEffect, useRef } from 'react';
import { useUser, useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { collection, query, serverTimestamp, orderBy, doc, setDoc, getDoc } from 'firebase/firestore';
import type { PrivateChatMessage } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LoaderCircle, Send, ArrowLeft } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback } from './ui/avatar';
import { cn } from '@/lib/utils';

interface PrivateChatViewProps {
  eventId: string;
  otherUser: { id: string; name: string };
  onClose: () => void;
}

const UserAvatar = ({ name }: { name: string }) => {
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

    return (
        <Avatar className="h-8 w-8 border border-white/10">
            <AvatarFallback style={{ backgroundColor: getAvatarColor(name) }} className="text-[10px] font-black text-white/80">
                {getInitials(name)}
            </AvatarFallback>
        </Avatar>
    );
};


export function PrivateChatView({ eventId, otherUser, onClose }: PrivateChatViewProps) {
  const { user, isUserLoading } = useUser();
  const { firestore } = useFirebase();

  const [chatId, setChatId] = useState<string | null>(null);
  const [isChatLoading, setIsChatLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [currentUserDisplayName, setCurrentUserDisplayName] = useState<string | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
        const nameKey = `chat-displayName-${eventId}-${user.uid}`;
        const storedName = localStorage.getItem(nameKey);
        if (storedName) {
            setCurrentUserDisplayName(storedName);
        } else {
            setCurrentUserDisplayName("Io");
        }
    }
  }, [user, eventId]);

  useEffect(() => {
    if (!firestore || !user || !currentUserDisplayName) return;

    const createOrGetChat = async () => {
        setIsChatLoading(true);

        const participantIds = [user.uid, otherUser.id].sort();
        const generatedChatId = participantIds.join('_');
        
        const chatRef = doc(firestore, 'privateChats', generatedChatId);
        const chatSnap = await getDoc(chatRef);

        if (chatSnap.exists()) {
            const participantNames = chatSnap.data()?.participantNames || {};
            if (participantNames[user.uid] !== currentUserDisplayName || participantNames[otherUser.id] !== otherUser.name) {
                await setDoc(chatRef, {
                    participantNames: {
                        [user.uid]: currentUserDisplayName,
                        [otherUser.id]: otherUser.name,
                    }
                }, { merge: true });
            }
        } else {
            await setDoc(chatRef, {
                participants: participantIds,
                participantNames: {
                    [user.uid]: currentUserDisplayName,
                    [otherUser.id]: otherUser.name,
                },
                createdAt: serverTimestamp(),
            });
        }

        setChatId(generatedChatId);
        setIsChatLoading(false);
    };

    createOrGetChat();

  }, [firestore, user, otherUser, currentUserDisplayName]);

  const messagesCollection = useMemoFirebase(() => {
    if (!firestore || !chatId) return null;
    return query(collection(firestore, 'privateChats', chatId, 'messages'), orderBy('createdAt', 'asc'));
  }, [firestore, chatId]);

  const { data: messages, isLoading: isLoadingMessages } = useCollection<Omit<PrivateChatMessage, 'id'>>(messagesCollection);

  useEffect(() => {
    if (scrollAreaRef.current) {
        setTimeout(() => {
             if (scrollAreaRef.current) {
                scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
             }
        }, 100);
    }
  }, [messages]);


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !user || !chatId || !newMessage.trim() || !currentUserDisplayName) return;

    setIsSending(true);

    const messageData = {
      chatId: chatId,
      senderId: user.uid,
      text: newMessage.trim(),
      createdAt: serverTimestamp(),
    };

    const messagesColRef = collection(firestore, `privateChats/${chatId}/messages`);
    addDocumentNonBlocking(messagesColRef, messageData);
    
    const chatRef = doc(firestore, 'privateChats', chatId);
    const lastMessageData = {
        lastMessage: {
            text: newMessage.trim(),
            timestamp: serverTimestamp(),
            senderId: user.uid,
        },
        participantNames: {
            [user.uid]: currentUserDisplayName,
            [otherUser.id]: otherUser.name,
        }
    };
    setDocumentNonBlocking(chatRef, lastMessageData, { merge: true });

    setNewMessage('');
    setIsSending(false);
  };
  
  if (isUserLoading || isChatLoading || !currentUserDisplayName) {
      return <div className="flex items-center justify-center h-full"><LoaderCircle className="animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex flex-col h-full relative">
      <div className="mb-6 flex items-center gap-4 border-b border-white/5 pb-6 shrink-0">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose}
            className="h-10 w-10 rounded-full bg-transparent border border-white/10 hover:bg-white/10 text-white transition-all"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
              <UserAvatar name={otherUser.name} />
              <div>
                  <h2 className="text-xl font-black font-headline text-white tracking-tighter uppercase leading-none">{otherUser.name}</h2>
                  <p className="text-[9px] font-bold tracking-[0.2em] text-white/40 uppercase mt-1">CHAT PRIVATA</p>
              </div>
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
              const isMe = msg.senderId === user.uid;
              return (
                <div key={msg.id} className={cn("flex items-end gap-3", isMe ? "flex-row-reverse" : "flex-row")}>
                    <div className={cn(
                        "p-4 rounded-3xl max-w-[80%] backdrop-blur-md border transition-all",
                        isMe 
                          ? "bg-white/10 border-white/20 rounded-br-none text-white" 
                          : "bg-white/5 border-white/5 rounded-bl-none text-white/90"
                    )}>
                        <p className="text-sm font-medium leading-relaxed break-words">{msg.text}</p>
                    </div>
                </div>
              );
            })
          ) : (
             <div className="text-center py-20 opacity-20">
              <p className="text-[10px] font-bold tracking-[0.3em] uppercase">Manda un messaggio privato...</p>
            </div>
          )}
        </div>
      </ScrollArea>
      
       <form onSubmit={handleSendMessage} className="flex w-full items-center gap-3 pt-6 border-t border-white/5 mt-4 shrink-0">
        <Input 
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Scrivi in privato..."
            disabled={isSending}
            className="h-14 rounded-2xl bg-white/5 border-white/10 text-white px-6 text-sm font-medium focus:bg-white/10 backdrop-blur-md transition-colors"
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
