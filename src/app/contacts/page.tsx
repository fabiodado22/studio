
'use client';

import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ArrowLeft, LoaderCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const contactSchema = z.object({
  name: z.string().min(2, "Il nome è troppo corto"),
  email: z.string().email("Inserisci un'email valida"),
  message: z.string().min(10, "Il messaggio deve essere di almeno 10 caratteri"),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactsPage() {
  const { toast } = useToast();
  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      message: '',
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    // In un'app reale qui invieresti i dati a una Cloud Function o a un servizio email
    console.log("Contact form data:", data);
    
    // Simuliamo un invio
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: "Messaggio inviato!",
      description: "Ti risponderemo il prima possibile.",
    });
    form.reset();
  };

  return (
    <div className="flex flex-col min-h-screen bg-background hero-glow">
      <Header>
        <Link href="/" className="text-white/60 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
           <ArrowLeft className="h-4 w-4" /> Home
        </Link>
      </Header>

      <main className="flex-1 pt-32 pb-20 px-4 md:px-6">
        <div className="container mx-auto max-w-lg">
          {/* Main Title */}
          <h1 className="text-7xl md:text-8xl font-black font-headline text-white tracking-tighter uppercase leading-none text-center mb-12">
            CONTATTI
          </h1>

          {/* Contact Form Card */}
          <div className="glass-card rounded-[3rem] p-10 mb-8 border-white/10 shadow-2xl">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold tracking-[0.3em] text-white/50 uppercase ml-1">
                        NOME
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="" 
                          {...field} 
                          className="h-14 rounded-2xl bg-black/40 border-transparent focus:border-white/20 text-white px-6"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold tracking-[0.3em] text-white/50 uppercase ml-1">
                        EMAIL
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="" 
                          {...field} 
                          className="h-14 rounded-2xl bg-black/40 border-transparent focus:border-white/20 text-white px-6"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold tracking-[0.3em] text-white/50 uppercase ml-1">
                        MESSAGGIO
                      </FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="" 
                          {...field} 
                          className="min-h-[180px] rounded-3xl bg-black/40 border-transparent focus:border-white/20 text-white p-6 resize-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  disabled={form.formState.isSubmitting}
                  className="w-full h-16 rounded-full bg-white text-black font-black text-sm tracking-[0.2em] uppercase hover:scale-[1.02] active:scale-[0.98] transition-all mt-4"
                >
                  {form.formState.isSubmitting ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    "INVIA"
                  )}
                </Button>
              </form>
            </Form>
          </div>

          <div className="text-center space-y-2">
            <p className="text-sm md:text-base text-white/80 font-medium">
              Seguici su Instagram: <Link href="https://www.instagram.com/faneventi/" className="underline underline-offset-4 hover:text-white transition-colors">@havanastaff_official</Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
