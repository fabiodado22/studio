import Image from "next/image";
import { cn } from "@/lib/utils";

const logoUrl = "/logo.webp";

/**
 * Componente Logo ottimizzato per Next.js.
 * Removed priority to improve LCP of the main hero background.
 */
export const Logo = ({ className }: { className?: string }) => (
    <Image
      src={logoUrl}
      alt="FAN EVENTI"
      width={128}
      height={128}
      className={cn("h-8 w-8", className)}
      unoptimized={true} 
      loading="lazy"
    />
);
