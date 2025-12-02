"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, addDocumentNonBlocking, useUser, useAuth } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { LoaderCircle, LogIn, UserCog, Instagram } from "lucide-react";

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      role="img"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      {...props}
    >
      <title>WhatsApp</title>
      <path d="M12.04 2.01A10.02 10.02 0 002.02 12.03a10.02 10.02 0 0011.53 9.53l.36-.02a9.98 9.98 0 00.32.02c5.52 0 10-4.48 10-10a10.02 10.02 0 00-11.83-9.5zM12 21.6c-5.3 0-9.6-4.3-9.6-9.6S6.7 2.4 12 2.4s9.6 4.3 9.6 9.6-4.3 9.6-9.6 9.6zM7.52 6.53a.54.54 0 00-.54.54v.02c0 .2.08.38.22.52l1.6 1.6-1.6 1.6a.74.74 0 00-.22.53v.02c0 .2.08.38.22.52l.02.02c.14.14.32.22.52.22h.02c.2 0 .38-.08.52-.22l1.6-1.6 1.6 1.6c.14.14.32.22.52.22h.02c.2 0 .38-.08.52-.22l.02-.02a.74.74 0 00.22-.52v-.02a.74.74 0 00-.22-.53l-1.6-1.6 1.6-1.6a.74.74 0 00.22-.52v-.02a.54.54 0 00-.54-.54h-.02a.74.74 0 00-.52.22l-1.6 1.6-1.6-1.6a.74.74 0 00-.52-.22h-.02z" />
    </svg>
);


const newsletterSchema = z.object({
  email: z.string().email("Inserisci un'email valida."),
});

type NewsletterFormData = z.infer<typeof newsletterSchema>;

function AuthButtons() {
    const { user, isUserLoading } = useUser();
    const auth = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        try {
        await signOut(auth);
        router.push("/"); // Redirect to home after logout
        } catch (error) {
        console.error("Logout failed", error);
        }
    };

    if (isUserLoading) {
        return <LoaderCircle className="animate-spin" />;
    }

    if (user && !user.isAnonymous) {
        return (
        <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
            <Link href="/admin">
                <UserCog className="mr-2" />
                Admin
            </Link>
            </Button>
            <Button variant="outline" onClick={handleLogout}>
            Logout
            </Button>
        </div>
        );
    }

    return (
        <Button variant="outline" asChild>
        <Link href="/login">
            <LogIn className="mr-2" />
            Login
        </Link>
        </Button>
    );
}

export function Footer() {
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<NewsletterFormData>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: NewsletterFormData) => {
    if (!firestore) {
      toast({
        variant: "destructive",
        title: "Errore",
        description: "Impossibile connettersi al database. Riprova.",
      });
      return;
    }

    try {
      const subscriptionsCol = collection(firestore, "newsletterSubscriptions");
      await addDocumentNonBlocking(subscriptionsCol, {
        email: data.email,
        createdAt: serverTimestamp(),
      });
      toast({
        title: "Iscrizione avvenuta!",
        description: "Grazie per esserti iscritto alla nostra newsletter.",
      });
      form.reset();
    } catch (error) {
      console.error("Error subscribing to newsletter:", error);
      toast({
        variant: "destructive",
        title: "Oh no! Qualcosa è andato storto.",
        description: "Non siamo riusciti a completare la tua iscrizione. Riprova.",
      });
    }
  };

  return (
    <footer className="py-8 md:py-12 mt-auto border-t">
      <div className="container flex flex-col items-center justify-center gap-8">
        <div className="flex flex-col items-center space-y-2 text-center">
          <h3 className="text-xl font-bold">Iscriviti alla nostra Newsletter</h3>
          <p className="text-muted-foreground">Rimani aggiornato sui nostri prossimi eventi.</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex w-full max-w-sm items-start space-x-2">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input type="email" placeholder="La tua email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={form.formState.isSubmitting} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {form.formState.isSubmitting ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                "Iscriviti"
              )}
            </Button>
          </form>
        </Form>
        
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="https://www.instagram.com/faneventi/" target="_blank" aria-label="Instagram">
                    <Instagram className="h-4 w-4" />
                </Link>
            </Button>
             <Button variant="outline" size="icon" asChild>
                <Link href="https://chat.whatsapp.com/EMjCAX7PZ3FIAnqMrXhuvx" target="_blank" aria-label="WhatsApp">
                    <WhatsAppIcon className="h-4 w-4" />
                </Link>
            </Button>
        </div>

        <div className="flex items-center gap-4">
            <AuthButtons />
        </div>

        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} FAN EVENTI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
