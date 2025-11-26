import Image from "next/image";
import { cn } from "@/lib/utils";

const logoUrl = "/logo.png";

export const Logo = (props: Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'>) => (
    <Image
      src={logoUrl}
      alt="FAN EVENTI Logo"
      width={32}
      height={32}
      {...props}
      className={cn("h-8 w-8", props.className)}
    />
);
