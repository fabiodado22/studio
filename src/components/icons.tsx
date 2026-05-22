
import Image from "next/image";
import { cn } from "@/lib/utils";

const logoUrl = "/logo.png";

/**
 * Componente Logo ottimizzato per Next.js.
 * Utilizza un'interfaccia semplificata per evitare conflitti di tipi 
 * tra React.ImgHTMLAttributes e ImageProps di next/image durante il build.
 */
export const Logo = ({ className }: { className?: string }) => (
    <Image
      src={logoUrl}
      alt="FAN EVENTI - I Migliori Eventi a Fano"
      width={256}
      height={256}
      className={cn("h-8 w-8", className)}
      unoptimized={true} 
      priority
    />
);
