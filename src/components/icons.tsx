
import Image from "next/image";
import { cn } from "@/lib/utils";

const logoUrl = "/logo.png";

/**
 * Componente Logo ottimizzato per Next.js.
 */
export const Logo = ({ className }: { className?: string }) => (
    <Image
      src={logoUrl}
      alt="FAN EVENTI"
      width={256}
      height={256}
      className={cn("h-8 w-8", className)}
      unoptimized={true} 
    />
);
