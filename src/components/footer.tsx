"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, addDocumentNonBlocking } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { LoaderCircle, Instagram } from "lucide-react";

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="currentColor" {...props}>
      <title>WhatsApp</title>
      <path d="M12.038 2.016c-5.524 0-10 4.476-10 10.002 0 1.75.445 3.393 1.25 4.814L2.01 22.002l5.336-1.25a9.927 9.927 0 004.69 1.246h.002c5.522 0 10-4.478 10-10.002 0-5.523-4.478-10-10-10.002zm0 18.236c-1.46 0-2.85-.35-4.088-1.004l-.29-.17-3.033.71.723-2.96-.188-.303c-.72-1.176-1.1-2.56-1.1-4.015 0-4.52 3.66-8.183 8.178-8.183 2.223 0 4.25.862 5.785 2.398 1.533 1.536 2.395 3.565 2.395 5.786-.002 4.52-3.66 8.18-8.18 8.18zm4.49-5.832c-.245-.123-1.45-.715-1.674-.795-.224-.082-.387-.123-.55.123-.16.246-.632.795-.776.958-.14.163-.285.184-.53.06-.247-.122-1.04-.384-1.98-1.22-.732-.656-1.22-1.47-1.365-1.715-.144-.246-.013-.38.11-.502.11-.11.245-.285.37-.427.12-.143.16-.246.244-.41.082-.163.04-.306-.02-.428-.06-.123-.55-1.32-.753-1.81-.2-.485-.407-.417-.55-.425-.132-.008-.285-.01-.437-.01-.152 0-.4.06-.61.305-.208.246-.795.78-1.03 1.22-.236.44-.475.99-.475 1.47s.484 1.715 1.1 2.207c.614.49 1.48 1.137 2.92 2.04 1.84 1.14 2.87 1.42 3.82 1.306.49-.06.88-.18.91-.21.21-.18.84-1.08.99-1.47.15-.39.29-.63.2-.82-.09-.19-.34-.3-.59-.42z"/>
    </svg>
);

const newsletterSchema = z.object({
  email: z.string().email("Email non valida"),
});

type NewsletterFormData = z.infer<typeof newsletterSchema>;

export function Footer() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  const [currentYear, setCurrentYear] = useState<number>(new Date().getFullYear());

  useEffect(() => {
    setMounted(true);
    setCurrentYear(new Date().getFullYear());
  }, []);

  const form = useForm<NewsletterFormData>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: NewsletterFormData) => {
    if (!firestore) return;
    try {
      const subscriptionsCol = collection(firestore, "newsletterSubscriptions");
      await addDocumentNonBlocking(subscriptionsCol, {
        email: data.email,
        createdAt: serverTimestamp(),
      });
      toast({ title: "Iscrizione confermata!" });
      form.reset();
    } catch (error) {
      toast({ variant: "destructive", title: "Errore", description: "Riprova più tardi." });
    }
  };

  return (
    <footer className="py-20 bg-transparent border-none">
      <div className="container mx-auto flex flex-col items-center justify-center gap-10 px-4">
        <div className="flex flex-col items-center space-y-3 text-center">
          <h3 className="text-2xl font-black uppercase tracking-tighter">NEWSLETTER</h3>
          <p className="text-[10px] font-bold tracking-[0.4em] text-white/40 uppercase">Resta aggiornato sui prossimi eventi</p>
        </div>
        
        <div className="flex w-full max-w-sm flex-col min-h-[80px]">
          {mounted ? (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex w-full items-start gap-3">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="LA TUA EMAIL" 
                          {...field} 
                          className="h-14 rounded-2xl bg-white/5 border border-white/10 focus:border-white/20 text-white px-6 font-bold tracking-widest text-[10px] backdrop-blur-md"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  disabled={form.formState.isSubmitting} 
                  className="h-14 px-8 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] tracking-[0.2em] uppercase backdrop-blur-xl transition-all active:scale-95"
                >
                  {form.formState.isSubmitting ? <LoaderCircle className="animate-spin h-4 w-4" /> : "VAI"}
                </Button>
              </form>
            </Form>
          ) : (
            <div className="h-14 w-full bg-white/5 rounded-2xl animate-pulse" />
          )}
        </div>

        <div className="flex items-center gap-4 mt-4">
            <Link href="https://www.instagram.com/faneventi/" target="_blank" aria-label="Instagram" className="inline-flex items-center justify-center w-12 h-12 rounded-full text-white/40 hover:text-white hover:bg-white/5 transition-all">
                <Instagram className="h-6 w-6" />
            </Link>
            <Link href="https://chat.whatsapp.com/EMjCAX7PZ3FIAnqMrXhuvx" target="_blank" aria-label="WhatsApp" className="inline-flex items-center justify-center w-12 h-12 rounded-full text-white/40 hover:text-white hover:bg-white/5 transition-all">
                <WhatsAppIcon className="h-6 w-6" />
            </Link>
        </div>

        <p className="text-[10px] font-bold tracking-[0.5em] text-white/20 uppercase mt-4">
          © {currentYear} FAN EVENTI • FANO
        </p>
      </div>
    </footer>
  );
}