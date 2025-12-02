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
      <path d="M12.038 2.016c-5.524 0-10 4.476-10 10.002 0 1.75.445 3.393 1.25 4.814L2.01 22.002l5.336-1.25a9.927 9.927 0 004.69 1.246h.002c5.522 0 10-4.478 10-10.002 0-5.523-4.478-10-10-10.002zm0 18.236c-1.46 0-2.85-.35-4.088-1.004l-.29-.17-3.033.71.723-2.96-.188-.303c-.72-1.176-1.1-2.56-1.1-4.015 0-4.52 3.66-8.183 8.178-8.183 2.223 0 4.25.862 5.785 2.398 1.533 1.536 2.395 3.565 2.395 5.786-.002 4.52-3.66 8.18-8.18 8.18zm4.49-5.832c-.245-.123-1.45-.715-1.674-.795-.224-.082-.387-.123-.55.123-.16.246-.632.795-.776.958-.14.163-.285.184-.53.06-.247-.122-1.04-.384-1.98-1.22-.732-.656-1.22-1.47-1.365-1.715-.144-.246-.013-.38.11-.502.11-.11.245-.285.37-.427.12-.143.16-.246.244-.41.082-.163.04-.306-.02-.428-.06-.123-.55-1.32-.753-1.81-.2-.485-.407-.417-.55-.425-.132-.008-.285-.01-.437-.01-.152 0-.4.06-.61.305-.208.246-.795.78-1.03 1.22-.236.44-.475.99-.475 1.47s.484 1.715 1.1 2.207c.614.49 1.48 1.137 2.92 2.04 1.84 1.14 2.87 1.42 3.82 1.306.49-.06.88-.18.91-.21.21-.18.84-1.08.99-1.47.15-.39.29-.63.2-.82-.09-.19-.34-.3-.59-.42z"/>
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
        
        <div className="flex flex-col items-center gap-4">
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
            <AuthButtons />
        </div>

        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} FAN EVENTI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
