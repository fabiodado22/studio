'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

/**
 * Metadata for the login page.
 * Strictly set to noindex to prevent crawlers from indexing the login area.
 */
const metadata = {
  title: 'Admin Login',
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/admin');
    } catch (error: any) {
      console.error("Sign in failed:", error);
      toast({
        title: "Login fallito",
        description: "Email o password non corretti. Riprova.",
        variant: "destructive"
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[100dvh] bg-transparent overflow-x-hidden">
      <Card className="w-full max-sm glass-card border-white/5 rounded-[2rem] bg-zinc-900/40">
        <CardHeader>
          <CardTitle className="text-xl font-black uppercase tracking-tighter">Admin Login</CardTitle>
          <CardDescription className="text-xs font-bold uppercase tracking-widest text-white/40">Accedi per gestire gli eventi.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest text-white/50">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="mario@rossi.it"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 bg-black/40 border-transparent rounded-xl focus:border-white/20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-widest text-white/50">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 bg-black/40 border-transparent rounded-xl focus:border-white/20"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full h-14 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] tracking-[0.2em] uppercase backdrop-blur-xl transition-all shadow-xl mt-4" 
              disabled={isLoading}
            >
              {isLoading ? 'Accesso in corso...' : 'Accedi'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
