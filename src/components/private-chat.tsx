'use client';

import { useState, useEffect, useRef } from 'react';
import { useUser, useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { collection, query, serverTimestamp, orderBy, doc, setDoc, getDoc } from 'firebase/firestore';
import type { PrivateChatMessage } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { LoaderCircle, Send } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback } from './ui/avatar';
import { cn } from '@/lib/utils';

interface PrivateChatViewProps {
  eventId: string;
  otherUser: { id: string; name: string };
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
        return `hsl(${h}, 60%, 80%)`;
    }

    return (
        <Avatar>
            <AvatarFallback style={{ backgroundColor: getAvatarColor(name) }}>
                {getInitials(name)}
            </AvatarFallback>
        </Avatar>
    );
};


export function PrivateChatView({ eventId, otherUser }: PrivateChatViewProps) {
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
            // Fallback, should not happen if user entered public chat before
            setCurrentUserDisplayName("User");
        }
    }
  }, [user, eventId]);

  // Find or create a private chat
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
            // Chat doesn't exist, create it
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

  // Subscribe to messages
  const messagesCollection = useMemoFirebase(() => {
    if (!firestore || !chatId) return null;
    return query(collection(firestore, 'privateChats', chatId, 'messages'), orderBy('createdAt', 'asc'));
  }, [firestore, chatId]);

  const { data: messages, isLoading: isLoadingMessages } = useCollection<Omit<PrivateChatMessage, 'id'>>(messagesCollection);

    // Scroll to bottom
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
      return <div className="flex items-center justify-center h-full"><LoaderCircle className="animate-spin" /></div>;
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Chat con {otherUser.name}</DialogTitle>
        <DialogDescription>
            Questa è una conversazione privata.
        </DialogDescription>
      </DialogHeader>

      <ScrollArea className="flex-1 my-4 pr-4" ref={scrollAreaRef}>
        <div className="flex flex-col gap-4 p-1">
          {isLoadingMessages ? (
             <div className="flex justify-center items-center h-full">
                <LoaderCircle className="animate-spin text-muted-foreground" />
            </div>
          ) : messages && messages.length > 0 ? (
            messages.map((msg) => (
                <div key={msg.id} className={cn("flex items-start gap-3", msg.senderId === user.uid ? "flex-row-reverse" : "")}>
                    <UserAvatar name={msg.senderId === user.uid ? currentUserDisplayName : otherUser.name} />
                    <div className={cn(
                        "p-3 rounded-lg max-w-[75%]",
                        msg.senderId === user.uid ? "bg-primary text-primary-foreground" : "bg-muted"
                    )}>
                        <p className="text-base break-words">{msg.text}</p>
                    </div>
              </div>
            ))
          ) : (
             <div className="text-center text-muted-foreground py-8">
              <p>Nessun messaggio. Inizia tu la conversazione!</p>
            </div>
          )}
        </div>
      </ScrollArea>
      
       <form onSubmit={handleSendMessage} className="flex w-full items-center space-x-2 pt-4 border-t">
        <Input 
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Scrivi un messaggio privato..."
            disabled={isSending}
        />
        <Button type="submit" size="icon" disabled={isSending || !newMessage.trim()}>
            {isSending ? <LoaderCircle className="animate-spin" /> : <Send />}
        </Button>
      </form>
    </>
  );
}
