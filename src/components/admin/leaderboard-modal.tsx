'use client';

import React, { useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Event, ChatMessage } from '@/lib/types';
import { Heart, LoaderCircle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';

export function ChatLeaderboardModal({ event, onClose }: { event: Event, onClose: () => void }) {
    const firestore = useFirestore();

    const messagesQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'events', event.id, 'messages');
    }, [firestore, event.id]);

    const { data: messages, isLoading } = useCollection<Omit<ChatMessage, 'id'>>(messagesQuery as any);

    const sortedMessages = useMemo(() => {
        if (!messages) return [];
        return messages.filter(m => m.likes && m.likes.length > 0).sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
    }, [messages]);

    return (
        <Dialog open={!!event} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="h-full">
                <DialogHeader><DialogTitle>Classifica Chat</DialogTitle></DialogHeader>
                {isLoading ? <div className="flex justify-center p-8"><LoaderCircle className="animate-spin" /></div> : sortedMessages.length > 0 ? (
                    <ScrollArea className="flex-1 my-4 pr-4">
                        <Table>
                            <TableHeader><TableRow><TableHead>#</TableHead><TableHead>Messaggio</TableHead><TableHead className="text-right"><Heart className="h-4 w-4 ml-auto" /></TableHead></TableRow></TableHeader>
                            <TableBody>{sortedMessages.map((m, i) => (
                                <TableRow key={i}><TableCell>{i + 1}</TableCell><TableCell>{m.text}</TableCell><TableCell className="text-right font-bold">{m.likes?.length}</TableCell></TableRow>
                            ))}</TableBody>
                        </Table>
                    </ScrollArea>
                ) : <p className="text-center py-8 text-muted-foreground">Nessun like ancora.</p>}
                <DialogFooter><Button variant="outline" onClick={onClose}>Chiudi</Button></DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
