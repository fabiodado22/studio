'use client';

import React, { useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, Query } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Event, Booking } from '@/lib/types';
import { CalendarIcon, User, Instagram, Phone, Clock, LoaderCircle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';

export function BookingsModal({ event, onClose }: { event: Event, onClose: () => void }) {
    const firestore = useFirestore();

    const bookingsCollectionQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'events', event.id, 'bookings');
    }, [firestore, event.id]);

    const { data: bookings, isLoading: isLoadingBookings } = useCollection<Omit<Booking, 'id'>>(bookingsCollectionQuery as Query<Omit<Booking, 'id'>> | null);

    const groupedBookings = useMemo(() => {
        if (!bookings) return {};
        const groups = bookings.filter(b => b.eventDate).reduce((acc, b) => {
            const date = b.eventDate; 
            if (!acc[date]) acc[date] = [];
            acc[date].push(b as Booking);
            return acc;
        }, {} as Record<string, Booking[]>);
        return Object.entries(groups).sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime()).reduce((acc, [d, b]) => { acc[d] = b; return acc; }, {} as Record<string, Booking[]>);
    }, [bookings]);

    return (
        <Dialog open={!!event} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="h-full max-w-4xl">
                <DialogHeader><DialogTitle>Prenotazioni: {event.name}</DialogTitle></DialogHeader>
                {isLoadingBookings ? <div className="flex justify-center p-8"><LoaderCircle className="animate-spin" /></div> : Object.keys(groupedBookings).length > 0 ? (
                    <Accordion type="single" collapsible className="w-full">
                       {Object.entries(groupedBookings).map(([date, dateBookings]) => (
                            <AccordionItem value={date} key={date}>
                                <AccordionTrigger>{format(parseISO(date), 'PPP', { locale: it })} ({dateBookings.length})</AccordionTrigger>
                                <AccordionContent>
                                    <Table>
                                        <TableHeader><TableRow><TableHead><Instagram className="h-4 w-4" /></TableHead><TableHead><Phone className="h-4 w-4" /></TableHead><TableHead><CalendarIcon className="h-4 w-4" /></TableHead><TableHead><Clock className="h-4 w-4" /></TableHead><TableHead>Ospiti</TableHead></TableRow></TableHeader>
                                        <TableBody>{dateBookings.map(b => {
                                            let dobDisplay = '-';
                                            if (b.dateOfBirth) {
                                                try {
                                                    dobDisplay = format(parseISO(b.dateOfBirth), 'dd/MM/yyyy');
                                                } catch {
                                                    dobDisplay = b.dateOfBirth;
                                                }
                                            }
                                            return (
                                                <TableRow key={b.id}>
                                                    <TableCell>@{b.instagramUsername}</TableCell>
                                                    <TableCell>{b.phoneNumber}</TableCell>
                                                    <TableCell>{dobDisplay}</TableCell>
                                                    <TableCell>{b.desiredTime || '-'}</TableCell>
                                                    <TableCell>{b.numberOfGuests || '-'}</TableCell>
                                                </TableRow>
                                            );
                                        })}</TableBody>
                                    </Table>
                                </AccordionContent>
                            </AccordionItem>
                       ))}</Accordion>
                ) : <p className="text-center py-8 text-muted-foreground">Nessuna prenotazione.</p>}
                <DialogFooter><Button variant="outline" onClick={onClose}>Chiudi</Button></DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
