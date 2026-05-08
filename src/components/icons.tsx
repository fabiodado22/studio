
import Image from "next/image";
import { cn } from "@/lib/utils";

const logoUrl = "/logo.png";

export const Logo = ({ className, ...props }: Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'>) => (
    <Image
      src={logoUrl}
      alt="FAN EVENTI - I Migliori Eventi a Fano"
      width={256}
      height={256}
      className={cn("h-8 w-8", className)}
      unoptimized={true} 
      {...props}
    />
);
