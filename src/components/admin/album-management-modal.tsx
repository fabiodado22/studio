
'use client';

import React, { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, deleteDoc, serverTimestamp, addDoc, Query } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Event, EventPhoto } from '@/lib/types';
import { LoaderCircle, Trash2, Upload, ImageIcon } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

export function AlbumManagementModal({ event, onClose }: { event: Event, onClose: () => void }) {
    const firestore = useFirestore();
    const storage = getStorage();
    const { toast } = useToast();
    const [isUploading, setIsUploading] = useState(false);

    const photosQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'events', event.id, 'photos');
    }, [firestore, event.id]);

    const { data: photos, isLoading } = useCollection<Omit<EventPhoto, 'id'>>(photosQuery as Query<Omit<EventPhoto, 'id'>> | null);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || !firestore) return;
        setIsUploading(true);
        const files = Array.from(e.target.files);
        
        try {
            for (const file of files) {
                const storageRef = ref(storage, `albums/${event.id}/${Date.now()}_${file.name}`);
                await uploadBytes(storageRef, file);
                const url = await getDownloadURL(storageRef);
                
                await addDoc(collection(firestore, 'events', event.id, 'photos'), {
                    url,
                    createdAt: serverTimestamp()
                });
            }
            toast({ title: "Foto caricate con successo!" });
        } catch (error) {
            console.error("Error uploading photos:", error);
            toast({ title: "Errore nel caricamento", variant: "destructive" });
        } finally {
            setIsUploading(false);
            e.target.value = '';
        }
    };

    const handleDeletePhoto = async (photo: EventPhoto) => {
        if (!firestore) return;
        try {
            // Elimina da Firestore
            await deleteDoc(doc(firestore, 'events', event.id, 'photos', photo.id));
            
            // Tenta di eliminare da Storage
            try {
                const storageRef = ref(storage, photo.url);
                await deleteObject(storageRef);
            } catch (storageError) {
                console.warn("Storage cleanup failed, might be an external URL:", storageError);
            }
            
            toast({ title: "Foto eliminata" });
        } catch (error) {
            console.error("Error deleting photo:", error);
            toast({ title: "Errore nell'eliminazione", variant: "destructive" });
        }
    };

    return (
        <Dialog open={!!event} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="h-[90vh] max-w-4xl flex flex-col">
                <DialogHeader>
                    <DialogTitle>Gestione Album: {event.name}</DialogTitle>
                    <DialogDescription>Aggiungi o rimuovi le foto dalla gallery di questo evento.</DialogDescription>
                </DialogHeader>

                <div className="flex items-center gap-4 py-4 border-b">
                    <div className="relative">
                        <Input
                            type="file"
                            multiple
                            accept="image/*"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            onChange={handleUpload}
                            disabled={isUploading}
                        />
                        <Button disabled={isUploading}>
                            {isUploading ? <LoaderCircle className="animate-spin mr-2" /> : <Upload className="mr-2" />}
                            Carica Foto
                        </Button>
                    </div>
                    <span className="text-sm text-muted-foreground">
                        {photos?.length || 0} foto presenti
                    </span>
                </div>

                <ScrollArea className="flex-1 mt-4">
                    {isLoading ? (
                        <div className="flex justify-center p-8"><LoaderCircle className="animate-spin" /></div>
                    ) : photos && photos.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-1">
                            {photos.map((photo) => (
                                <div key={photo.id} className="relative aspect-square group rounded-xl overflow-hidden border">
                                    <Image
                                        src={photo.url}
                                        alt="Gallery image"
                                        fill
                                        className="object-cover"
                                    />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Button
                                            variant="destructive"
                                            size="icon"
                                            onClick={() => handleDeletePhoto(photo as EventPhoto)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                            <ImageIcon className="h-12 w-12 mb-4 opacity-20" />
                            <p>Nessuna foto nell'album.</p>
                        </div>
                    )}
                </ScrollArea>

                <DialogFooter className="border-t pt-4">
                    <Button variant="outline" onClick={onClose}>Chiudi</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

import { Input } from '@/components/ui/input';
